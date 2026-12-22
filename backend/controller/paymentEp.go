package controller

import (
	"errors"
	"net/http"

	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func CheckPaymentEP(c *gin.Context) {
	var PaymentEP entity.PaymentEpisode
	idMember := currentMember(c).ID
	idE := c.Param("ID_E")
	result := entity.DB().Raw("SELECT * FROM payment_episodes WHERE episodes_id = ? AND member_id = ? ", idE, idMember).Scan(&PaymentEP)
	// ตรวจสอบว่ามี error หรือไม่
	if result.Error != nil {
		// มี error ในการดึงข้อมูล
		c.JSON(http.StatusBadRequest, gin.H{"error": result.Error.Error()})
		return
	}
	// ไม่มี error แสดงว่าข้อมูลถูกดึงมาสำเร็จ
	// ตรวจสอบว่ามีข้อมูลหรือไม่
	if result.RowsAffected == 0 {
		// ไม่พบข้อมูล
		c.JSON(http.StatusBadRequest, gin.H{"error": "ไม่พบข้อมูล"})
		return
	}
	// มีข้อมูล ส่งข้อมูลที่ได้กลับไป
	c.JSON(http.StatusOK, gin.H{"data": PaymentEP})
}

var errNotEnoughCoins = errors.New("ยอดเหรียญไม่เพียงพอ")

// UpdatePaymentEp buys an episode. Buying it again costs nothing and returns
// the first payment.
// POST /PaymentEP/:member_ID/:ID_E
func UpdatePaymentEp(c *gin.Context) {
	var episode entity.Episodes
	var payment entity.PaymentEpisode
	member := currentMember(c)

	if tx := entity.DB().Where("id = ?", c.Param("ID_E")).Limit(1).Find(&episode); tx.RowsAffected == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "episode not found"})
		return
	}
	if episode.Price < 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid episode price"})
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
			payment = entity.PaymentEpisode{MemberID: &member.ID, EpisodesID: &episode.ID}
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
