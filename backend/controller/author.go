package controller

import (
	"net/http"

	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
)

// authorPage is what everyone may know about a member who publishes.
type authorPage struct {
	ID       uint
	Username string
	Cartoons []entity.Cartoon
}

// GetAuthor returns a member with their cartoons, newest first. Members who
// published nothing are not authors: for them it answers 404.
// GET /authors/:ID
func GetAuthor(c *gin.Context) {
	var author authorPage
	if err := entity.DB().Where("member_id = ?", c.Param("ID")).Order("id DESC").Find(&author.Cartoons).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	var member entity.Member
	if err := entity.DB().Select("id", "username").Where("id = ?", c.Param("ID")).Limit(1).Find(&member).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if len(author.Cartoons) == 0 || member.ID == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "author not found"})
		return
	}
	author.ID, author.Username = member.ID, member.Username
	c.JSON(http.StatusOK, gin.H{"data": author})
}
