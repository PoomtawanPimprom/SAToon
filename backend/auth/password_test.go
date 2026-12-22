package auth

import (
	"strings"
	"testing"
)

func TestHashPassword(t *testing.T) {
	hash, err := HashPassword("secret")
	if err != nil {
		t.Fatal(err)
	}
	if !IsHashed(hash) || IsHashed("secret") || IsHashed("") {
		t.Error("IsHashed does not tell a hash from plain text")
	}
	if !CheckPassword(hash, "secret") {
		t.Error("the right password was rejected")
	}
	for _, wrong := range []string{"", "Secret", hash} {
		if CheckPassword(hash, wrong) {
			t.Errorf("%q was accepted", wrong)
		}
	}
	if CheckPassword("", "") || CheckPassword("secret", "secret") {
		t.Error("a missing or plain-text stored password was accepted")
	}
}

func TestPasswordsOver72Bytes(t *testing.T) {
	long := strings.Repeat("ก", 30) // 90 bytes
	if _, err := HashPassword(long); err == nil {
		t.Error("a new password over 72 bytes must be refused, not cut")
	}
	hash, err := HashLegacyPassword(long)
	if err != nil {
		t.Fatal(err)
	}
	if !CheckPassword(hash, long) {
		t.Error("a migrated long password no longer logs in")
	}
}
