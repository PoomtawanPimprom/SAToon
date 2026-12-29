package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http/httptest"
	"os"
	"sync"
	"testing"
	"time"

	"github.com/Chinnapatz/ProjectSA/auth"
	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

const picture = "data:image/png;base64,AAAA"

var router *gin.Engine

// All tests share one empty database in a temporary folder.
func TestMain(m *testing.M) {
	dir, err := os.MkdirTemp("", "satoon")
	if err != nil {
		panic(err)
	}
	if err := os.Chdir(dir); err != nil {
		panic(err)
	}
	gin.SetMode(gin.TestMode)
	if err := auth.LoadSecret(); err != nil {
		panic(err)
	}
	entity.SetupDatabase()
	router = setupRouter()
	os.Exit(m.Run())
}

// call sends a request as the member, or as a visitor when its ID is 0, and returns the status and the data.
func call(t *testing.T, member entity.Member, method, path string, body any) (int, any) {
	t.Helper()
	payload, err := json.Marshal(body)
	if err != nil {
		t.Fatal(err)
	}
	request := httptest.NewRequest(method, path, bytes.NewReader(payload))
	if member.ID != 0 {
		request.Header.Set("Authorization", "Bearer "+auth.IssueToken(member.ID))
	}
	response := httptest.NewRecorder()
	router.ServeHTTP(response, request)
	var answer struct{ Data any }
	if err := json.Unmarshal(response.Body.Bytes(), &answer); err != nil {
		t.Fatalf("%s %s: %v: %s", method, path, err, response.Body)
	}
	return response.Code, answer.Data
}

// ok is call for requests that must succeed.
func ok(t *testing.T, member entity.Member, method, path string, body any) any {
	t.Helper()
	status, data := call(t, member, method, path, body)
	if status != 200 {
		t.Fatalf("%s %s: got status %d", method, path, status)
	}
	return data
}

func refuse(t *testing.T, want int, member entity.Member, method, path string, body any) {
	t.Helper()
	if status, _ := call(t, member, method, path, body); status != want {
		t.Errorf("%s %s: got status %d, want %d", method, path, status, want)
	}
}

func newMember(t *testing.T, name string, coins int) entity.Member {
	t.Helper()
	member := entity.Member{Username: t.Name() + name, Email: t.Name() + name, Coins: coins}
	if err := entity.DB().Create(&member).Error; err != nil {
		t.Fatal(err)
	}
	return member
}

func coinsOf(member entity.Member) int {
	entity.DB().Where("id = ?", member.ID).First(&member)
	return member.Coins
}

func field(data any, name string) any { return data.(map[string]any)[name] }

func idOf(data any) int { return int(field(data, "ID").(float64)) }

func cartoonBody(title string) map[string]any {
	return map[string]any{"title": title, "square_thumbnail": picture, "horizontal_Thumbnail": picture, "categoriesID": 1}
}

func episodeBody(title string, number, price int) map[string]any {
	return map[string]any{"title": title, "epnumber": number, "price": price, "thumbnail": picture, "pictures": picture}
}

func newCartoon(t *testing.T, author entity.Member, name string) int {
	t.Helper()
	return idOf(ok(t, author, "POST", fmt.Sprintf("/cartoons/%d", author.ID), cartoonBody(t.Name()+name)))
}

func newEpisode(t *testing.T, author entity.Member, cartoon, number, price int) int {
	t.Helper()
	return idOf(ok(t, author, "POST", fmt.Sprintf("/episodes/%d", cartoon), episodeBody("ตอนใหม่", number, price)))
}

func TestGenresAndPackagesAreAddedOnce(t *testing.T) {
	entity.SetupDatabase()
	var categories, packages int64
	entity.DB().Model(&entity.Categories{}).Count(&categories)
	entity.DB().Model(&entity.Package{}).Count(&packages)
	if categories != 10 || packages != 6 {
		t.Errorf("got %d genres and %d packages, want 10 and 6", categories, packages)
	}
}

