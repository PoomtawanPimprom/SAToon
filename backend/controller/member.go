package controller

import (
	"net/http"

	"github.com/Chinnapatz/ProjectSA/auth"
	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
)

type registerInput struct {
	Username string `binding:"required"`
	Password string `binding:"required"`
	Email    string `binding:"required"`
}

func CreateMember(c *gin.Context) {
	var input registerInput

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	hash, err := auth.HashPassword(input.Password)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	member := entity.Member{
		Username: input.Username,
		Password: hash,
		Email:    input.Email,
	}
	if err := entity.DB().Create(&member).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": member})
}

// memberSummary is what members may know about each other.
type memberSummary struct {
	ID       uint
	Username string
}

// GET /members
func ListMember(c *gin.Context) {
	var members []memberSummary

	if err := entity.DB().Model(&entity.Member{}).Find(&members).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": members})
}
