# Middleware in Express

> **Subject:** Express | **Difficulty:** Intermediate | **Tags:** `express`, `middleware`, `next`, `error-handling`

## 1. Definition

**Middleware** functions are functions that have access to the request object (`req`), response object (`res`), and the `next` function in the application's request-response cycle.

---

## 2. Why Do We Need It?

Cross-cutting concerns—such as logging, JSON body parsing, authentication, rate limiting, and centralized error handling—would otherwise be duplicated in every route handler. Middleware lets you compose these steps cleanly.

---

## 3. How Does It Work?

Each middleware runs in the exact order it is registered with `app.use()` or route methods. It must either:
- End the request-response cycle (e.g., `res.json(...)`, `res.status(401).send(...)`), **OR**
- Call `next()` to pass control to the next middleware.

---

## 4. Architecture / Diagram

```mermaid
flowchart LR
    Req["Incoming Request"] --> M1["Logger Middleware"]
    M1 -->|"next()"| M2["Auth Middleware"]
    M2 -->|"next()"| Route["Route Handler"]
    Route -->|"next(err)"| Err["Error Middleware (4 args)"]
```

---

## 5. Practical Code Example

```javascript
// 1. Application-level logger middleware
function requestLogger(req, res, next) {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
}

// 2. Route-level auth guard
function requireAuth(req, res, next) {
  if (!req.headers.authorization) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

// 3. Error-handling middleware (MUST have 4 parameters)
function errorHandler(err, req, res, next) {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || "Server Error" });
}
```

---

## 6. Common Mistakes

- **Forgetting `return` before `res.status(401).json(...)` followed by `next()`:** Calling `next()` after sending headers triggers `ERR_HTTP_HEADERS_SENT`.
- **Omitting the 4th parameter in error middleware:** Express identifies error-handling middleware strictly by its 4-parameter signature `(err, req, res, next)`.

---

## 7. Related Concepts

- [What is Express?](./what-is-express.md)
- [Routing](./routing.md)

---

## 8. Interview Questions

### Beginner

**Q1: What happens if a middleware neither sends a response nor calls `next()`?**

**Answer:** The request hangs indefinitely until the client or server times out.

### Intermediate

**Q2: What are the types of middleware in Express?**

**Answer:** Application-level (`app.use`), Router-level (`router.use`), Error-handling (`(err, req, res, next)`), Built-in (`express.json`, `express.static`), and Third-party (`cors`, `helmet`, `morgan`).

### Advanced

**Q3: Why does middleware registration order matter?**

**Answer:** Express executes middleware sequentially in registration order. For example, `express.json()` must be registered before route handlers that read `req.body`, and error-handling middleware must be registered *last* after all routes.

---

## 9. Quick Revision

- Normal middleware: `(req, res, next)`.
- Error middleware: `(err, req, res, next)` registered at the bottom.

---

## 10. References

- [Express Docs: Writing Middleware](https://expressjs.com/en/guide/writing-middleware.html)
