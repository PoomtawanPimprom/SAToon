package entity

import (
	"gorm.io/gorm"
)

type History struct {
	gorm.Model

	CartoonID *uint
	Cartoon   Cartoon `gorm:"foreignKey:CartoonID"`

	// EpisodesID is the episode of the cartoon that was read last.
	EpisodesID *uint
	Episodes   Episodes `gorm:"foreignKey:EpisodesID"`

	MemberID *uint
	Member   Member `gorm:"foreignKey:MemberID"`
}
