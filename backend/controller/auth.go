package controller

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/Chinnapatz/ProjectSA/auth"
	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
)

const currentMemberKey = "currentMember"

// OptionalLogin lets visitors without a token through, as a member with the
// ID 0. A token that is sent has to be valid.
func OptionalLogin() gin.HandlerFunc {
	requireLogin := RequireLogin()
	return func(c *gin.Context) {
		if c.GetHeader("Authorization") == "" {
			c.Set(currentMemberKey, entity.Member{})
			return
		}
		requireLogin(c)
	}
}

// RequireLogin answers 401 unless the request carries a valid
// "Authorization: Bearer <token>" header.
func RequireLogin() gin.HandlerFunc {
	return func(c *gin.Context) {
		scheme, token, _ := strings.Cut(c.GetHeader("Authorization"), " ")
		if scheme != "Bearer" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "login required"})
			return
		}
		memberID, issuedAt, err := auth.VerifyToken(token)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
			return
		}

		var member entity.Member
		result := entity.DB().Where("id = ?", memberID).Limit(1).Find(&member)
		if result.Error != nil {
			c.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
			return
		}
		if result.RowsAffected == 0 || (member.PasswordChangedAt != nil && issuedAt.Before(*member.PasswordChangedAt)) {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": auth.ErrInvalidToken.Error()})
			return
		}
		c.Set(currentMemberKey, member)
	}
}

// RequireSelf answers 403 unless the member ID in the given URL parameter is
// the caller's own. It must come after RequireLogin.
func RequireSelf(param string) gin.HandlerFunc {
	return func(c *gin.Context) {
		id, err := strconv.ParseUint(c.Param(param), 10, 64)
		if err != nil || uint(id) != currentMember(c).ID {
			forbid(c)
		}
	}
}

// currentMember returns the member that the token of this request belongs to.
// Its ID is 0 for a visitor, which only happens after OptionalLogin.
func currentMember(c *gin.Context) entity.Member {
	return c.MustGet(currentMemberKey).(entity.Member)
}

func forbid(c *gin.Context) {
	c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"error": "forbidden"})
}
