# Authentication vs Authorization

> **Subject:** Authentication | **Difficulty:** Beginner | **Tags:** `authentication`, `authorization`, `authn`, `authz`, `security`

## 1. Definition

- **Authentication (AuthN):** Verifying **who** a user is (e.g., logging in with email + password, passkey, or OAuth).
- **Authorization (AuthZ):** Verifying **what** an authenticated user is allowed to do (e.g., an Admin can delete a post, while a Member can only read it).

---

## 2. Why Do We Need Both?

Knowing who a user is does not automatically mean they should access every resource. Authentication establishes identity (`401 Unauthorized` if missing/invalid), while Authorization enforces permissions (`403 Forbidden` if not allowed).

---

## 3. Architecture / Diagram

```mermaid
flowchart LR
    Req["Client Request"] --> AuthN{"Authentication: Valid Identity?"}
    AuthN -->|"No"| R401["401 Unauthorized"]
    AuthN -->|"Yes"| AuthZ{"Authorization: Has Permission?"}
    AuthZ -->|"No"| R403["403 Forbidden"]
    AuthZ -->|"Yes"| Allow["200 OK / Resource"]
```

---

## 4. Practical Code Example

```javascript
// Authentication middleware: verifies identity
function authenticate(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
}

// Authorization middleware: verifies permission
function authorizeRole(requiredRole) {
  return (req, res, next) => {
    if (req.user.role !== requiredRole) {
      return res.status(403).json({ error: "Forbidden: insufficient role" });
    }
    next();
  };
}
```

---

## 5. Common Mistakes

- **Mixing up HTTP 401 and 403:** Return `401` when credentials are missing or invalid; return `403` when the user is authenticated but lacks permission.

---

## 6. Related Concepts

- [Password-based Authentication](./password-based-authentication.md)
- [JWT Authentication](./jwt-authentication.md)
- [Role-Based Access Control](./role-based-access-control.md)

---

## 7. Interview Questions

### Beginner

**Q1: What is the difference between Authentication and Authorization?**

**Answer:** Authentication proves identity ("Who are you?"), whereas Authorization checks permissions ("What are you allowed to do?").

### Intermediate

**Q2: Which HTTP status codes correspond to failed Authentication vs. failed Authorization?**

**Answer:** `401 Unauthorized` indicates missing or invalid authentication credentials. `403 Forbidden` indicates the user is authenticated, but does not have permission to access the resource.

### Advanced

**Q3: Why should authorization checks always happen on the server even if the UI hides restricted buttons?**

**Answer:** Client-side UI checks can be bypassed by calling the API directly via `curl` or DevTools. Server-side authorization is the only trustworthy security boundary.

---

## 8. Quick Revision

- AuthN = Identity (`401`); AuthZ = Permissions (`403`).

---

## 9. References

- [MDN: HTTP 401 vs 403](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/401)
