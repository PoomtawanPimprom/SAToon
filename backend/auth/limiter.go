package auth

import (
	"sync"
	"time"
)

// Limiter counts attempts per key and refuses more than max of them within a
// window. The counts live in memory, so they start over with the server.
type Limiter struct {
	max    int
	window time.Duration

	mu       sync.Mutex
	attempts map[string]attempts
}

type attempts struct {
	count   int
	resetAt time.Time
}

// maxTrackedKeys is when expired counts are cleaned up.
const maxTrackedKeys = 10000

func NewLimiter(max int, window time.Duration) *Limiter {
	return &Limiter{max: max, window: window, attempts: map[string]attempts{}}
}

// Allow counts an attempt and tells whether it may go ahead.
func (l *Limiter) Allow(key string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()

	now := time.Now()
	if len(l.attempts) >= maxTrackedKeys {
		for k, a := range l.attempts {
			if now.After(a.resetAt) {
				delete(l.attempts, k)
			}
		}
	}

	a := l.attempts[key]
	if now.After(a.resetAt) {
		a = attempts{resetAt: now.Add(l.window)}
	}
	if a.count >= l.max {
		return false
	}
	a.count++
	l.attempts[key] = a
	return true
}

// Reset forgets the attempts of a key.
func (l *Limiter) Reset(key string) {
	l.mu.Lock()
	defer l.mu.Unlock()
	delete(l.attempts, key)
}
