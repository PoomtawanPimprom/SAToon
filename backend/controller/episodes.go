package controller

import (
	"errors"
	"net/http"

	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type episodeInput struct {
	Title string `binding:"required"`
	// Pictures are data URLs separated by commas.
	Pictures  string `binding:"required,startswith=data:image/"`
	Thumbnail string `binding:"required,startswith=data:image/"`
	Epnumber  int    `binding:"min=0"`
	// Buying an episode with a negative price would add coins.
	Price int `binding:"min=0"`
}

// bindEpisode reads an episode of the cartoon from the request, or answers 400.
// The number must be free; `episodeID` is the episode that may keep its own.
func bindEpisode(c *gin.Context, cartoonID uint, episodeID uint) (episodeInput, bool) {
	var input episodeInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return input, false
	}
	var taken int64
	if err := entity.DB().Model(&entity.Episodes{}).
		Where("cartoon_id = ? AND epnumber = ? AND id <> ?", cartoonID, input.Epnumber, episodeID).
		Count(&taken).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return input, false
	}
	if taken > 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "เรื่องนี้มีตอนที่ใช้เลขนี้แล้ว"})
		return input, false
	}
	return input, true
}

// ownEpisode returns the episode if its cartoon was published by the caller,
// and answers the request otherwise.
func ownEpisode(c *gin.Context) (entity.Episodes, bool) {
	var episode entity.Episodes
	if tx := entity.DB().Omit("Pictures").Where("id = ?", c.Param("ID")).Limit(1).Find(&episode); tx.RowsAffected == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "episode not found"})
		return episode, false
	}
	_, ok := ownCartoon(c, episode.CartoonID)
	return episode, ok
}

// POST /episodes/:ID
func CreateEpisodes(c *gin.Context) {
	cartoon, ok := ownCartoon(c, c.Param("ID"))
	if !ok {
		return
	}
	input, ok := bindEpisode(c, cartoon.ID, 0)
	if !ok {
		return
	}
	episode := entity.Episodes{
		CartoonID: &cartoon.ID,
		Title:     input.Title,
		Pictures:  input.Pictures,
		Epnumber:  input.Epnumber,
		Thumbnail: input.Thumbnail,
		Price:     input.Price,
	}
	err := entity.DB().Create(&episode).Error
	episode.Pictures = ""
	respondSaved(c, &episode, err)
}

// PUT /episode/:ID
func UpdateEpisode(c *gin.Context) {
	episode, ok := ownEpisode(c)
	if !ok {
		return
	}
	input, ok := bindEpisode(c, *episode.CartoonID, episode.ID)
	if !ok {
		return
	}
	// Select, because a price or number of 0 has to be saved too.
	err := entity.DB().Model(&episode).
		Select("Title", "Pictures", "Thumbnail", "Epnumber", "Price").
		Updates(entity.Episodes{
			Title:     input.Title,
			Pictures:  input.Pictures,
			Thumbnail: input.Thumbnail,
			Epnumber:  input.Epnumber,
			Price:     input.Price,
		}).Error
	episode.Pictures = ""
	respondSaved(c, &episode, err)
}

// DeleteEpisode deletes an episode that nobody paid for.
// DELETE /episode/:ID
func DeleteEpisode(c *gin.Context) {
	episode, ok := ownEpisode(c)
	if !ok {
		return
	}
	respondDeleted(c, entity.DB().Transaction(func(tx *gorm.DB) error {
		return deleteEpisodes(tx, "id = ?", episode.ID)
	}))
}

var errSold = errors.New("มีคนซื้อไปแล้ว จึงลบไม่ได้")

// deleteEpisodes deletes the matching episodes with their comments. It returns
// errSold, for the caller to roll back, when someone paid for one of them.
func deleteEpisodes(tx *gorm.DB, condition string, id uint) error {
	episodes := tx.Model(&entity.Episodes{}).Select("id").Where(condition, id)

	// This write comes first: it locks the database, so that nobody can buy an
	// episode between the check and the deletion.
	if err := tx.Model(&entity.History{}).
		Where("episodes_id IN (?)", episodes).
		Update("episodes_id", nil).Error; err != nil {
		return err
	}
	var sold int64
	if err := tx.Model(&entity.PaymentEpisode{}).Where("episodes_id IN (?)", episodes).Count(&sold).Error; err != nil {
		return err
	}
	if sold > 0 {
		return errSold
	}
	if err := tx.Unscoped().Where("episodes_id IN (?)", episodes).Delete(&entity.Comment{}).Error; err != nil {
		return err
	}
	return tx.Unscoped().Where(condition, id).Delete(&entity.Episodes{}).Error
}

func respondDeleted(c *gin.Context, err error) {
	switch {
	case err == nil:
		c.JSON(http.StatusOK, gin.H{"data": "deleted"})
	case errors.Is(err, errSold):
		c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
	default:
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
	}
}

// readable returns which of the episodes the member may read: the free ones,
// the ones they bought and the ones they published.
func readable(member entity.Member, episodes []entity.Episodes) (map[uint]bool, error) {
	var bought, published []uint
	if err := entity.DB().Model(&entity.PaymentEpisode{}).
		Where("member_id = ?", member.ID).
		Pluck("episodes_id", &bought).Error; err != nil {
		return nil, err
	}
	if err := entity.DB().Model(&entity.Cartoon{}).
		Where("member_id = ?", member.ID).
		Pluck("id", &published).Error; err != nil {
		return nil, err
	}
	isPublished := make(map[uint]bool)
	for _, id := range published {
		isPublished[id] = true
	}
	allowed := make(map[uint]bool)
	for _, id := range bought {
		allowed[id] = true
	}
	for _, episode := range episodes {
		if episode.Price == 0 || (episode.CartoonID != nil && isPublished[*episode.CartoonID]) {
			allowed[episode.ID] = true
		}
	}
	return allowed, nil
}

// listedEpisode is an episode without its pictures.
type listedEpisode struct {
	entity.Episodes
	CanRead bool
}

// GetEpisodeByID lists the episodes of a cartoon, without their content.
// GET /episodes/:ID
func GetEpisodeByID(c *gin.Context) {
	var episodes []entity.Episodes
	if err := entity.DB().Omit("Pictures").
		Where("cartoon_id = ?", c.Param("ID")).
		Order("epnumber, id").
		Find(&episodes).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	allowed, err := readable(currentMember(c), episodes)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	listed := make([]listedEpisode, len(episodes))
	for i, episode := range episodes {
		listed[i] = listedEpisode{Episodes: episode, CanRead: allowed[episode.ID]}
	}
	c.JSON(http.StatusOK, gin.H{"data": listed})
}

// GetChapterByID returns an episode, in a list, to a member who may read it.
// GET /episode/:ID
func GetChapterByID(c *gin.Context) {
	var episodes []entity.Episodes
	if err := entity.DB().Where("id = ?", c.Param("ID")).Find(&episodes).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	allowed, err := readable(currentMember(c), episodes)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	for _, episode := range episodes {
		if !allowed[episode.ID] {
			forbid(c)
			return
		}
	}
	c.JSON(http.StatusOK, gin.H{"data": episodes})
}
