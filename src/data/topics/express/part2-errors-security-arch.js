import { makeTopicHelpers } from "../backend-helper.js";

const { q, makeTopic } = makeTopicHelpers("express", ["express", "nodejs", "security"]);

export const expressPart2ErrorsSecurityArch = [
  makeTopic(
    4,
    "cors-security-rate-limiting",
    "CORS, Security Headers & Rate Limiting",
    "Intermediate",
    ["cors", "helmet", "rate-limit", "security"],
    [
      q(
        31,
        "What is CORS (Cross-Origin Resource Sharing) and why does the browser block API calls?",
        "Browsers enforce the **Same-Origin Policy**—JavaScript on `https://app.com` cannot read responses from `https://api.app.com` or `http://localhost:4000` (different scheme, domain, or port) unless the server sends explicit `Access-Control-Allow-Origin` headers allowing that origin. Note: `curl` and Postman ignore CORS because CORS is enforced strictly by browsers!"
      ),
      q(
        32,
        "What is a Preflight (`OPTIONS`) request and when does the browser send it?",
        "For non-simple requests (such as `PUT`/`DELETE`, `Content-Type: application/json`, or sending an `Authorization` header), the browser first sends an automatic `OPTIONS` preflight check asking the server if the origin, method, and headers are allowed before sending the real request."
      ),
      q(
        33,
        "Why is `Access-Control-Allow-Origin: *` forbidden when `credentials: true` (cookies) is enabled?",
        "For security, browsers reject wildcard `*` CORS responses whenever `credentials: 'include'` (cookies or HTTP auth) is used! You MUST reflect a specific allowlisted origin (`origin: ['https://app.devprep.com']`, `credentials: true`)."
      ),
      q(
        34,
        "How do you configure the `cors` middleware properly for dev + production allowlists?",
        "Pass a callback `origin(origin, cb)` checking against an allowlist Set from env variables (allowing server-to-server/Postman requests where `!origin` if desired).",
        `import cors from "cors";

const allowed = new Set(["http://localhost:5173", "https://devprep-hub.vercel.app"]);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowed.has(origin)) return callback(null, true);
    callback(new Error("Blocked by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
}));`
      ),
      q(
        35,
        "What does `helmet` protect against in Express?",
        "`helmet()` sets hardened security HTTP headers in one call: `Content-Security-Policy` (limits script sources against XSS), `Strict-Transport-Security` (forces HTTPS), `X-Content-Type-Options: nosniff` (stops MIME sniffing), `X-Frame-Options` (stops clickjacking), and removes `X-Powered-By: Express`."
      ),
      q(
        36,
        "How do you implement Rate Limiting in Express (`express-rate-limit`)?",
        "Apply tight limits on sensitive auth endpoints (`/login`, `/forgot-password` e.g., 10 requests per 15 min) and broader limits on general APIs (e.g., 100/min). Remember to set `app.set('trust proxy', 1)` so `req.ip` tracks the real user rather than blocking your own Nginx/load balancer!"
      ),
      q(
        37,
        "Why should distributed multi-instance APIs store Rate Limit counters in Redis instead of memory?",
        "Default `express-rate-limit` stores counters in Node RAM—if you run 4 server containers behind a load balancer, each user gets 4x the limit AND counters wipe on every deploy! Back `express-rate-limit` with `rate-limit-redis` so all pods share one atomic counter."
      ),
      q(
        38,
        "How do Compression (`compression`) and Payload Limits improve Express speed & safety?",
        "`compression()` gzip/brotli-compresses large JSON responses (`>1 KB`), cutting mobile bandwidth 70%+ (or let Nginx/Cloudflare handle compression at the edge to save Node CPU!). Always cap `express.json({ limit: '100kb' })` so attackers can't crash RAM with 50 MB bodies."
      ),
      q(
        39,
        "How do you prevent HTTP Parameter Pollution (`?sort=asc&sort=desc`) in Express?",
        "Sending `?role=user&role=admin` causes Express to turn `req.query.role` into an array `['user', 'admin']` instead of a string—crashing handlers that call `.toLowerCase()`! Validate `req.query` strictly with Zod or use `hpp` middleware."
      ),
      q(
        40,
        "Practice: Apply strict login rate limiting separately from general API rate limiting.",
        "Task: Create `authLimiter` (5 attempts / 15 min returning standard headers) mounted strictly on `/api/auth/login`.",
        `// Practice Solution:
import rateLimit from "express-rate-limit";

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { ok: false, error: "Too many login attempts. Try again in 15 minutes." },
});

app.post("/api/auth/login", authLimiter, loginController);`
      ),
    ]
  ),
  makeTopic(
    5,
    "clean-architecture-controllers-services",
    "Clean Architecture: Controllers, Services & Repositories",
    "Intermediate",
    ["architecture", "mvc", "services", "controllers", "di"],
    [
      q(
        41,
        "Why separate Express code into Routes -> Controllers -> Services -> Repositories?",
        "Putting SQL/Prisma queries, HTTP status codes, and business rules all inside one route callback creates untestable 'fat controllers'. Clean separation keeps each layer focused and easy to unit test or swap databases later.",
        {
          headers: ["Layer", "Knows About", "Should NOT Touch"],
          rows: [
            ["Routes", "URL paths, HTTP methods, validation/auth middleware", "Database or business calculations"],
            ["Controllers", "req/res, status codes, extracting validated DTOs", "Raw SQL / Prisma queries"],
            ["Services", "Domain rules, transactions, calling other services", "HTTP req or res objects"],
            ["Repositories / DB", "Prisma / SQL / Mongo queries", "HTTP status codes or auth headers"],
          ],
        }
      ),
      q(
        42,
        "What does `app.js` vs `server.js` separation achieve?",
        "Exporting the configured Express `app` from `app.js` WITHOUT calling `app.listen()`, and booting `.listen()` inside `server.js`, lets Supertest (`request(app)`) test every route in milliseconds without opening ports or port collisions!"
      ),
      q(
        43,
        "How should Services report business errors without importing `res`?",
        "Services throw typed domain errors (`throw new AppError('Email already registered', 409, 'CONFLICT')`), and Controllers simply return `res.status(200).json(data)` on success while letting global error middleware map thrown `AppError`s to HTTP responses."
      ),
      q(
        44,
        "How do you pass Dependency Injection cleanly in Express without heavy frameworks?",
        "Pass repository/service dependencies into factory functions (`createOrderController({ orderService })`)—allowing unit tests to pass fast in-memory mock services without needing a live database."
      ),
      q(
        45,
        "How do you handle Request Cancellation when a client disconnects mid-request?",
        "Listen on `req.on('close', () => abortController.abort())` (careful: only abort if `!res.writableFinished`!) and forward `abortController.signal` to downstream `fetch()` or heavy DB queries so aborted client tabs stop burning server resources."
      ),
      q(
        46,
        "How do Background Tasks / Webhooks avoid slowing down Express responses?",
        "Never block an HTTP `POST /signup` response waiting 2 seconds for an SMTP welcome email! Enqueue the email job into Redis/BullMQ (or run non-critical side effects cleanly via a durable queue) and return `201 Created` immediately."
      ),
      q(
        47,
        "How do you manage API Versioning in Express cleanly?",
        "Mount versioned root routers (`app.use('/api/v1', v1Router)`, `app.use('/api/v2', v2Router)`) so breaking changes roll out cleanly alongside v1 while existing mobile apps upgrade."
      ),
      q(
        48,
        "What is `res.locals` vs attaching properties to `req`?",
        "Express reserves `res.locals` for request-scoped variables passed between middleware/views during a single request cycle. In TypeScript REST APIs, attaching strongly typed `req.user` (via Express `Request` module augmentation) is equally clean and ergonomic."
      ),
      q(
        49,
        "How do you standardize Success & Error JSON envelopes across an Express API?",
        "Pick one predictable shape across all endpoints—for example `{ ok: true, data, meta: { page, total } }` on success and `{ ok: false, code, message, details }` on errors—so frontend/mobile clients parse every endpoint uniformly."
      ),
      q(
        50,
        "Practice: Refactor a messy inline Express route into Controller + Service + `AppError`.",
        "Task: Separate HTTP extraction from business checks for `POST /orders`.",
        `// Practice Solution:
// services/orderService.js
export async function createOrder({ userId, items }) {
  if (!items.length) throw new AppError("Cart cannot be empty", 400, "EMPTY_CART");
  return orderRepo.insertWithItems(userId, items);
}

// controllers/orderController.js
export async function postOrder(req, res) {
  const order = await createOrder({ userId: req.user.id, items: req.body.items });
  res.status(201).json({ ok: true, data: order });
}`
      ),
    ]
  ),
  makeTopic(
    6,
    "testing-express-production",
    "Testing Express APIs & Production Patterns",
    "Advanced",
    ["testing", "supertest", "healthcheck", "express-vs-fastify"],
    [
      q(
        51,
        "How do you write integration tests for Express routes using `supertest`?",
        "Because `app.js` exports `app` without binding a port, `supertest(app)` executes real middleware, validation, routing, and error handlers in memory.",
        `import request from "supertest";
import { app } from "../src/app.js";

test("GET /api/health returns 200", async () => {
  const res = await request(app).get("/api/health").expect(200);
  expect(res.body.ok).toBe(true);
});`
      ),
      q(
        52,
        "What is the difference between `/health` (Liveness) and `/ready` (Readiness) probes?",
        "**Liveness (`/health`)** simply checks the Node Event Loop responds (`200 OK`) so Kubernetes knows the process isn't deadlocked. **Readiness (`/ready`)** pings PostgreSQL (`SELECT 1`) and Redis (`PING`) returning `503` if dependencies are down so load balancers temporarily hold traffic without killing healthy pods!"
      ),
      q(
        53,
        "How does Express compare with Fastify, Hono, and NestJS?",
        "Choosing the right Node framework is a frequent backend interview question.",
        {
          headers: ["Framework", "Strengths", "When to Choose"],
          rows: [
            ["Express", "Huge ecosystem, ultra-simple, familiar everywhere", "Standard REST APIs, teams wanting minimal conventions"],
            ["Fastify", "2–3x higher req/s, schema-based JSON serialization, plugin encapsulation", "High-throughput APIs & built-in validation"],
            ["Hono", "Ultra-tiny Web Standards router (Edge, Cloudflare Workers, Bun, Node)", "Edge/serverless or multi-runtime APIs"],
            ["NestJS", "Opinionated TypeScript modules, DI, decorators (Express/Fastify under hood)", "Large enterprise teams wanting Angular-style structure"],
          ],
        }
      ),
      q(
        54,
        "How do you stream Server-Sent Events (SSE) cleanly from Express?",
        "Set `Content-Type: text/event-stream`, `Cache-Control: no-cache`, and `Connection: keep-alive`, flush headers (`res.flushHeaders()`), write `data: {...}\\n\\n` events, and clean up timers on `req.on('close')`!"
      ),
      q(
        55,
        "Why can `compression` middleware break SSE streaming in Express?",
        "Compression buffers small chunks until reaching threshold size before flushing—stalling live SSE events or AI token streams! Call `res.flush()` if needed or skip `compression` middleware for `/events` routes."
      ),
      q(
        56,
        "How do you handle Multipart Streaming vs buffering large uploads?",
        "Buffering 500 MB uploads in Express RAM crashes pods. Stream uploads directly via `busboy` / `multer-s3` or skip the backend entirely using pre-signed S3/R2 URLs where clients upload straight to object storage."
      ),
      q(
        57,
        "How do you sanitize HTML / XSS inputs on backend endpoints?",
        "Escape or sanitize rich user HTML using allowlist libraries (`DOMPurify` / `sanitize-html`), set `HttpOnly` cookies so scripts can't steal tokens, and remember SQL/Prisma/Mongo parameterized queries prevent DB injection separately from XSS."
      ),
      q(
        58,
        "What is ETag caching (`app.enable('etag')`) in Express?",
        "Express automatically computes a hash `ETag` header on GET JSON/static responses (`app.set('etag', 'strong')` or `'weak'`). When a client sends `If-None-Match` matching the current `ETag`, Express replies `304 Not Modified` with an empty body—saving bandwidth cleanly."
      ),
      q(
        59,
        "How do you configure Graceful Shutdown around an Express `app.listen()` server?",
        "`const server = app.listen(PORT)` returns Node's `http.Server`. On `SIGTERM`, call `server.close(...)` so existing requests finish cleanly before closing DB/Redis pools."
      ),
      q(
        60,
        "Practice: Implement a `/ready` Express probe verifying PostgreSQL and Redis connectivity.",
        "Task: Run DB `SELECT 1` and Redis `PING` with `Promise.all`, returning `200` if healthy or `503` if either dependency fails.",
        `// Practice Solution:
app.get("/ready", async (_req, res) => {
  try {
    await Promise.all([prisma.$queryRaw\`SELECT 1\`, redis.ping()]);
    res.status(200).json({ status: "ready" });
  } catch {
    res.status(503).json({ status: "degraded" });
  }
});`
      ),
    ]
  ),
];
