package controller

import (
	"net/http"

	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
)

// GetCartoonPaymentEpisodesByID lists the episodes the member bought, without
// their content.
// GET /bookshelf/paymentEpisodes/:ID
func GetCartoonPaymentEpisodesByID(c *gin.Context) {
	var episodes []entity.Episodes
	bought := entity.DB().Model(&entity.PaymentEpisode{}).
		Select("episodes_id").
		Where("member_id = ?", currentMember(c).ID)
	if err := entity.DB().Omit("Pictures").
		Where("id IN (?)", bought).
		Order("cartoon_id, epnumber").
		Find(&episodes).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": episodes})
}