func TestBuyingPaysTheAuthorOnce(t *testing.T) {
	author, reader := newMember(t, "author", 0), newMember(t, "reader", 100)
	cartoon := newCartoon(t, author, "")
	episode := newEpisode(t, author, cartoon, 1, 45)
	buy := fmt.Sprintf("/PaymentEP/%d/%d", reader.ID, episode)

	refuse(t, 403, reader, "GET", fmt.Sprintf("/episode/%d", episode), nil)
	var buyers sync.WaitGroup
	for i := 0; i < 5; i++ {
		buyers.Add(1)
		go func() {
			defer buyers.Done()
			call(t, reader, "POST", buy, nil)
		}()
	}
	buyers.Wait()
	ok(t, reader, "POST", buy, nil)

	if got := coinsOf(reader); got != 55 {
		t.Errorf("reader has %d coins, want 55", got)
	}
	if got := coinsOf(author); got != 31 { // 70% of 45, rounded down
		t.Errorf("author has %d coins, want 31", got)
	}
	ok(t, reader, "GET", fmt.Sprintf("/episode/%d", episode), nil)

	mine := ok(t, author, "GET", fmt.Sprintf("/cartoons/%d", author.ID), nil).([]any)[0]
	if field(mine, "Sales") != 1.0 || field(mine, "Earned") != 31.0 {
		t.Errorf("got %v sales and %v earned", field(mine, "Sales"), field(mine, "Earned"))
	}
	// Authors read their own episodes for free and cannot buy them.
	ok(t, author, "GET", fmt.Sprintf("/episode/%d", episode), nil)
	refuse(t, 400, author, "POST", fmt.Sprintf("/PaymentEP/%d/%d", author.ID, episode), nil)
}

func TestBuyingWithoutEnoughCoinsChangesNothing(t *testing.T) {
	author, reader := newMember(t, "author", 0), newMember(t, "reader", 10)
	episode := newEpisode(t, author, newCartoon(t, author, ""), 1, 20)
	refuse(t, 400, reader, "POST", fmt.Sprintf("/PaymentEP/%d/%d", reader.ID, episode), nil)
	if coinsOf(reader) != 10 || coinsOf(author) != 0 {
		t.Errorf("reader has %d and author %d coins", coinsOf(reader), coinsOf(author))
	}
}

func TestEpisodesAreListedInOrderWithoutPictures(t *testing.T) {
	author, reader := newMember(t, "author", 0), newMember(t, "reader", 0)
	cartoon := newCartoon(t, author, "")
	newEpisode(t, author, cartoon, 2, 20)
	newEpisode(t, author, cartoon, 1, 0)

	list := ok(t, reader, "GET", fmt.Sprintf("/episodes/%d", cartoon), nil).([]any)
	for i, want := range []struct {
		number  float64
		canRead bool
	}{{1, true}, {2, false}} {
		if field(list[i], "Epnumber") != want.number || field(list[i], "CanRead") != want.canRead || field(list[i], "Pictures") != "" {
			t.Errorf("item %d: %v", i, list[i])
		}
	}
	// The number of an episode is unique within its cartoon, the title is not.
	refuse(t, 400, author, "POST", fmt.Sprintf("/episodes/%d", cartoon), episodeBody("x", 1, 0))
}

func TestHistoryKeepsTheLastEpisodeOfEveryCartoon(t *testing.T) {
	author, reader := newMember(t, "author", 0), newMember(t, "reader", 0)
	first, second := newCartoon(t, author, "1"), newCartoon(t, author, "2")
	one, two := newEpisode(t, author, first, 1, 0), newEpisode(t, author, first, 2, 0)
	other, locked := newEpisode(t, author, second, 1, 0), newEpisode(t, author, second, 2, 10)

	for _, episode := range []int{one, other, two} {
		ok(t, reader, "POST", fmt.Sprintf("/bookshelf/history/%d/%d", reader.ID, episode), nil)
	}
	refuse(t, 403, reader, "POST", fmt.Sprintf("/bookshelf/history/%d/%d", reader.ID, locked), nil)

	path := fmt.Sprintf("/bookshelf/history/%d", reader.ID)
	list := ok(t, reader, "GET", path, nil).([]any)
	if len(list) != 2 || idOf(list[0]) != first || field(list[0], "Epnumber") != 2.0 || idOf(list[1]) != second {
		t.Fatalf("got %v", list)
	}
	// The cartoon stays when the episode is gone.
	ok(t, author, "DELETE", fmt.Sprintf("/episode/%d", two), nil)
	list = ok(t, reader, "GET", path, nil).([]any)
	if len(list) != 2 || field(list[0], "EpisodeID") != nil {
		t.Errorf("got %v", list)
	}
}

