package controller

import (
	"net/http"
	"sort"
	"time"

	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
)

// coinEntriesShown is how many of the latest entries the history has.
const coinEntriesShown = 200

// coinEntry is a top-up, a purchase or a sale of a member.
type coinEntry struct {
	Kind string
	At   time.Time
	// Coins that were added, or taken when negative. Those of a top-up only
	// count once its Status is "approved".
	Coins int
	// Only for top-ups: the state, and the price in baht.
	Status string `json:",omitempty"`
	Baht   int    `json:",omitempty"`
	// Only for purchases and sales.
	CartoonID    uint   `json:",omitempty"`
	CartoonTitle string `json:",omitempty"`
	Epnumber     int
}

// ListCoinHistory lists what changed the balance of the member, newest first.
// GET /coins/:memberID
func ListCoinHistory(c *gin.Context) {
	memberID := currentMember(c).ID
	var topUps, purchases, sales []coinEntry

	queries := []struct {
		kind    string
		entries *[]coinEntry
		err     error
	}{
		{"topup", &topUps, entity.DB().Model(&entity.PaymentCoin{}).
			Select("payment_coins.datetime AS at, packages.coin AS coins, payment_coins.status, packages.price AS baht").
			Joins("JOIN packages ON packages.id = payment_coins.package_id").
			Where("payment_coins.member_id = ?", memberID).
			Order("payment_coins.id DESC").Limit(coinEntriesShown).
			Scan(&topUps).Error},
		// Payments from before the price was kept count with the price of today.
		{"purchase", &purchases, entity.DB().Model(&entity.PaymentEpisode{}).
			Select("payment_episodes.created_at AS at, -COALESCE(payment_episodes.price, episodes.price) AS coins, cartoons.id AS cartoon_id, cartoons.title AS cartoon_title, episodes.epnumber").
			Joins("JOIN episodes ON episodes.id = payment_episodes.episodes_id").
			Joins("JOIN cartoons ON cartoons.id = episodes.cartoon_id").
			Where("payment_episodes.member_id = ?", memberID).
			Order("payment_episodes.id DESC").Limit(coinEntriesShown).
			Scan(&purchases).Error},
		// Before authors had a share, a sale did not change their balance.
		{"sale", &sales, entity.DB().Model(&entity.PaymentEpisode{}).
			Select("payment_episodes.created_at AS at, payment_episodes.author_coins AS coins, cartoons.id AS cartoon_id, cartoons.title AS cartoon_title, episodes.epnumber").
			Joins("JOIN episodes ON episodes.id = payment_episodes.episodes_id").
			Joins("JOIN cartoons ON cartoons.id = episodes.cartoon_id").
			Where("cartoons.member_id = ? AND payment_episodes.author_coins > 0", memberID).
			Order("payment_episodes.id DESC").Limit(coinEntriesShown).
			Scan(&sales).Error},
	}

	history := []coinEntry{}
	for _, query := range queries {
		if query.err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": query.err.Error()})
			return
		}
		for _, entry := range *query.entries {
			entry.Kind = query.kind
			history = append(history, entry)
		}
	}
	sort.SliceStable(history, func(i, j int) bool { return history[i].At.After(history[j].At) })
	if len(history) > coinEntriesShown {
		history = history[:coinEntriesShown]
	}
	c.JSON(http.StatusOK, gin.H{"data": history})
}
