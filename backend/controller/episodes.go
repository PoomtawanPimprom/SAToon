package controller

import (
	"net/http"

	
	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
)

func CreateEpisodes(c *gin.Context) {
	var episodes entity.Episodes
	var cartoon entity.Cartoon

	idCartoon := c.Param("ID")

	if tx := entity.DB().Where("id = ?", idCartoon).Limit(1).Find(&cartoon); tx.RowsAffected == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "cartoon not found"})
		return
	}
	if cartoon.MemberID == nil || *cartoon.MemberID != currentMember(c).ID {
		forbid(c)
		return
	}

	if err := c.ShouldBindJSON(&episodes); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	// Buying an episode with a negative price would add coins.
	if episodes.Price < 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "price must not be negative"})
		return
	}

	Chapter := entity.Episodes{
		CartoonID:  &cartoon.ID,
		Title:      episodes.Title,
		Pictures:   episodes.Pictures,
		Epnumber:  	episodes.Epnumber,
		Thumbnail:  episodes.Thumbnail,
		Price:      episodes.Price,
	}

	if err := entity.DB().Create(&Chapter).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": Chapter})
}

func GetEpisodeByID(c *gin.Context) {
	var episodes []entity.Episodes
	idCartoon := c.Param("ID")
	if err := entity.DB().Raw("SELECT * FROM episodes WHERE cartoon_id = ?", idCartoon).Scan(&episodes).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": episodes})

}

func GetChapterByID(c *gin.Context) {
	var episodes []entity.Episodes
	idEpisodes := c.Param("ID")
	if err := entity.DB().Raw("SELECT * FROM episodes WHERE id = ?", idEpisodes).Scan(&episodes).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": episodes})

}