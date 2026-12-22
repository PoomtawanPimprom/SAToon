package entity

import (
	"github.com/Chinnapatz/ProjectSA/auth"
	"gorm.io/driver/sqlite"

	"gorm.io/gorm"
)

var db *gorm.DB

func DB() *gorm.DB {
	return db
}

func SetupDatabase() {
	database, err := gorm.Open(sqlite.Open("ProjectSA.db"), &gorm.Config{})
	if err != nil {
		panic("failed to connect database")
	}

	// Migrate the schema

	database.AutoMigrate(
		&Member{},
		&Categories{},
		&Cartoon{},
		&Episodes{},
		&Package{},
		&PaymentCoin{},
		&PaymentEpisode{},
		&History{},
		&Rating{},
		&Comment{},
		&Follow{},
	)

	if err := hashPlainTextPasswords(database); err != nil {
		panic("failed to hash the stored passwords: " + err.Error())
	}

	db = database

	
}

// hashPlainTextPasswords replaces the passwords that older versions stored as
// plain text. It changes either all of them or none, and skips the ones that
// are hashed already. An empty password is left alone: it can never log in.
func hashPlainTextPasswords(database *gorm.DB) error {
	return database.Transaction(func(tx *gorm.DB) error {
		var members []Member
		if err := tx.Unscoped().Select("id", "password").Find(&members).Error; err != nil {
			return err
		}
		for _, member := range members {
			if member.Password == "" || auth.IsHashed(member.Password) {
				continue
			}
			hash, err := auth.HashLegacyPassword(member.Password)
			if err != nil {
				return err
			}
			if err := tx.Unscoped().Model(&member).UpdateColumn("password", hash).Error; err != nil {
				return err
			}
		}
		return nil
	})
}

