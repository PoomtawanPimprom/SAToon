// Package auth hashes passwords and issues the tokens that identify a member.
package auth

import "golang.org/x/crypto/bcrypt"

// maxPasswordBytes is the longest input bcrypt accepts.
const maxPasswordBytes = 72

// unknownMemberHash is compared against when the username does not exist, so
// that the answer takes as long as it does for a wrong password.
var unknownMemberHash, _ = HashPassword("no member has this password")

// HashPassword returns the bcrypt hash to store. It fails when the password is
// longer than 72 bytes.
func HashPassword(password string) (string, error) {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	return string(hash), err
}

// HashLegacyPassword hashes a password that used to be stored as plain text.
// Only its first 72 bytes count, which is also all that CheckPassword looks at,
// so members with a longer password can still log in.
func HashLegacyPassword(password string) (string, error) {
	if len(password) > maxPasswordBytes {
		password = password[:maxPasswordBytes]
	}
	return HashPassword(password)
}

// IsHashed tells whether a stored password is already a bcrypt hash.
func IsHashed(stored string) bool {
	_, err := bcrypt.Cost([]byte(stored))
	return err == nil && len(stored) == 60
}

// CheckPassword compares a password with the stored hash. Pass an empty hash
// when the member does not exist.
func CheckPassword(hash, password string) bool {
	if hash == "" {
		bcrypt.CompareHashAndPassword([]byte(unknownMemberHash), []byte(password))
		return false
	}
	return bcrypt.CompareHashAndPassword([]byte(hash), []byte(password)) == nil
}