func TestNotificationsTellAboutNewEpisodesOfFollowedCartoons(t *testing.T) {
	author, reader := newMember(t, "author", 0), newMember(t, "reader", 0)
	followed, other := newCartoon(t, author, "1"), newCartoon(t, author, "2")
	newEpisode(t, author, followed, 1, 0)
	follow := fmt.Sprintf("/bookshelf/follows/%d/%d", reader.ID, followed)
	ok(t, reader, "POST", follow, nil)
	ok(t, reader, "POST", follow, nil)
	ok(t, author, "POST", fmt.Sprintf("/bookshelf/follows/%d/%d", author.ID, followed), nil)
	latest := newEpisode(t, author, followed, 2, 10)
	newEpisode(t, author, other, 1, 0)

	path := fmt.Sprintf("/notifications/%d", reader.ID)
	list := ok(t, reader, "GET", path, nil).([]any)
	if len(list) != 1 || field(list[0], "EpisodeID") != float64(latest) || field(list[0], "IsNew") != true {
		t.Fatalf("got %v", list)
	}
	ok(t, reader, "POST", path+"/seen", nil)
	if list = ok(t, reader, "GET", path, nil).([]any); len(list) != 1 || field(list[0], "IsNew") != false {
		t.Errorf("after seeing them: %v", list)
	}
	if list = ok(t, author, "GET", fmt.Sprintf("/notifications/%d", author.ID), nil).([]any); len(list) != 0 {
		t.Errorf("the author was told about their own episode: %v", list)
	}
	refuse(t, 403, author, "GET", path, nil)
	if shelf := ok(t, reader, "GET", fmt.Sprintf("/bookshelf/follow/%d", reader.ID), nil).([]any); len(shelf) != 1 {
		t.Errorf("followed twice: %d cartoons on the shelf", len(shelf))
	}
}

func TestOnlyTheAuthorChangesAndDeletes(t *testing.T) {
	author, reader := newMember(t, "author", 0), newMember(t, "reader", 100)
	cartoon, taken := newCartoon(t, author, "1"), newCartoon(t, author, "2")
	sold, unsold := newEpisode(t, author, cartoon, 1, 10), newEpisode(t, author, cartoon, 2, 10)
	cartoonPath, soldPath := fmt.Sprintf("/cartoon/%d", cartoon), fmt.Sprintf("/episode/%d", sold)

	refuse(t, 403, reader, "PUT", cartoonPath, cartoonBody("stolen"))
	refuse(t, 403, reader, "DELETE", cartoonPath, nil)
	refuse(t, 403, reader, "PUT", soldPath, episodeBody("stolen", 1, 0))
	refuse(t, 403, reader, "DELETE", soldPath, nil)

	refuse(t, 400, author, "PUT", cartoonPath, cartoonBody(t.Name()+"2"))
	if got := field(ok(t, author, "PUT", cartoonPath, cartoonBody("renamed")), "Title"); got != "renamed" {
		t.Errorf("title is %v", got)
	}
	refuse(t, 400, author, "PUT", soldPath, episodeBody("x", 2, 10))
	ok(t, author, "PUT", soldPath, episodeBody("new title", 1, 10))
	list := ok(t, author, "GET", fmt.Sprintf("/episodes/%d", cartoon), nil).([]any)
	if field(list[0], "Title") != "new title" {
		t.Errorf("got %v", list[0])
	}

	ok(t, reader, "POST", fmt.Sprintf("/PaymentEP/%d/%d", reader.ID, sold), nil)
	refuse(t, 409, author, "DELETE", soldPath, nil)
	refuse(t, 409, author, "DELETE", cartoonPath, nil)
	list = ok(t, author, "GET", fmt.Sprintf("/episodes/%d", cartoon), nil).([]any)
	if len(list) != 2 {
		t.Errorf("a refused deletion left %d episodes, want 2", len(list))
	}
	ok(t, author, "DELETE", fmt.Sprintf("/episode/%d", unsold), nil)

	ok(t, reader, "POST", fmt.Sprintf("/bookshelf/follows/%d/%d", reader.ID, taken), nil)
	ok(t, author, "DELETE", fmt.Sprintf("/cartoon/%d", taken), nil)
	refuse(t, 404, author, "GET", fmt.Sprintf("/cartoon/%d", taken), nil)
	// The title is free again.
	newCartoon(t, author, "2")
}

func TestPicturesMustBeImages(t *testing.T) {
	author := newMember(t, "author", 0)
	cartoon := newCartoon(t, author, "")
	body := episodeBody("x", 1, 0)
	body["pictures"] = "https://example.com/a.png"
	refuse(t, 400, author, "POST", fmt.Sprintf("/episodes/%d", cartoon), body)
	refuse(t, 400, author, "POST", fmt.Sprintf("/episodes/%d", cartoon), episodeBody("x", 1, -5))
}

