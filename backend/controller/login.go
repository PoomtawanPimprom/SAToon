package controller

import (
	"net/http"
	"time"

	"github.com/Chinnapatz/ProjectSA/auth"
	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
)

type loginInput struct {
	Username string `binding:"required"`
	Password string `binding:"required"`
}

// Limits on guessing passwords: per username, and per address over all usernames.
var (
	loginsPerUsername = auth.NewLimiter(10, 15*time.Minute)
	loginsPerAddress  = auth.NewLimiter(100, 15*time.Minute)
)

type loginResponse struct {
	entity.Member
	Token string
}

func LoginByUsername(c *gin.Context) {
	var input loginInput
	var member entity.Member

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if !loginsPerAddress.Allow(c.ClientIP()) || !loginsPerUsername.Allow(input.Username) {
		c.JSON(http.StatusTooManyRequests, gin.H{"error": "too many attempts, try again later"})
		return
	}

	if err := entity.DB().Where("username = ?", input.Username).Limit(1).Find(&member).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// An unknown username gets the same answer as a wrong password.
	if !auth.CheckPassword(member.Password, input.Password) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Passwords do not match"})
		return
	}

	loginsPerUsername.Reset(input.Username)
	c.JSON(http.StatusOK, gin.H{"data": loginResponse{Member: member, Token: auth.IssueToken(member.ID)}})
}

type currentMemberResponse struct {
	entity.Member
	IsAdmin bool
}

// GetMemberByUsername returns the caller's own record.
// GET /login/:username
func GetMemberByUsername(c *gin.Context) {
	member := currentMember(c)
	if c.Param("username") != member.Username {
		forbid(c)
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": currentMemberResponse{Member: member, IsAdmin: isAdmin(member)}})
}
