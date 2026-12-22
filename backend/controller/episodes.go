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

// canRead tells whether the member bought the episode or published it. Free
// episodes are open to everyone.
func canRead(member entity.Member, episode entity.Episodes) (bool, error) {
	if episode.Price == 0 {
		return true, nil
	}
	var purchases, ownCartoons int64
	if err := entity.DB().Model(&entity.PaymentEpisode{}).
		Where("member_id = ? AND episodes_id = ?", member.ID, episode.ID).
		Count(&purchases).Error; err != nil {
		return false, err
	}
	err := entity.DB().Model(&entity.Cartoon{}).
		Where("id = ? AND member_id = ?", episode.CartoonID, member.ID).
		Count(&ownCartoons).Error
	return purchases > 0 || ownCartoons > 0, err
}

// GetEpisodeByID lists the episodes of a cartoon, without their content.
func GetEpisodeByID(c *gin.Context) {
	var episodes []entity.Episodes
	idCartoon := c.Param("ID")
	if err := entity.DB().Raw("SELECT * FROM episodes WHERE cartoon_id = ?", idCartoon).Scan(&episodes).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	for i := range episodes {
		episodes[i].Pictures = ""
	}
	c.JSON(http.StatusOK, gin.H{"data": episodes})

}

// GetChapterByID returns an episode, in a list, to a member who may read it.
func GetChapterByID(c *gin.Context) {
	var episodes []entity.Episodes
	idEpisodes := c.Param("ID")
	if err := entity.DB().Raw("SELECT * FROM episodes WHERE id = ?", idEpisodes).Scan(&episodes).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	for _, episode := range episodes {
		allowed, err := canRead(currentMember(c), episode)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		if !allowed {
			forbid(c)
			return
		}
	}
	c.JSON(http.StatusOK, gin.H{"data": episodes})

}