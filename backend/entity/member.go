package entity

import (
	"time"

	"gorm.io/gorm"
)

type Member struct {
	gorm.Model
	Username string `gorm:"uniqueIndex"`
	// Password is a bcrypt hash and is never part of a request or a response.
	Password string `json:"-"`
	// PasswordChangedAt ends the logins from before; nil if it never changed.
	PasswordChangedAt *time.Time `json:"-"`
	Email             string     `gorm:"uniqueIndex"`
	Coins             int
	// NotificationsSeenAt is when the member last opened the notifications.
	NotificationsSeenAt *time.Time `json:"-"`

	PaymentCoins    []PaymentCoin    `gorm:"foreignKey:MemberID"`
	PaymentEpisodes []PaymentEpisode `gorm:"foreignKey:MemberID"`
	Comments        []Comment        `gorm:"foreignKey:MemberID"`
	Historys        []History        `gorm:"foreignKey:MemberID"`
	Ratings         []Rating         `gorm:"foreignKey:MemberID"`
	Cartoons        []Cartoon        `gorm:"foreignKey:MemberID"`
	FollowedCartoon []Follow         `gorm:"foreignKey:MemberID"`
}
