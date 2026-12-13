import { makeTopicHelpers } from "../backend-helper.js";

const { q, makeTopic } = makeTopicHelpers("express", ["express", "nodejs", "api"]);

export const expressPart1RoutingMiddleware = [
  makeTopic(
    1,
    "express-architecture-routing",
    "Express Architecture & Modular Routing",
    "Beginner",
    ["routing", "express-router", "params", "query"],
    [
      q(
        1,
        "What is Express.js and why use it over raw `node:http`?",
        "Express is a minimal, unopinionated Node.js web framework built around Routing and Middleware pipelines. Instead of manually parsing URLs, query strings, JSON body streams, and content headers on raw `http.createServer`, Express enriches `req` and `res` cleanly and lets you compose reusable middleware functions."
      ),
      q(
        2,
        "How does Routing work in Express (`app.get`, `app.post`, `app.route`, `express.Router`)?",
        "Express matches routes top-to-bottom by HTTP verb and path pattern (`:id` route params, `?` queries). Use `express.Router()` to isolate resource routes (`routes/users.js`, `routes/orders.js`) into clean mini-apps mounted via `app.use('/api/users', userRouter)`.",
        `import express from "express";
const userRouter = express.Router();

userRouter
  .route("/:id")
  .get(getUserById)
  .patch(updateUser)
  .delete(deleteUser);

// Mount cleanly in app.js
app.use("/api/users", userRouter);`
      ),
      q(
        3,
        "What is the difference between `req.params`, `req.query`, and `req.body`?",
        "Knowing which part of the HTTP request each property reads prevents classic REST bugs.",
        {
          headers: ["Property", "Source in Request", "Example URL / Payload", "Common Use"],
          rows: [
            ["req.params", "URL path segments (:id)", "GET /users/42 -> { id: '42' }", "Identifying a specific resource"],
            ["req.query", "URL query string (?key=val)", "GET /orders?status=paid&page=2", "Filtering, sorting, search, pagination"],
            ["req.body", "Request payload (POST/PUT/PATCH)", "{ \"name\": \"Kartik\" }", "Sending JSON/form data (needs express.json())"],
            ["req.headers", "HTTP request headers", "Authorization: Bearer ...", "Auth tokens, content-type, custom metadata"],
          ],
        }
      ),
      q(
        4,
        "Why does Route Definition Order matter in Express?",
        "Express runs the **first** matching route in registration order. Put specific static routes (`/users/me`) BEFORE parameterized routes (`/users/:id`), otherwise `/users/me` matches `:id = 'me'`!"
      ),
      q(
        5,
        "How does `express.Router({ mergeParams: true })` work for nested routes?",
        "When mounting a child router inside a parent parameterized path (`app.use('/posts/:postId/comments', commentRouter)`), the child router cannot see `req.params.postId` unless you create it with `express.Router({ mergeParams: true })`!"
      ),
      q(
        6,
        "What does `app.use()` vs `app.all()` do?",
        "`app.use('/api', fn)` matches ANY HTTP method AND any sub-path starting with `/api` (`/api/users`, `/api/v1/...`)—ideal for middleware and mounting routers. `app.all('/secret', fn)` matches ALL HTTP methods strictly for that exact path pattern `/secret`."
      ),
      q(
        7,
        "How do Express Response methods (`res.json`, `res.send`, `res.status`, `res.sendStatus`) differ?",
        "`res.status(201).json(obj)` sets HTTP status and serializes JSON (`Content-Type: application/json`) cleanly. `res.sendStatus(204)` sends both status code and default text (`No Content`) and ends the response (`204` has empty body). Never call two response-ending methods without `return` (`ERR_HTTP_HEADERS_SENT`)!"
      ),
      q(
        8,
        "What causes `Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent`?",
        "Calling `res.json()` or `res.send()` twice in the same handler—most commonly forgetting `return` before early responses (`if (!user) res.status(404).json(...); res.json(user);`) or calling `next()` after already sending a response."
      ),
      q(
        9,
        "What changed in Express 5 compared to Express 4?",
        "Express 5 automatically catches rejected Promises returned from `async` route handlers and forwards them to your error middleware (no `try/catch` wrapper needed per route!), drops legacy sub-features, and upgrades path matching security (`path-to-regexp`)."
      ),
      q(
        10,
        "Practice: Create a modular Express Router for `/api/v1/products` with nested reviews.",
        "Task: Mount `productRouter` and use `mergeParams: true` inside `reviewRouter` so `/api/v1/products/:productId/reviews` accesses `req.params.productId`.",
        `// Practice Solution:
const reviewRouter = express.Router({ mergeParams: true });
reviewRouter.get("/", (req, res) => {
  res.json({ productId: req.params.productId, reviews: [] });
});

const productRouter = express.Router();
productRouter.use("/:productId/reviews", reviewRouter);
app.use("/api/v1/products", productRouter);`
      ),
    ]
  ),
  makeTopic(
    2,
    "middleware-pipelines-patterns",
    "Middleware Pipelines & Body Parsing",
    "Beginner",
    ["middleware", "body-parser", "uploads", "multer"],
    [
      q(
        11,
        "What is Middleware in Express and how does the `(req, res, next)` pipeline execute?",
        "Middleware functions sit between the incoming HTTP request and final response. Each middleware receives `(req, res, next)`: it can inspect/mutate `req` or `res`, end the request early (`res.status(401).json(...)`), or call `next()` to pass control to the next function in stack order."
      ),
      q(
        12,
        "What are the five categories of Express Middleware?",
        "1) **Application-level** (`app.use(logger)`). 2) **Router-level** (`router.use(requireAuth)`). 3) **Built-in** (`express.json()`, `express.urlencoded()`, `express.static()`). 4) **Third-party** (`helmet`, `cors`, `morgan`, `express-rate-limit`). 5) **Error-handling** (exact 4 parameters `(err, req, res, next)`)."
      ),
      q(
        13,
        "What do `express.json()`, `express.urlencoded()`, and `express.raw()` do?",
        "`express.json({ limit: '100kb' })` parses `application/json` bodies into `req.body` (set a size `limit` to stop payload-bomb DoS!). `express.urlencoded({ extended: true })` parses HTML form submissions. `express.raw()` keeps raw `Buffer` bytes—essential for verifying Stripe/Razorpay webhook signatures!"
      ),
      q(
        14,
        "Why do Stripe/Webhook routes fail signature checks if placed AFTER `express.json()`?",
        "Webhook HMAC verification checks the exact raw byte payload (`Buffer`) sent over the wire. Parsing JSON into an object and re-stringifying changes whitespace/key ordering! Mount webhook routes with `express.raw({ type: 'application/json' })` BEFORE `app.use(express.json())`."
      ),
      q(
        15,
        "How does `next()` vs `next('route')` vs `next(err)` behave?",
        "`next()` advances to the next middleware/handler on the stack. `next('route')` skips remaining middleware callbacks inside the current route definition and jumps to the next matching route. Passing any argument `next(err)` skips ALL normal middleware/routes immediately and jumps straight to the 4-argument Error Middleware!"
      ),
      q(
        16,
        "How do you pass data from an Authentication Middleware down to Route Controllers cleanly?",
        "Attach validated identity (`req.user = { id, role }`) inside the auth middleware before calling `next()`, or use `res.locals` for request-scoped state—keeping downstream controllers clean and stateless."
      ),
      q(
        17,
        "How does `express.static()` serve frontend assets cleanly (and what headers matter)?",
        "`app.use('/assets', express.static('public', { maxAge: '7d', etag: true }))` serves cached static files cleanly with `ETag` and `Cache-Control` headers. Always run API routes separately and watch out for directory traversal (Express prevents `..` escapes automatically)."
      ),
      q(
        18,
        "How do you handle File Uploads in Express (`multipart/form-data` with `multer`)?",
        "`express.json()` cannot parse `multipart/form-data` binary uploads. Use **`multer`** (configured with `limits: { fileSize }`, strict MIME `fileFilter`, and memory or disk/S3 streaming) or generate pre-signed S3 upload URLs so huge files skip hitting Node altogether!"
      ),
      q(
        19,
        "Why does Middleware Registration Order cause subtle bugs?",
        "If you put a route handler BEFORE `app.use(express.json())` or BEFORE `app.use(cors())`, that route receives `req.body === undefined` and missing CORS headers! Standard order: 1) Security/CORS (`helmet`, `cors`), 2) Webhooks (`express.raw`), 3) Body parsers (`express.json`), 4) Request logger / context, 5) Rate limiters & Routes, 6) 404 Catch-all, 7) Global Error Middleware."
      ),
      q(
        20,
        "Practice: Write a Request Logger middleware tracking `X-Request-Id` and exact latency in ms.",
        "Task: Attach a UUID `requestId` to `req` & response header, listen on `res.on('finish', ...)`, and log method, path, status, and duration.",
        `// Practice Solution:
import crypto from "node:crypto";

export function requestLogger(req, res, next) {
  const start = performance.now();
  const requestId = req.headers["x-request-id"] || crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);

  res.on("finish", () => {
    const ms = Math.round(performance.now() - start);
    console.log(JSON.stringify({ requestId, method: req.method, path: req.originalUrl, status: res.statusCode, ms }));
  });
  next();
}`
      ),
    ]
  ),
  makeTopic(
    3,
    "error-handling-validation",
    "Global Error Handling & Request Validation",
    "Intermediate",
    ["error-handling", "validation", "zod", "async"],
    [
      q(
        21,
        "How does Global Error-Handling Middleware work in Express (`(err, req, res, next)`)?",
        "Express identifies error middleware strictly by having **all 4 parameters** `(err, req, res, next)`. Register it LAST after all routes so every `next(err)` or Express 5 rejected promise lands in one central formatter returning uniform `{ error, code, details }` JSON."
      ),
      q(
        22,
        "Why did Express 4 swallow async errors—and how did `asyncHandler` fix it?",
        "In Express 4, throwing inside an `async (req, res) => {}` handler rejected a Promise without calling `next(err)`, leaving the HTTP request hanging forever until timeout! Wrap Express 4 async controllers with `const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);` (built-in automatically in Express 5!)."
      ),
      q(
        23,
        "How do you design a custom `AppError` class for clean HTTP status mapping?",
        "Create `class AppError extends Error` carrying `statusCode`, `code` (machine-readable like `'INSUFFICIENT_STOCK'`), and `isOperational = true`. In your global error middleware, operational errors return their exact `statusCode` and message, while unexpected 500 crashes hide internal stack traces in production."
      ),
      q(
        24,
        "How do you validate `req.body`, `req.query`, and `req.params` using reusable Zod middleware?",
        "Write a single factory middleware `validate({ body, query, params })` running `schema.safeParse()`. If invalid, return `400 Bad Request` with structured field errors immediately BEFORE controllers or DB calls run!",
        `export function validate(schemas) {
  return (req, res, next) => {
    for (const part of ["params", "query", "body"]) {
      if (!schemas[part]) continue;
      const result = schemas[part].safeParse(req[part]);
      if (!result.success) {
        return res.status(400).json({
          error: "Validation failed",
          details: result.error.flatten().fieldErrors,
        });
      }
      req[part] = result.data; // strips unknown fields safely!
    }
    next();
  };
}`
      ),
      q(
        25,
        "Why should Zod validation strip unknown fields (`strip()` vs raw `req.body`)?",
        "Passing unstripped `req.body` directly into `db.user.update(req.body)` causes **Mass Assignment** vulnerabilities—an attacker sends `{ \"role\": \"admin\", \"isVerified\": true }` and elevates privileges! Assigning `req.body = result.data` strips undeclared keys automatically."
      ),
      q(
        26,
        "How do you handle unknown routes (`404 Not Found`) cleanly in Express?",
        "Add a catch-all middleware right AFTER all valid routes and right BEFORE the error middleware so any unmatched path triggers a clean JSON `404` instead of Express's default HTML `Cannot GET /xyz` page."
      ),
      q(
        27,
        "How should Global Error Middleware handle Prisma / Database constraint errors?",
        "Translate DB driver error codes centrally inside the error handler (`P2002` / Postgres `23505` -> `409 Conflict`, `P2025` -> `404 Not Found`, malformed JSON SyntaxError -> `400 Bad Request`) instead of repeating try/catch blocks in 50 controllers."
      ),
      q(
        28,
        "Why must you NEVER send `err.stack` or raw SQL errors to clients in production?",
        "Raw database errors leak table names, column schemas, library versions, and file paths to attackers. Log the full `err` + `requestId` internally with `pino`, and send a generic `'Internal Server Error'` message on 500s when `NODE_ENV === 'production'`."
      ),
      q(
        29,
        "What is `app.set('trust proxy', 1)` and why does Express need it behind Nginx / Vercel / Render?",
        "Behind a reverse proxy, Express sees the proxy's local IP (`127.0.0.1`) instead of the real client IP, and sees `http` instead of `https`! Enabling `trust proxy` reads `X-Forwarded-For` and `X-Forwarded-Proto` accurately—critical for rate limiting (`req.ip`) and `Secure` cookies."
      ),
      q(
        30,
        "Practice: Implement a complete 404 + Global Error Middleware setup in Express.",
        "Task: Write `AppError`, a 404 catch-all, and the 4-argument `errorHandler` handling `AppError` vs unexpected 500s.",
        `// Practice Solution:
export class AppError extends Error {
  constructor(message, statusCode = 400, code = "BAD_REQUEST") {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
  }
}

export const notFoundHandler = (req, _res, next) => {
  next(new AppError("Route not found: " + req.originalUrl, 404, "NOT_FOUND"));
};

export const errorHandler = (err, req, res, _next) => {
  const status = err.isOperational ? err.statusCode : 500;
  res.status(status).json({
    ok: false,
    code: err.code || "INTERNAL_ERROR",
    message: status === 500 && process.env.NODE_ENV === "production"
      ? "Internal server error"
      : err.message,
  });
};`
      ),
    ]
  ),
];
