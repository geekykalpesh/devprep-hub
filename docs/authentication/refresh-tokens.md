# Refresh Tokens

> **Subject:** Authentication | **Difficulty:** Intermediate | **Tags:** `refresh-tokens`, `jwt`, `rotation`, `sessions`

## 1. Definition

A **Refresh Token** is a long-lived credential used to obtain a new short-lived **Access Token** without forcing the user to log in again.

---

## 2. Why Do We Need It?

Short-lived access tokens (e.g., 15 minutes) limit the damage if a token is leaked, but logging users out every 15 minutes ruins UX. Refresh tokens solve both: access tokens stay short-lived, while refresh tokens silently renew them in the background—and can be revoked server-side.

---

## 3. How Does It Work?

1. User logs in → Server issues a short-lived **Access Token** and a **Refresh Token** (stored in an `HttpOnly` cookie and hashed in the database).
2. When the Access Token expires (`401`), the client calls `/auth/refresh`.
3. Server verifies the Refresh Token against the database, **rotates** it (invalidates the old refresh token and issues a new pair), and returns a fresh Access Token.
4. **Reuse Detection:** If an already-rotated refresh token is presented again (indicating theft), the server revokes the entire token family and forces re-login.

---

## 4. Architecture / Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Auth Server
    C->>S: API call with expired Access Token
    S-->>C: 401 Unauthorized
    C->>S: POST /auth/refresh (HttpOnly Refresh Token)
    S->>S: Verify & Rotate Refresh Token
    S-->>C: New Access Token + New Refresh Token
```

---

## 5. Common Mistakes

- **Not rotating refresh tokens:** A stolen non-rotating refresh token remains valid until its full expiration.
- **Storing raw refresh tokens in the database:** Hash refresh tokens (like passwords/API keys) before storing them so a DB read leak cannot mint sessions.

---

## 6. Related Concepts

- [JWT Authentication](./jwt-authentication.md)
- [OAuth 2.0](./oauth-2-0.md)

---

## 7. Interview Questions

### Beginner

**Q1: Why do we use both an Access Token and a Refresh Token?**

**Answer:** Access tokens are short-lived for security; refresh tokens are longer-lived and revocable so users stay signed in seamlessly without repeatedly entering credentials.

### Intermediate

**Q2: What is Refresh Token Rotation?**

**Answer:** Every time a refresh token is used to get a new access token, the server invalidates the old refresh token and issues a brand-new refresh token.

### Advanced

**Q3: How does Refresh Token Reuse Detection mitigate token theft?**

**Answer:** If an attacker steals and uses a refresh token, it gets rotated. When the legitimate user (or attacker) later sends the already-used token, the server detects reuse of a invalidated token in that family and immediately revokes all tokens for that session.

---

## 8. Quick Revision

- Access Token = short-lived, stateless; Refresh Token = long-lived, stored hashed in DB, rotated on use.

---

## 9. References

- [Auth0: Refresh Token Rotation](https://auth0.com/docs/secure/tokens/refresh-tokens/refresh-token-rotation)
