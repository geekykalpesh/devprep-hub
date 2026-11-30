# What is Express?

> **Subject:** Express | **Difficulty:** Beginner | **Tags:** `express`, `nodejs`, `backend`, `http`

## 1. Definition

**Express.js** is a minimal, unopinionated web framework for Node.js that simplifies building HTTP servers, REST APIs, and web applications.

---

## 2. Why Do We Need It?

Node's built-in `http` module requires manual URL parsing, HTTP method branching, body stream reading, and header management. Express provides clean routing, middleware pipelines, and helper methods (`res.json()`, `res.status()`).

---

## 3. Practical Code Example

```javascript
import express from "express";

const app = express();
app.use(express.json()); // Built-in JSON body parser

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "devprep-api" });
});

app.listen(4000, () => {
  console.log("Express server listening on port 4000");
});
```

---

## 4. Common Mistakes

- **Forgetting `app.use(express.json())`:** Without it, `req.body` is `undefined` for JSON POST/PUT requests.

---

## 5. Related Concepts

- [Routing](./routing.md)
- [Middleware](./middleware.md)

---

## 6. Interview Questions

### Beginner

**Q1: Why use Express instead of Node.js's built-in `http` module?**

**Answer:** Express adds structured routing, composable middleware, request/response helpers (`req.params`, `req.query`, `res.json()`), and error-handling conventions with minimal boilerplate.

### Intermediate

**Q2: What does "unopinionated framework" mean?**

**Answer:** Express does not enforce a rigid folder structure, ORM, or templating engine—developers choose their own architecture and libraries.

### Advanced

**Q3: How does Express handle uncaught synchronous errors vs. asynchronous errors in route handlers?**

**Answer:** In Express 4, synchronous errors thrown inside a route are automatically forwarded to the error-handling middleware, whereas rejected Promises in `async` handlers must be passed to `next(err)` (or caught via a wrapper). Express 5 automatically forwards rejected promises to error middleware.

---

## 7. Quick Revision

- Express = minimal Node.js web framework built around **Routing** and **Middleware**.

---

## 8. References

- [Express Official Documentation](https://expressjs.com/)
