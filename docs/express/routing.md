# Routing in Express

> **Subject:** Express | **Difficulty:** Beginner | **Tags:** `express`, `routing`, `router`, `params`, `query`

## 1. Definition

**Routing** determines how an Express application responds to client requests for a specific URL path and HTTP method (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).

---

## 2. Why Do We Need It?

Clean routing separates endpoints by resource (e.g., `/api/users`, `/api/topics`) using `express.Router()`, keeping large APIs modular and maintainable.

---

## 3. Syntax & Example

```javascript
import express from "express";

const router = express.Router();

// Route parameter: /api/topics/closures
router.get("/:slug", (req, res) => {
  const { slug } = req.params;
  const { difficulty } = req.query; // e.g., ?difficulty=intermediate
  res.json({ slug, difficulty: difficulty || "all" });
});

router.post("/", (req, res) => {
  res.status(201).json({ created: req.body });
});

// Mount in main app:
// app.use("/api/topics", router);
```

---

## 4. Common Mistakes

- **Route order conflicts:** Defining `GET /users/:id` *before* `GET /users/me` causes `"me"` to be treated as `:id`. Always register specific static routes before parameterized routes.

---

## 5. Related Concepts

- [What is Express?](./what-is-express.md)
- [Middleware](./middleware.md)

---

## 6. Interview Questions

### Beginner

**Q1: What is the difference between `req.params` and `req.query`?**

**Answer:** `req.params` captures named path segments (e.g., `:id` in `/users/42`), while `req.query` parses key-value pairs after `?` in the URL (e.g., `?page=2`).

### Intermediate

**Q2: Why should you use `express.Router()` instead of putting all routes on `app`?**

**Answer:** `express.Router()` acts like a mini-application that groups related routes and route-specific middleware into separate files, making codebases modular and easier to test.

### Advanced

**Q3: How do you handle 404 Not Found routes cleanly in Express?**

**Answer:** Place a catch-all middleware *after* all defined routes (`app.use((req, res) => res.status(404).json({ error: 'Not Found' }))`) so any unmatched request falls through to it.

---

## 7. Quick Revision

- Specific routes before dynamic `:param` routes.
- Use `express.Router()` to organize feature modules.

---

## 8. References

- [Express Docs: Routing](https://expressjs.com/en/guide/routing.html)
