package entity

import (
	"time"

	"gorm.io/gorm"
)

// States of a top-up. The coins are added when it is approved.
const (
	TopUpPending  = "pending"
	TopUpApproved = "approved"
	TopUpRejected = "rejected"
)

type PaymentCoin struct {
	gorm.Model
	// The default is for the rows from before there was a status: their coins
	// were added right away.
	Status		string		`gorm:"not null;default:approved"`
	Datetime	time.Time

	PackageID	*uint
	Package 	Package 	`gorm:"foreignKey:PackageID"`

	MemberID	*uint
	Member		Member 		`gorm:"foreignKey:MemberID"`

}