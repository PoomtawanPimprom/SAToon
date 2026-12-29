package controller

import (
	"net/http"
	"time"

	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
)

type commentInput struct {
	Message string `binding:"required,max=500"`
}

// POST /comments/:ID/:IDep
func CreateComment(c *gin.Context) {
	var input commentInput
	var episode entity.Episodes
	member := currentMember(c)

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if tx := entity.DB().Select("id").Where("id = ?", c.Param("IDep")).Limit(1).Find(&episode); tx.RowsAffected == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "episode not found"})
		return
	}
	comment := entity.Comment{
		MemberID:   &member.ID,
		Message:    input.Message,
		Datetime:   time.Now(),
		EpisodesID: &episode.ID,
	}
	if err := entity.DB().Create(&comment).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": comment})
}

// listedComment is a comment with the name of its writer.
type listedComment struct {
	entity.Comment
	Username string
}

// GetComment lists the comments on an episode.
// GET /comments/:ID
func GetComment(c *gin.Context) {
	comments := []listedComment{}
	if err := entity.DB().Model(&entity.Comment{}).
		Select("comments.*, members.username").
		Joins("LEFT JOIN members ON members.id = comments.member_id").
		Where("comments.episodes_id = ?", c.Param("ID")).
		Order("comments.id").
		Scan(&comments).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": comments})
}

// DeleteComment lets members delete their own comments, and admins any.
// DELETE /comments/:ID
func DeleteComment(c *gin.Context) {
	var comment entity.Comment
	member := currentMember(c)
	if tx := entity.DB().Where("id = ?", c.Param("ID")).Limit(1).Find(&comment); tx.RowsAffected == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "comment not found"})
		return
	}
	if !isAdmin(member) && (comment.MemberID == nil || *comment.MemberID != member.ID) {
		forbid(c)
		return
	}
	respondDeleted(c, entity.DB().Unscoped().Delete(&comment).Error)
}
