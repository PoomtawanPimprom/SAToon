package controller

import (
	"net/http"
	"strings"
	"time"

	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type cartoonInput struct {
	Title                string `binding:"required"`
	Summary              string
	Square_Thumbnail     string `binding:"required,startswith=data:image/"`
	Horizontal_Thumbnail string `binding:"required,startswith=data:image/"`
	CategoriesID         uint   `binding:"required"`
}

// bindCartoon reads a cartoon from the request, or answers 400.
func bindCartoon(c *gin.Context) (cartoonInput, bool) {
	var input cartoonInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return input, false
	}
	var categories int64
	entity.DB().Model(&entity.Categories{}).Where("id = ?", input.CategoriesID).Count(&categories)
	if categories == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "category not found"})
		return input, false
	}
	return input, true
}

// respondSaved answers with the saved record, or tells why it was not saved.
func respondSaved(c *gin.Context, record any, err error) {
	if err == nil {
		c.JSON(http.StatusOK, gin.H{"data": record})
		return
	}
	message := err.Error()
	if strings.Contains(message, "UNIQUE constraint failed: cartoons.title") {
		message = "ชื่อเรื่องนี้มีคนใช้แล้ว"
	}
	c.JSON(http.StatusBadRequest, gin.H{"error": message})
}

// ownCartoon returns the cartoon if it was published by the caller, and
// answers the request otherwise.
func ownCartoon(c *gin.Context, id any) (entity.Cartoon, bool) {
	var cartoon entity.Cartoon
	if tx := entity.DB().Where("id = ?", id).Limit(1).Find(&cartoon); tx.RowsAffected == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "cartoon not found"})
		return cartoon, false
	}
	if cartoon.MemberID == nil || *cartoon.MemberID != currentMember(c).ID {
		forbid(c)
		return cartoon, false
	}
	return cartoon, true
}

// POST /cartoons/:ID
func CreateSeries(c *gin.Context) {
	member := currentMember(c)
	input, ok := bindCartoon(c)
	if !ok {
		return
	}
	series := entity.Cartoon{
		MemberID:             &member.ID,
		CategoriesID:         &input.CategoriesID,
		Title:                input.Title,
		Summary:              input.Summary,
		Square_Thumbnail:     input.Square_Thumbnail,
		Horizontal_Thumbnail: input.Horizontal_Thumbnail,
		Datetime:             time.Now(),
	}
	respondSaved(c, &series, entity.DB().Create(&series).Error)
}

// PUT /cartoon/:ID
func UpdateSeries(c *gin.Context) {
	cartoon, ok := ownCartoon(c, c.Param("ID"))
	if !ok {
		return
	}
	input, ok := bindCartoon(c)
	if !ok {
		return
	}
	// Select, because an empty summary has to be saved too.
	err := entity.DB().Model(&cartoon).
		Select("Title", "Summary", "Square_Thumbnail", "Horizontal_Thumbnail", "CategoriesID").
		Updates(entity.Cartoon{
			Title:                input.Title,
			Summary:              input.Summary,
			Square_Thumbnail:     input.Square_Thumbnail,
			Horizontal_Thumbnail: input.Horizontal_Thumbnail,
			CategoriesID:         &input.CategoriesID,
		}).Error
	respondSaved(c, &cartoon, err)
}

// DeleteSeries deletes a cartoon with everything that belongs to it, unless
// someone paid for one of its episodes.
// DELETE /cartoon/:ID
func DeleteSeries(c *gin.Context) {
	cartoon, ok := ownCartoon(c, c.Param("ID"))
	if !ok {
		return
	}
	err := entity.DB().Transaction(func(tx *gorm.DB) error {
		if err := deleteEpisodes(tx, "cartoon_id = ?", cartoon.ID); err != nil {
			return err
		}
		for _, record := range []any{&entity.Follow{}, &entity.Rating{}, &entity.History{}} {
			if err := tx.Unscoped().Where("cartoon_id = ?", cartoon.ID).Delete(record).Error; err != nil {
				return err
			}
		}
		return tx.Unscoped().Delete(&cartoon).Error
	})
	respondDeleted(c, err)
}

// publishedCartoon is a cartoon with what its author earned from it.
type publishedCartoon struct {
	entity.Cartoon
	Sales  int
	Earned int
}

// GetCartoon lists the cartoons of the caller.
// GET /cartoons/:ID
func GetCartoon(c *gin.Context) {
	var cartoons []entity.Cartoon
	if err := entity.DB().Where("member_id = ?", currentMember(c).ID).Find(&cartoons).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	var totals []struct {
		CartoonID uint
		Sales     int
		Earned    int
	}
	if err := entity.DB().Model(&entity.PaymentEpisode{}).
		Select("episodes.cartoon_id, COUNT(*) AS sales, SUM(payment_episodes.author_coins) AS earned").
		Joins("JOIN episodes ON episodes.id = payment_episodes.episodes_id").
		Joins("JOIN cartoons ON cartoons.id = episodes.cartoon_id").
		Where("cartoons.member_id = ?", currentMember(c).ID).
		Group("episodes.cartoon_id").
		Scan(&totals).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	published := make([]publishedCartoon, len(cartoons))
	for i, cartoon := range cartoons {
		published[i].Cartoon = cartoon
		for _, total := range totals {
			if total.CartoonID == cartoon.ID {
				published[i].Sales = total.Sales
				published[i].Earned = total.Earned
			}
		}
	}
	c.JSON(http.StatusOK, gin.H{"data": published})
}

// signedCartoon is a cartoon with the name of its author.
type signedCartoon struct {
	entity.Cartoon
	Author string
}

// GET /cartoon/:ID
func GetCartoonByID(c *gin.Context) {
	var cartoon entity.Cartoon
	if tx := entity.DB().Where("id = ?", c.Param("ID")).Limit(1).Find(&cartoon); tx.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "cartoon not found"})
		return
	}
	var author entity.Member
	if err := entity.DB().Select("username").Where("id = ?", cartoon.MemberID).Limit(1).Find(&author).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": signedCartoon{Cartoon: cartoon, Author: author.Username}})
}
