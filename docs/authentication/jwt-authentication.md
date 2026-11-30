# JWT Authentication

> **Subject:** Authentication | **Difficulty:** Intermediate | **Tags:** `jwt`, `tokens`, `stateless`, `signing`

## 1. Definition

A **JSON Web Token (JWT)** is a compact, URL-safe, digitally signed token format (`header.payload.signature`) used to securely transmit identity claims between a client and server.

---

## 2. Why Do We Need It?

Traditional server sessions require storing session state in server memory or Redis and looking it up on every request. JWTs allow **stateless authentication**: any microservice with the signing key/public key can verify the token locally without a database lookup.

---

## 3. How Does It Work?

A JWT has three Base64Url-encoded parts separated by dots:
1. **Header:** Signing algorithm (`HS256`, `RS256`) and token type (`JWT`).
2. **Payload:** Claims such as `sub` (user ID), `role`, `iat` (issued at), `exp` (expiration).
3. **Signature:** Cryptographic signature over `header.payload` using a secret or private key.

> **Crucial:** The payload is **encoded, not encrypted**—anyone can decode Base64Url and read it. Never put passwords or secrets inside a JWT payload!

---

## 4. Architecture / Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: POST /login (credentials)
    S-->>C: 200 OK (Signed JWT)
    C->>S: GET /api/profile (Authorization: Bearer <JWT>)
    S->>S: Verify signature & exp
    S-->>C: 200 OK (User Data)
```

---

## 5. Practical Code Example

```javascript
import jwt from "jsonwebtoken";

// Issue a short-lived access token
function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );
}

// Verify incoming token
function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}
```

---

## 6. Common Mistakes

- **Setting long expiration times on access tokens:** Because stateless JWTs cannot easily be revoked before expiry, keep access tokens short-lived (e.g., 5–15 minutes) and pair them with [Refresh Tokens](./refresh-tokens.md).
- **Storing JWTs in `localStorage` for high-security apps:** Any XSS script can read `localStorage`. Prefer `HttpOnly`, `Secure`, `SameSite` cookies when possible.

---

## 7. Related Concepts

- [Refresh Tokens](./refresh-tokens.md)
- [OAuth 2.0](./oauth-2-0.md)

---

## 8. Interview Questions

### Beginner

**Q1: What are the three parts of a JWT?**

**Answer:** Header, Payload, and Signature, separated by dots (`header.payload.signature`).

### Intermediate

**Q2: Is a JWT payload encrypted by default?**

**Answer:** No. The header and payload are only Base64Url-encoded and can be decoded by anyone. The signature guarantees **integrity** (tamper detection), not confidentiality.

### Advanced

**Q3: How do you handle immediate logout or token revocation with JWTs?**

**Answer:** Keep access token lifetimes short (5–15 min) and store revocable refresh tokens in the database/Redis. For immediate access-token revocation, maintain a short-lived deny-list (blocklist) in Redis keyed by the JWT's `jti` claim until its `exp` passes.

---

## 9. Quick Revision

- JWT = `Header.Payload.Signature` (signed, not encrypted).
- Short-lived access tokens + HttpOnly cookies or careful storage.

---

## 10. References

- [RFC 7519: JSON Web Token (JWT)](https://datatracker.ietf.org/doc/html/rfc7519)
