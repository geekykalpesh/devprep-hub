# Password-Based Authentication

> **Subject:** Authentication | **Difficulty:** Beginner | **Tags:** `passwords`, `hashing`, `bcrypt`, `argon2`, `salt`

## 1. Definition

**Password-based authentication** verifies a user's identity by comparing a submitted password against a securely **salted and hashed** password stored in the database.

---

## 2. Why Do We Need It?

Storing plain-text passwords or fast unsalted hashes (like MD5/SHA-256) is catastrophic if a database leaks. Slow, salted password-hashing algorithms (**Argon2id**, **bcrypt**) make brute-force and rainbow-table attacks computationally expensive.

---

## 3. How Does It Work?

1. **Registration:** Generate a unique random **salt** per user and hash `password + salt` with Argon2 or bcrypt. Store only the resulting hash string (which embeds the salt and cost factor).
2. **Login:** Fetch the user's stored hash, run the same hash function on the submitted password + stored salt, and compare in **constant time**.

---

## 4. Practical Code Example

```javascript
import bcrypt from "bcrypt";

const SALT_ROUNDS = 12;

// On signup
async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

// On login
async function verifyPassword(plainPassword, storedHash) {
  return bcrypt.compare(plainPassword, storedHash);
}
```

---

## 5. Common Mistakes

- **Using SHA-256 for passwords:** SHA-256 is designed to be *fast*, allowing attackers with GPUs to test billions of passwords per second. Always use **Argon2id** or **bcrypt**.
- **Leaking user existence in login errors:** Return a generic `"Invalid email or password"` instead of `"Email not found"` or `"Wrong password"`.

---

## 6. Related Concepts

- [Authentication vs Authorization](./authentication-vs-authorization.md)
- [JWT Authentication](./jwt-authentication.md)

---

## 7. Interview Questions

### Beginner

**Q1: Why should passwords be hashed instead of encrypted?**

**Answer:** Encryption is two-way (reversible with a key). Hashing is one-way—even if someone steals the database and keys, they cannot directly decrypt the passwords.

### Intermediate

**Q2: What is a salt and why is it needed?**

**Answer:** A salt is a unique random string added to each password before hashing. It ensures two users with the same password produce different hashes and defeats precomputed rainbow tables.

### Advanced

**Q3: Why is Argon2id preferred over bcrypt for new systems?**

**Answer:** Argon2id is memory-hard (configurable memory, iterations, and parallelism), making it resistant to GPU and ASIC cracking hardware, whereas bcrypt has a 72-byte password truncation limit and lower memory hardness.

---

## 8. Quick Revision

- Never store plain-text passwords.
- Use Argon2id or bcrypt with per-user salts and rate-limiting on login endpoints.

---

## 9. References

- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
