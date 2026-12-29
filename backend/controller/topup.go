package controller

import (
	"errors"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// adminsEnv names the variable with the usernames, separated by commas, of the
// members who confirm that a top-up has been paid.
const adminsEnv = "SATOON_ADMINS"

func isAdmin(member entity.Member) bool {
	for _, username := range strings.Split(os.Getenv(adminsEnv), ",") {
		if username = strings.TrimSpace(username); username != "" && username == member.Username {
			return true
		}
	}
	return false
}

// RequireAdmin answers 403 to everyone but admins. It must come after RequireLogin.
func RequireAdmin() gin.HandlerFunc {
	return func(c *gin.Context) {
		if !isAdmin(currentMember(c)) {
			forbid(c)
		}
	}
}

// RequestTopUp asks for a coin package. The coins follow once an admin has
// confirmed the payment.
// POST /package/:ID/:ID_package
func RequestTopUp(c *gin.Context) {
	var coinPackage entity.Package
	member := currentMember(c)

	if tx := entity.DB().Where("id = ?", c.Param("ID_package")).Limit(1).Find(&coinPackage); tx.RowsAffected == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "package not found"})
		return
	}

	payment := entity.PaymentCoin{
		MemberID:  &member.ID,
		PackageID: &coinPackage.ID,
		Datetime:  time.Now(),
		Status:    entity.TopUpPending,
	}
	if err := entity.DB().Create(&payment).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": payment})
}

type pendingTopUp struct {
	ID       uint
	Datetime time.Time
	Username string
	Price    int
	Coin     int
}

// GET /topups
func ListPendingTopUps(c *gin.Context) {
	topUps := []pendingTopUp{}
	err := entity.DB().Model(&entity.PaymentCoin{}).
		Select("payment_coins.id, payment_coins.datetime, members.username, packages.price, packages.coin").
		Joins("JOIN members ON members.id = payment_coins.member_id").
		Joins("JOIN packages ON packages.id = payment_coins.package_id").
		Where("payment_coins.status = ?", entity.TopUpPending).
		Order("payment_coins.id").
		Scan(&topUps).Error
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": topUps})
}

var errNoPendingTopUp = errors.New("no pending top-up with this ID")

// POST /topups/:ID/approve
func ApproveTopUp(c *gin.Context) {
	settleTopUp(c, entity.TopUpApproved)
}

// POST /topups/:ID/reject
func RejectTopUp(c *gin.Context) {
	settleTopUp(c, entity.TopUpRejected)
}

func settleTopUp(c *gin.Context, status string) {
	var payment entity.PaymentCoin
	err := entity.DB().Transaction(func(tx *gorm.DB) error {
		// Only the first of two simultaneous answers finds it pending.
		settled := tx.Model(&entity.PaymentCoin{}).
			Where("id = ? AND status = ?", c.Param("ID"), entity.TopUpPending).
			Update("status", status)
		if settled.Error != nil {
			return settled.Error
		}
		if settled.RowsAffected == 0 {
			return errNoPendingTopUp
		}
		if err := tx.Preload("Package").Where("id = ?", c.Param("ID")).First(&payment).Error; err != nil {
			return err
		}
		if status != entity.TopUpApproved {
			return nil
		}
		return tx.Model(&entity.Member{}).Where("id = ?", payment.MemberID).
			Update("coins", gorm.Expr("coins + ?", payment.Package.Coin)).Error
	})
	if errors.Is(err, errNoPendingTopUp) {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": gin.H{"ID": payment.ID, "Status": payment.Status}})
}
