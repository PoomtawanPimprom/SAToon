package controller

import (
	"net/http"
	"time"

	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

//GET /package
func PackageCoin(c *gin.Context) {
	var packageC []entity.Package
	if err := entity.DB().Raw("SELECT * FROM packages").Find(&packageC).Error; err != nil{
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data":packageC})
}

// POST /package/:ID/:ID_package
func UpdateCoin(c *gin.Context) {
	var pkCoin entity.Package
	member := currentMember(c)
	idPackage := c.Param("ID_package")

	if tx := entity.DB().Where("id = ?", idPackage).Limit(1).Find(&pkCoin); tx.RowsAffected == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "package not found"})
		return
	}

	payment := entity.PaymentCoin{
		MemberID:  &member.ID,
		PackageID: &pkCoin.ID,
		Datetime:  time.Now(),
	}
	err := entity.DB().Transaction(func(tx *gorm.DB) error {
		// The database does the addition, so simultaneous top-ups all count.
		if err := tx.Model(&member).Update("coins", gorm.Expr("coins + ?", pkCoin.Coin)).Error; err != nil {
			return err
		}
		return tx.Create(&payment).Error
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": payment})
}
