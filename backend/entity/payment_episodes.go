package entity

import (
	"gorm.io/gorm"
)

type PaymentEpisode struct {
	gorm.Model
	EpisodesID *uint
	Episodes   Episodes `gorm:"foreignKey:EpisodesID"`

	// AuthorCoins is what the author of the cartoon got.
	AuthorCoins int `gorm:"not null;default:0" json:"-"`

	MemberID *uint
	Member   Member `gorm:"foreignKey:MemberID"`
}
