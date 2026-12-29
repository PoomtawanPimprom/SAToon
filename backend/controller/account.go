package controller

import (
	"net/http"
	"strings"
	"time"

	"github.com/Chinnapatz/ProjectSA/auth"
	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
)

type passwordInput struct {
	CurrentPassword string `binding:"required"`
	NewPassword     string `binding:"required"`
}

type emailInput struct {
	CurrentPassword string `binding:"required"`
	Email           string `binding:"required,email"`
}

// confirmPassword checks the password again before a change to the account, so
// that a token alone is not enough to take it over. It answers the request
// when the password is wrong. The attempts count as logins.
func confirmPassword(c *gin.Context, password string) bool {
	member := currentMember(c)
	if !loginsPerUsername.Allow(member.Username) {
		c.JSON(http.StatusTooManyRequests, gin.H{"error": "ลองบ่อยเกินไป กรุณารอสักครู่"})
		return false
	}
	if !auth.CheckPassword(member.Password, password) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "รหัสผ่านปัจจุบันไม่ถูกต้อง"})
		return false
	}
	loginsPerUsername.Reset(member.Username)
	return true
}

// UpdatePassword changes the password and ends all other logins. The answer
// has a new token for this one.
// PUT /members/:ID/password
func UpdatePassword(c *gin.Context) {
	var input passwordInput
	member := currentMember(c)
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if !confirmPassword(c, input.CurrentPassword) {
		return
	}
	hash, err := auth.HashPassword(input.NewPassword)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "รหัสผ่านใหม่ยาวเกินไป"})
		return
	}
	// Tokens know the second they were issued in, not more.
	now := time.Now().Truncate(time.Second)
	if err := entity.DB().Model(&member).
		Updates(entity.Member{Password: hash, PasswordChangedAt: &now}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": loginResponse{Member: member, Token: auth.IssueToken(member.ID)}})
}

// PUT /members/:ID/email
func UpdateEmail(c *gin.Context) {
	var input emailInput
	member := currentMember(c)
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if !confirmPassword(c, input.CurrentPassword) {
		return
	}
	if err := entity.DB().Model(&member).Update("email", input.Email).Error; err != nil {
		if strings.Contains(err.Error(), "UNIQUE constraint failed: members.email") {
			c.JSON(http.StatusBadRequest, gin.H{"error": "อีเมลนี้มีคนใช้แล้ว"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": member})
}
