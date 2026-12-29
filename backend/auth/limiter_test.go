package auth

import (
	"testing"
	"time"
)

func TestLimiter(t *testing.T) {
	limiter := NewLimiter(2, 50*time.Millisecond)
	if !limiter.Allow("a") || !limiter.Allow("a") {
		t.Fatal("attempts within the limit were refused")
	}
	if limiter.Allow("a") {
		t.Error("the third attempt was allowed")
	}
	if !limiter.Allow("b") {
		t.Error("another key was refused")
	}

	limiter.Reset("a")
	if !limiter.Allow("a") || !limiter.Allow("a") || limiter.Allow("a") {
		t.Error("Reset does not start the count over")
	}

	time.Sleep(60 * time.Millisecond)
	if !limiter.Allow("a") {
		t.Error("the limit did not end with its window")
	}
}
