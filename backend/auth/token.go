package auth

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"fmt"
	"log"
	"os"
	"strconv"
	"strings"
	"time"
)

const (
	// SecretEnv names the environment variable that holds the signing secret.
	SecretEnv = "SATOON_TOKEN_SECRET"

	minSecretBytes = 32

	// tokenLifetime matches the 7 days the frontend remembers a login.
	tokenLifetime = 7 * 24 * time.Hour
)

// ErrInvalidToken covers malformed, forged and expired tokens alike.
var ErrInvalidToken = errors.New("invalid or expired token")

var secret []byte

// LoadSecret reads the signing secret from the environment. Without one it
// makes up a random secret, which only lasts until the server stops.
func LoadSecret() error {
	value := os.Getenv(SecretEnv)
	if value == "" {
		random := make([]byte, minSecretBytes)
		if _, err := rand.Read(random); err != nil {
			return err
		}
		secret = random
		log.Printf("WARNING: %s is not set. Using a random secret: everyone has to log in again after a restart.", SecretEnv)
		return nil
	}
	if len(value) < minSecretBytes {
		return fmt.Errorf("%s must be at least %d characters long", SecretEnv, minSecretBytes)
	}
	secret = []byte(value)
	return nil
}

// IssueToken returns "<member id>.<expiry in Unix seconds>.<HMAC-SHA256>".
func IssueToken(memberID uint) string {
	return issueToken(memberID, time.Now().Add(tokenLifetime))
}

func issueToken(memberID uint, expiresAt time.Time) string {
	payload := fmt.Sprintf("%d.%d", memberID, expiresAt.Unix())
	return payload + "." + sign(payload)
}

// VerifyToken returns the member the token was issued to, and when.
func VerifyToken(token string) (uint, time.Time, error) {
	end := strings.LastIndex(token, ".")
	if end < 0 {
		return 0, time.Time{}, ErrInvalidToken
	}
	payload, signature := token[:end], token[end+1:]
	if !hmac.Equal([]byte(signature), []byte(sign(payload))) {
		return 0, time.Time{}, ErrInvalidToken
	}

	id, expiry, _ := strings.Cut(payload, ".")
	memberID, err := strconv.ParseUint(id, 10, 64)
	if err != nil {
		return 0, time.Time{}, ErrInvalidToken
	}
	expiresAt, err := strconv.ParseInt(expiry, 10, 64)
	if err != nil || time.Now().Unix() >= expiresAt {
		return 0, time.Time{}, ErrInvalidToken
	}
	return uint(memberID), time.Unix(expiresAt, 0).Add(-tokenLifetime), nil
}

func sign(payload string) string {
	if len(secret) == 0 {
		panic("auth: LoadSecret has not been called")
	}
	mac := hmac.New(sha256.New, secret)
	mac.Write([]byte(payload))
	return base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
}
