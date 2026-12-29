package entity

import "gorm.io/gorm"

// seed fills a new database with the genres and coin packages that the site
// needs. A table that has or had rows is left alone.
func seed(database *gorm.DB) error {
	return database.Transaction(func(tx *gorm.DB) error {
		if err := createIfEmpty(tx, []Categories{
			{Type: "Drama"},
			{Type: "Fantasy"},
			{Type: "Action"},
			{Type: "SuperHero"},
			{Type: "Comedy"},
			{Type: "Romance"},
			{Type: "Sci-Fi"},
			{Type: "Thriller"},
			{Type: "SuperNatural"},
			{Type: "Other"},
		}); err != nil {
			return err
		}
		return createIfEmpty(tx, []Package{
			{Price: 40, Coin: 185},
			{Price: 100, Coin: 470},
			{Price: 200, Coin: 960},
			{Price: 350, Coin: 1750},
			{Price: 1000, Coin: 5100},
			{Price: 1200, Coin: 6300},
		})
	})
}

func createIfEmpty[T any](tx *gorm.DB, rows []T) error {
	var count int64
	if err := tx.Unscoped().Model(new(T)).Count(&count).Error; err != nil || count > 0 {
		return err
	}
	return tx.Create(&rows).Error
}
