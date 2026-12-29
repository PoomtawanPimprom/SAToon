package controller

import (
	"net/http"
	"time"

	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
)

const maxNotifications = 30

// notification tells about an episode that was published after the member
// started to follow its cartoon.
type notification struct {
	EpisodeID    uint
	Epnumber     int
	Title        string
	Thumbnail    string
	CreatedAt    time.Time
	CartoonID    uint
	CartoonTitle string
	IsNew        bool
}

// GET /notifications/:memberID
func ListNotifications(c *gin.Context) {
	member := currentMember(c)
	notifications := []notification{}
	if err := entity.DB().Model(&entity.Episodes{}).
		Select("episodes.id AS episode_id, episodes.epnumber, episodes.title, episodes.thumbnail, episodes.created_at, "+
			"cartoons.id AS cartoon_id, cartoons.title AS cartoon_title").
		Joins("JOIN cartoons ON cartoons.id = episodes.cartoon_id").
		Where("cartoons.member_id IS NOT ?", member.ID).
		Where("EXISTS (SELECT 1 FROM follows WHERE follows.cartoon_id = cartoons.id AND follows.member_id = ? AND follows.created_at < episodes.created_at)", member.ID).
		Order("episodes.created_at DESC").
		Limit(maxNotifications).
		Scan(&notifications).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	for i := range notifications {
		notifications[i].IsNew = member.NotificationsSeenAt == nil ||
			notifications[i].CreatedAt.After(*member.NotificationsSeenAt)
	}
	c.JSON(http.StatusOK, gin.H{"data": notifications})
}

// POST /notifications/:memberID/seen
func MarkNotificationsSeen(c *gin.Context) {
	member := currentMember(c)
	if err := entity.DB().Model(&member).UpdateColumn("notifications_seen_at", time.Now()).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": "seen"})
}
