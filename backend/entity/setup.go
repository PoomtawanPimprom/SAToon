package entity

import (
	"log"
	"os"
	"time"

	"github.com/Chinnapatz/ProjectSA/auth"
	"gorm.io/driver/sqlite"

	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var db *gorm.DB

func DB() *gorm.DB {
	return db
}

func SetupDatabase() {
	database, err := gorm.Open(sqlite.Open("ProjectSA.db"), &gorm.Config{
		// The default logger, except that failed and slow queries are logged
		// without their values: those can be e-mails and password hashes.
		Logger: logger.New(log.New(os.Stdout, "\r\n", log.LstdFlags), logger.Config{
			SlowThreshold:        200 * time.Millisecond,
			LogLevel:             logger.Warn,
			Colorful:             true,
			ParameterizedQueries: true,
		}),
	})
	if err != nil {
		panic("failed to connect database")
	}

	// Titles of episodes were unique over all cartoons in older versions.
	if migrator := database.Migrator(); migrator.HasIndex(&Episodes{}, "idx_episodes_title") {
		if err := migrator.DropIndex(&Episodes{}, "idx_episodes_title"); err != nil {
			panic("failed to allow equal episode titles: " + err.Error())
		}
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

	if err := seed(database); err != nil {
		panic("failed to add the genres and packages: " + err.Error())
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

