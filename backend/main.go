package main

import (
	"log"
	"os"

	"github.com/Chinnapatz/ProjectSA/auth"
	"github.com/Chinnapatz/ProjectSA/controller"
	"github.com/Chinnapatz/ProjectSA/entity"
	"github.com/gin-gonic/gin"
)

const PORT = "8080"

func main() {
	if err := auth.LoadSecret(); err != nil {
		log.Fatal(err)
	}
	entity.SetupDatabase()
	setupRouter().Run()
}

func setupRouter() *gin.Engine {
	r := gin.Default()
	// Take the client's address from the connection: headers can be forged, and
	// the login limit counts per address.
	r.SetTrustedProxies(nil)
	r.Use(CORSMiddleware())

	r.POST("/members", controller.CreateMember)
	r.POST("/login", controller.LoginByUsername)

	// What visitors may see without a login. Episodes that cost coins stay shut.
	public := r.Group("", controller.OptionalLogin())
	public.GET("/home", controller.GetCartoonToDashboard)
	public.GET("/categories", controller.GetCategories)
	public.GET("/cartoon/:ID", controller.GetCartoonByID)
	public.GET("/authors/:ID", controller.GetAuthor)
	public.GET("/episodes/:ID", controller.GetEpisodeByID)
	public.GET("/episode/:ID", controller.GetChapterByID)
	public.GET("/comments/:ID", controller.GetComment)
	public.GET("/cartoon/rating", controller.GetCartoonRating1stID)
	public.GET("/cartoon/ratings2nd", controller.GetCartoonRating2ndID)
	public.GET("/cartoon/ratings3th", controller.GetCartoonRating3thID)

	// Everything else needs a token.

	// RequireSelf("x") only lets members through whose own ID is in ":x".
	api := r.Group("", controller.RequireLogin())
	// User Routes
	//All page
	api.GET("/login/:username", controller.GetMemberByUsername)
	//Page.account
	api.PUT("/members/:ID/password", controller.RequireSelf("ID"), controller.UpdatePassword)
	api.PUT("/members/:ID/email", controller.RequireSelf("ID"), controller.UpdateEmail)
	//Page.publish
	api.POST("/episodes/:ID", controller.CreateEpisodes)
	api.PUT("/episode/:ID", controller.UpdateEpisode)
	api.DELETE("/episode/:ID", controller.DeleteEpisode)
	api.PUT("/cartoon/:ID", controller.UpdateSeries)
	api.DELETE("/cartoon/:ID", controller.DeleteSeries)
	api.POST("/cartoons/:ID", controller.RequireSelf("ID"), controller.CreateSeries)
	//Page.paymentCoin
	api.GET("/package", controller.PackageCoin)
	api.POST("/package/:ID/:ID_package", controller.RequireSelf("ID"), controller.RequestTopUp)
	//Page.coinHistory
	api.GET("/coins/:memberID", controller.RequireSelf("memberID"), controller.ListCoinHistory)
	//Page.Topups
	api.GET("/topups", controller.RequireAdmin(), controller.ListPendingTopUps)
	api.POST("/topups/:ID/approve", controller.RequireAdmin(), controller.ApproveTopUp)
	api.POST("/topups/:ID/reject", controller.RequireAdmin(), controller.RejectTopUp)
	//Page.Catagories
	api.GET("/cartoons/:ID", controller.RequireSelf("ID"), controller.GetCartoon)

	//Page.paymentEpisode
	api.POST("/PaymentEP/:member_ID/:ID_E", controller.RequireSelf("member_ID"), controller.UpdatePaymentEp)

	//Page.Comment
	api.POST("/comments/:ID/:IDep", controller.RequireSelf("ID"), controller.CreateComment)
	api.DELETE("/comments/:ID", controller.DeleteComment)

	//Page.Bookshelf/follow
	api.GET("/bookshelf/follow/:ID", controller.RequireSelf("ID"), controller.GetCartoonFollowByID)

	api.POST("/bookshelf/follows/:memberID/:cartoonID", controller.RequireSelf("memberID"), controller.CreateFollow)
	api.GET("/bookshelf/followsCheck/:memberID/:cartoonID", controller.RequireSelf("memberID"), controller.CheckCartoonFollowByID)
	api.DELETE("/bookshelf/follows/:memberID/:cartoonID", controller.RequireSelf("memberID"), controller.DeleteFollow)

	//Notifications
	api.GET("/notifications/:memberID", controller.RequireSelf("memberID"), controller.ListNotifications)
	api.POST("/notifications/:memberID/seen", controller.RequireSelf("memberID"), controller.MarkNotificationsSeen)

	//Page.rating
	api.POST("/cartoon/ratings/:mem4RatingID/:toon4RatingID", controller.RequireSelf("mem4RatingID"), controller.CreateRating)
	api.GET("/cartoon/ratingCheck/:mem4RatingID/:toon4RatingID", controller.RequireSelf("mem4RatingID"), controller.CheckCartoonRatingByID)
	api.DELETE("/cartoon/ratingDEL/:mem4RatingID/:toon4RatingID", controller.RequireSelf("mem4RatingID"), controller.DeleteRating)

	//Page.Bookshelf/paymentEpisodes
	api.GET("/bookshelf/paymentEpisodes/:ID", controller.RequireSelf("ID"), controller.GetCartoonPaymentEpisodesByID)

	//Page.Bookshelf/history
	api.GET("/bookshelf/history/:memberID", controller.RequireSelf("memberID"), controller.GetCartoonHistoryByID)
	api.POST("/bookshelf/history/:memberID/:episodeID", controller.RequireSelf("memberID"), controller.CreateHistory)

	return r
}

// CORSMiddleware lets the frontend, and no other site, call the API. The token
// travels in the Authorization header, so cookies are not allowed.
func CORSMiddleware() gin.HandlerFunc {
	origin := os.Getenv("SATOON_CORS_ORIGIN")
	if origin == "" {
		origin = "http://localhost:3000"
	}
	return func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", origin)
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization")
		c.Header("Access-Control-Allow-Methods", "POST, PUT, OPTIONS, GET, DELETE")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	}
}