func TestCommentsAreDeletedByTheirWriterOrAnAdmin(t *testing.T) {
	author, reader, admin := newMember(t, "author", 0), newMember(t, "reader", 0), newMember(t, "admin", 0)
	t.Setenv("SATOON_ADMINS", admin.Username)
	episode := newEpisode(t, author, newCartoon(t, author, ""), 1, 0)
	write := fmt.Sprintf("/comments/%d/%d", reader.ID, episode)
	refuse(t, 400, reader, "POST", write, map[string]any{"Message": ""})
	for _, deleter := range []entity.Member{reader, admin} {
		path := fmt.Sprintf("/comments/%d", idOf(ok(t, reader, "POST", write, map[string]any{"Message": "hi"})))
		refuse(t, 403, author, "DELETE", path, nil)
		ok(t, deleter, "DELETE", path, nil)
	}
	if list := ok(t, reader, "GET", fmt.Sprintf("/comments/%d", episode), nil).([]any); len(list) != 0 {
		t.Errorf("got %v", list)
	}
}

func TestAuthorsHaveAPage(t *testing.T) {
	author, reader, visitor := newMember(t, "author", 7), newMember(t, "reader", 0), entity.Member{}
	first, second := newCartoon(t, author, "1"), newCartoon(t, author, "2")

	page := ok(t, visitor, "GET", fmt.Sprintf("/authors/%d", author.ID), nil)
	list := field(page, "Cartoons").([]any)
	if field(page, "Username") != author.Username || len(list) != 2 || idOf(list[0]) != second || idOf(list[1]) != first {
		t.Errorf("got %v", page)
	}
	for _, private := range []string{"Email", "Coins"} {
		if _, found := page.(map[string]any)[private]; found {
			t.Errorf("the page tells the %s of the author", private)
		}
	}
	if got := field(ok(t, visitor, "GET", fmt.Sprintf("/cartoon/%d", first), nil), "Author"); got != author.Username {
		t.Errorf("the author of the cartoon is %v", got)
	}
	// Members who published nothing stay unknown.
	refuse(t, 404, visitor, "GET", fmt.Sprintf("/authors/%d", reader.ID), nil)
}

func TestVisitorsReadWhatIsFree(t *testing.T) {
	author, visitor := newMember(t, "author", 0), entity.Member{}
	cartoon := newCartoon(t, author, "")
	free, paid := newEpisode(t, author, cartoon, 1, 0), newEpisode(t, author, cartoon, 2, 10)
	comments := fmt.Sprintf("/comments/%d", free)
	ok(t, author, "POST", fmt.Sprintf("/comments/%d/%d", author.ID, free), map[string]any{"Message": "hi"})

	for _, path := range []string{"/home", "/categories", "/cartoon/rating", fmt.Sprintf("/cartoon/%d", cartoon), fmt.Sprintf("/episode/%d", free)} {
		ok(t, visitor, "GET", path, nil)
	}
	list := ok(t, visitor, "GET", fmt.Sprintf("/episodes/%d", cartoon), nil).([]any)
	if field(list[0], "CanRead") != true || field(list[1], "CanRead") != false {
		t.Errorf("got %v", list)
	}
	list = ok(t, visitor, "GET", comments, nil).([]any)
	if len(list) != 1 || field(list[0], "Username") != author.Username || field(list[0], "Message") != "hi" {
		t.Errorf("got %v", list)
	}

	refuse(t, 403, visitor, "GET", fmt.Sprintf("/episode/%d", paid), nil)
	for _, request := range [][2]string{
		{"POST", "/comments/0/" + fmt.Sprint(free)},
		{"DELETE", fmt.Sprintf("/comments/%d", idOf(list[0]))},
		{"POST", "/PaymentEP/0/" + fmt.Sprint(paid)},
		{"POST", "/cartoons/0"},
		{"GET", "/coins/0"},
		{"GET", "/topups"},
	} {
		refuse(t, 401, visitor, request[0], request[1], nil)
	}
	// A token that does not count is not the same as none.
	refuse(t, 401, entity.Member{Model: gorm.Model{ID: 999999}}, "GET", "/home", nil)
}

