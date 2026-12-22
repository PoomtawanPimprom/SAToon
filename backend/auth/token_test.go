package auth

import (
	"strings"
	"testing"
	"time"
)

func useSecret(t *testing.T, value string) {
	t.Helper()
	t.Setenv(SecretEnv, value)
	if err := LoadSecret(); err != nil {
		t.Fatal(err)
	}
}

func TestTokenRoundTrip(t *testing.T) {
	useSecret(t, strings.Repeat("a", 32))
	id, err := VerifyToken(IssueToken(7))
	if err != nil || id != 7 {
		t.Fatalf("got member %d, error %v", id, err)
	}
}

func TestInvalidTokens(t *testing.T) {
	useSecret(t, strings.Repeat("b", 32))
	foreign := IssueToken(7)
	useSecret(t, strings.Repeat("a", 32))
	valid := IssueToken(7)

	tokens := map[string]string{
		"empty":          "",
		"no signature":   "7",
		"empty parts":    "..",
		"other member":   "8" + valid[1:],
		"cut signature":  valid[:len(valid)-1],
		"without mac":    valid[:strings.LastIndex(valid, ".")+1],
		"another secret": foreign,
		"expired":        issueToken(7, time.Now().Add(-time.Second)),
	}
	for name, token := range tokens {
		if _, err := VerifyToken(token); err == nil {
			t.Errorf("%s: the token was accepted", name)
		}
	}
}

func TestLoadSecret(t *testing.T) {
	useSecret(t, "")
	first := IssueToken(7)
	useSecret(t, "")
	if _, err := VerifyToken(first); err == nil {
		t.Error("two random secrets must differ")
	}

	t.Setenv(SecretEnv, "short")
	if err := LoadSecret(); err == nil {
		t.Error("a short secret must be refused")
	}
}
