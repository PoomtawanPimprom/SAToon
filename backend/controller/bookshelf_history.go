package controller

import (
	"net/http"
	"time"

	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// CreateHistory remembers the episode as the one the member read last of its
// cartoon.
// POST /bookshelf/history/:memberID/:episodeID
func CreateHistory(c *gin.Context) {
	var episode entity.Episodes
	member := currentMember(c)
	if tx := entity.DB().Omit("Pictures").Where("id = ?", c.Param("episodeID")).Limit(1).Find(&episode); tx.RowsAffected == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "episode not found"})
		return
	}
	allowed, err := readable(member, []entity.Episodes{episode})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if !allowed[episode.ID] {
		forbid(c)
		return
	}

	history := entity.History{MemberID: &member.ID, CartoonID: episode.CartoonID, EpisodesID: &episode.ID}
	err = entity.DB().Transaction(func(tx *gorm.DB) error {
		// Older versions added a row for every visit; they become one.
		if err := tx.Unscoped().
			Where("member_id = ? AND cartoon_id = ?", member.ID, episode.CartoonID).
			Delete(&entity.History{}).Error; err != nil {
			return err
		}
		return tx.Create(&history).Error
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": history})
}

// readCartoon is a cartoon with the episode that the member read last. The
// episode is missing in rows of older versions and after it was deleted.
type readCartoon struct {
	entity.Cartoon
	ReadAt       time.Time
	EpisodeID    *uint
	EpisodeTitle string
	Epnumber     *int
}

// GetCartoonHistoryByID lists the cartoons the member read, the latest first.
// GET /bookshelf/history/:memberID
func GetCartoonHistoryByID(c *gin.Context) {
	var histories []entity.History
	if err := entity.DB().
		Preload("Cartoon").
		Preload("Episodes", func(db *gorm.DB) *gorm.DB { return db.Omit("Pictures") }).
		Where("member_id = ?", currentMember(c).ID).
		Order("created_at DESC").
		Find(&histories).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	read := []readCartoon{}
	seen := make(map[uint]bool)
	for _, history := range histories {
		if history.Cartoon.ID == 0 || seen[history.Cartoon.ID] {
			continue
		}
		seen[history.Cartoon.ID] = true
		item := readCartoon{Cartoon: history.Cartoon, ReadAt: history.CreatedAt}
		if history.EpisodesID != nil && history.Episodes.ID != 0 {
			item.EpisodeID = history.EpisodesID
			item.EpisodeTitle = history.Episodes.Title
			epnumber := history.Episodes.Epnumber
			item.Epnumber = &epnumber
		}
		read = append(read, item)
	}
	c.JSON(http.StatusOK, gin.H{"data": read})
}
