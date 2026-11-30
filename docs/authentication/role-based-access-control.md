# Role-Based Access Control (RBAC)

> **Subject:** Authentication | **Difficulty:** Intermediate | **Tags:** `rbac`, `authorization`, `roles`, `permissions`

## 1. Definition

**Role-Based Access Control (RBAC)** is an authorization model that assigns permissions to **roles** (e.g., `admin`, `editor`, `viewer`) rather than individual users, and then assigns users to those roles.

---

## 2. Why Do We Need It?

Managing per-user permissions directly becomes unmanageable as teams grow. With RBAC, when a user's job changes, you simply update their role instead of editing dozens of individual permission flags.

---

## 3. How Does It Work?

- **Users** are assigned one or more **Roles**.
- **Roles** map to specific **Permissions** (e.g., `notes:read`, `notes:write`, `users:delete`).
- Express/API middleware checks whether the authenticated user's role includes the required permission before executing the controller.

---

## 4. Practical Code Example

```javascript
const ROLE_PERMISSIONS = {
  viewer: ["notes:read"],
  contributor: ["notes:read", "notes:write"],
  admin: ["notes:read", "notes:write", "users:manage"],
};

function requirePermission(permission) {
  return (req, res, next) => {
    const userRole = req.user?.role;
    const allowed = ROLE_PERMISSIONS[userRole] || [];

    if (!allowed.includes(permission)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
}

// Usage: app.delete("/api/users/:id", authenticate, requirePermission("users:manage"), deleteUser);
```

---

## 5. Common Mistakes

- **Checking role names everywhere instead of permissions:** Checking `if (role === 'admin' || role === 'moderator')` across 30 routes is brittle. Checking `requirePermission('notes:delete')` scales cleanly.
- **Forgetting object-level ownership checks (IDOR):** Even if a user has `notes:write`, verify they own the specific note they are editing unless they are an admin.

---

## 6. Related Concepts

- [Authentication vs Authorization](./authentication-vs-authorization.md)
- [Middleware in Express](../express/middleware.md)

---

## 7. Interview Questions

### Beginner

**Q1: What are the core building blocks of RBAC?**

**Answer:** Users, Roles, and Permissions (Users → Roles → Permissions).

### Intermediate

**Q2: What is the difference between RBAC and ABAC (Attribute-Based Access Control)?**

**Answer:** RBAC grants access based solely on assigned roles (`admin`, `editor`). ABAC evaluates dynamic attributes of the user, resource, action, and environment (e.g., "allow edit if `resource.ownerId === user.id` and `department === 'Engineering'`").

### Advanced

**Q3: What is IDOR (Insecure Direct Object Reference) and how does it relate to RBAC?**

**Answer:** IDOR occurs when an authenticated user with a valid role accesses another user's record simply by changing an ID in the URL (`/api/notes/123` → `/api/notes/124`). RBAC alone does not prevent IDOR; you must also enforce resource ownership/tenancy checks.

---

## 8. Quick Revision

- RBAC maps Users → Roles → Permissions.
- Always pair RBAC with resource-ownership checks to prevent IDOR.

---

## 9. References

- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
