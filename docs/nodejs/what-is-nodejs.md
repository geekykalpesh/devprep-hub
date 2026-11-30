# What is Node.js?

> **Subject:** Node.js | **Difficulty:** Beginner | **Tags:** `nodejs`, `runtime`, `v8`, `libuv`

## 1. Definition

**Node.js** is an open-source, cross-platform JavaScript **runtime environment** that executes JavaScript outside the browser, built on Chrome's **V8** engine and **libuv** for non-blocking I/O.

---

## 2. Why Do We Need It?

Before Node.js, JavaScript was mainly confined to browsers while servers were written in Java, PHP, or Python. Node.js lets developers build fast, scalable network servers, CLIs, and APIs using JavaScript—enabling full-stack JavaScript teams.

---

## 3. How Does It Work?

- **V8 Engine:** Compiles JavaScript directly into native machine code.
- **libuv:** C library providing the Event Loop, asynchronous file/network I/O, and a worker thread pool for heavy operations (like `fs`, `crypto`, DNS).
- **Single-threaded Event Loop:** Handles thousands of concurrent I/O connections efficiently without spawning a new OS thread per request.

---

## 4. Architecture / Diagram

```mermaid
flowchart TB
    App["JavaScript Application"] --> Bindings["Node.js C++ Bindings"]
    Bindings --> V8["V8 JS Engine"]
    Bindings --> Libuv["libuv (Event Loop + Thread Pool)"]
```

---

## 5. Practical Code Example

```javascript
const http = require("node:http");

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ message: "Hello from Node.js!" }));
});

server.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
```

---

## 6. Common Mistakes

- **Running CPU-heavy loops on the main thread:** Blocking synchronous work (e.g., parsing huge files synchronously or heavy image processing) stalls all incoming requests. Offload CPU work to `worker_threads` or separate services.
- **Using `*Sync` methods in request handlers:** Always prefer `fs/promises` over `fs.readFileSync` inside HTTP servers.

---

## 7. Related Concepts

- [Node.js Event Loop](./event-loop.md)
- [CommonJS vs ES Modules](./commonjs-vs-esm.md)

---

## 8. Interview Questions

### Beginner

**Q1: Is Node.js a programming language or a framework?**

**Answer:** Neither. Node.js is a JavaScript runtime environment built on the V8 engine and libuv.

### Intermediate

**Q2: When is Node.js a great fit vs. a poor fit?**

**Answer:** Node.js excels at I/O-intensive applications (REST APIs, real-time chat, streaming, proxies) thanks to non-blocking I/O. It is less suited for CPU-bound tasks (video encoding, heavy ML inference) on the main thread unless offloaded to Worker Threads or native addons.

### Advanced

**Q3: How does Node.js handle operations that are not natively asynchronous in the OS?**

**Answer:** libuv maintains a thread pool (default size 4, configurable via `UV_THREADPOOL_SIZE`) to execute blocking operations such as file system calls, `dns.lookup`, and certain `crypto` / `zlib` functions off the main event loop thread.

---

## 9. Quick Revision

- Node.js = V8 + libuv + Core APIs.
- Ideal for I/O-bound, concurrent applications; avoid blocking the main thread.

---

## 10. References

- [Node.js Official Documentation](https://nodejs.org/en/docs)
