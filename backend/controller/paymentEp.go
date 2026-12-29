package controller

import (
	"errors"
	"net/http"

	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

var errNotEnoughCoins = errors.New("ยอดเหรียญไม่เพียงพอ")

// authorPercent is the part of the price that goes to the author, rounded down.
const authorPercent = 70

// UpdatePaymentEp buys an episode. Buying it again costs nothing and returns
// the first payment.
// POST /PaymentEP/:member_ID/:ID_E
func UpdatePaymentEp(c *gin.Context) {
	var episode entity.Episodes
	var payment entity.PaymentEpisode
	member := currentMember(c)

	if tx := entity.DB().Where("id = ?", c.Param("ID_E")).Omit("Pictures").Limit(1).Find(&episode); tx.RowsAffected == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "episode not found"})
		return
	}
	if episode.Price < 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid episode price"})
		return
	}

	var cartoon entity.Cartoon
	if err := entity.DB().Select("id", "member_id").Where("id = ?", episode.CartoonID).Limit(1).Find(&cartoon).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if cartoon.MemberID != nil && *cartoon.MemberID == member.ID {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ตอนนี้เป็นผลงานของคุณ อ่านได้เลยโดยไม่ต้องซื้อ"})
		return
	}

	err := entity.DB().Transaction(func(tx *gorm.DB) error {
		// Checking and charging is one statement, and it comes first so that
		// it locks the database: simultaneous purchases happen one by one.
		charge := tx.Model(&member).
			Where("coins >= ?", episode.Price).
			Where("NOT EXISTS (SELECT 1 FROM payment_episodes WHERE member_id = ? AND episodes_id = ? AND deleted_at IS NULL)", member.ID, episode.ID).
			Update("coins", gorm.Expr("coins - ?", episode.Price))
		if charge.Error != nil {
			return charge.Error
		}
		if charge.RowsAffected == 1 {
			payment = entity.PaymentEpisode{MemberID: &member.ID, EpisodesID: &episode.ID, Price: &episode.Price}
			if cartoon.MemberID != nil {
				payment.AuthorCoins = episode.Price * authorPercent / 100
				if err := tx.Model(&entity.Member{}).
					Where("id = ?", cartoon.MemberID).
					Update("coins", gorm.Expr("coins + ?", payment.AuthorCoins)).Error; err != nil {
					return err
				}
			}
			return tx.Create(&payment).Error
		}

		bought := tx.Where("member_id = ? AND episodes_id = ?", member.ID, episode.ID).Limit(1).Find(&payment)
		if bought.Error == nil && bought.RowsAffected == 0 {
			return errNotEnoughCoins
		}
		return bought.Error
	})
	if errors.Is(err, errNotEnoughCoins) {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": payment})
}