func TestCoinHistoryExplainsTheBalance(t *testing.T) {
	author, reader, admin := newMember(t, "author", 0), newMember(t, "reader", 0), newMember(t, "admin", 0)
	t.Setenv("SATOON_ADMINS", admin.Username)
	cartoon := newCartoon(t, author, "")
	episode := newEpisode(t, author, cartoon, 3, 45)

	topUp := fmt.Sprintf("/package/%d/1", reader.ID)
	ok(t, admin, "POST", fmt.Sprintf("/topups/%d/approve", idOf(ok(t, reader, "POST", topUp, nil))), nil)
	ok(t, admin, "POST", fmt.Sprintf("/topups/%d/reject", idOf(ok(t, reader, "POST", topUp, nil))), nil)
	ok(t, reader, "POST", topUp, nil)
	ok(t, reader, "POST", fmt.Sprintf("/PaymentEP/%d/%d", reader.ID, episode), nil)
	// A later price does not change what was paid.
	ok(t, author, "PUT", fmt.Sprintf("/episode/%d", episode), episodeBody("x", 3, 90))

	path := fmt.Sprintf("/coins/%d", reader.ID)
	list := ok(t, reader, "GET", path, nil).([]any)
	want := []struct {
		kind   string
		coins  float64
		status any
	}{{"purchase", -45, nil}, {"topup", 185, "pending"}, {"topup", 185, "rejected"}, {"topup", 185, "approved"}}
	if len(list) != len(want) {
		t.Fatalf("got %v", list)
	}
	for i, entry := range want {
		if field(list[i], "Kind") != entry.kind || field(list[i], "Coins") != entry.coins || field(list[i], "Status") != entry.status {
			t.Errorf("entry %d: got %v, want %v", i, list[i], entry)
		}
	}
	if field(list[0], "CartoonID") != float64(cartoon) || field(list[0], "Epnumber") != 3.0 || coinsOf(reader) != 140 {
		t.Errorf("got %v and %d coins", list[0], coinsOf(reader))
	}

	list = ok(t, author, "GET", fmt.Sprintf("/coins/%d", author.ID), nil).([]any)
	if len(list) != 1 || field(list[0], "Kind") != "sale" || field(list[0], "Coins") != 31.0 {
		t.Errorf("got %v", list)
	}
	refuse(t, 403, author, "GET", path, nil)
}

func TestChangingTheAccountNeedsThePassword(t *testing.T) {
	hash, err := auth.HashPassword("old")
	if err != nil {
		t.Fatal(err)
	}
	member, other := newMember(t, "member", 0), newMember(t, "other", 0)
	entity.DB().Model(&member).Update("password", hash)
	emailPath, passwordPath := fmt.Sprintf("/members/%d/email", member.ID), fmt.Sprintf("/members/%d/password", member.ID)
	email := func(password, address string) map[string]any {
		return map[string]any{"CurrentPassword": password, "Email": address}
	}

	refuse(t, 400, member, "PUT", emailPath, email("wrong", "new@example.test"))
	refuse(t, 400, member, "PUT", emailPath, email("old", "no address"))
	refuse(t, 403, other, "PUT", emailPath, email("old", "new@example.test"))
	if got := field(ok(t, member, "PUT", emailPath, email("old", "new@example.test")), "Email"); got != "new@example.test" {
		t.Errorf("e-mail is %v", got)
	}

	refuse(t, 400, member, "PUT", passwordPath, map[string]any{"CurrentPassword": "wrong", "NewPassword": "new"})
	ok(t, member, "PUT", passwordPath, map[string]any{"CurrentPassword": "old", "NewPassword": "new"})
	login := func(password string) map[string]any {
		return map[string]any{"Username": member.Username, "Password": password}
	}
	refuse(t, 400, member, "POST", "/login", login("old"))
	ok(t, member, "POST", "/login", login("new"))
	ok(t, member, "GET", "/home", nil)
	// Tokens from before the last change do not count any more.
	entity.DB().Model(&member).Update("password_changed_at", time.Now().Add(time.Hour))
	refuse(t, 401, member, "GET", "/home", nil)
}

func TestLikingTwiceCountsOnce(t *testing.T) {
	author, reader := newMember(t, "author", 0), newMember(t, "reader", 0)
	cartoon := newCartoon(t, author, "")
	path := fmt.Sprintf("/cartoon/ratings/%d/%d", reader.ID, cartoon)
	ok(t, reader, "POST", path, nil)
	ok(t, reader, "POST", path, nil)
	var likes int64
	entity.DB().Model(&entity.Rating{}).Where("cartoon_id = ?", cartoon).Count(&likes)
	if likes != 1 {
		t.Errorf("got %d likes, want 1", likes)
	}
}
