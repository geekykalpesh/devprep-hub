import { makeTopicHelpers } from "../backend-helper.js";

const { q, makeTopic } = makeTopicHelpers("rest-api", ["rest-api", "http", "backend"]);

export const restApiPart1MethodsStatusPagination = [
  makeTopic(
    1,
    "rest-architecture-resources",
    "REST Architecture & Resource Modeling",
    "Beginner",
    ["rest", "resources", "uris", "stateless"],
    [
      q(
        1,
        "What is REST and what are its six architectural constraints?",
        "REST (Representational State Transfer) is an architectural style for designing networked APIs over HTTP. Its 6 constraints are: **Client-Server** separation, **Stateless** requests (server holds no session state in memory across requests—every call carries full auth/context), **Cacheable** responses, **Uniform Interface** (consistent resource URLs & HTTP verbs), **Layered System** (proxies/CDNs invisible to clients), and optional **Code on Demand**."
      ),
      q(
        2,
        "What does 'Stateless' mean in a REST API?",
        "Every HTTP request from the client MUST carry all context needed to process it (auth token, parameters, payload)—the server never relies on previous requests stored in local process RAM. Statelessness lets any load-balanced backend server handle any request cleanly."
      ),
      q(
        3,
        "How should you name RESTful Resource Endpoints cleanly (nouns vs verbs)?",
        "Use plural **nouns** for collections (`/users`, `/orders`), never verbs inside URLs (`/getUsers` or `/deleteOrder`). Let HTTP methods express the action (`GET`, `POST`, `PATCH`, `DELETE`). Use lowercase `kebab-case` for multi-word resources (`/order-items`).",
        {
          headers: ["Action", "Bad RPC-Style URL", "Clean RESTful Endpoint"],
          rows: [
            ["List orders", "GET /getAllOrders", "GET /api/v1/orders"],
            ["Create order", "POST /createOrder", "POST /api/v1/orders"],
            ["Get one order", "GET /getOrder?id=42", "GET /api/v1/orders/42"],
            ["Cancel order", "POST /cancelOrder/42", "POST /api/v1/orders/42/cancel (action) or PATCH /orders/42"],
          ],
        }
      ),
      q(
        4,
        "How should you design Nested Resource URLs (and how deep should nesting go)?",
        "Use nesting (`GET /users/42/orders`) when a child belongs strictly to a parent context. Keep URL nesting at **maximum 2 levels deep** (`GET /posts/9/comments`)—for deeper access use top-level IDs (`/comments/77`) so URLs stay clean and flexible."
      ),
      q(
        5,
        "When is a custom Action sub-resource acceptable in REST (e.g., `/orders/:id/refund`)?",
        "For state-machine transitions or non-CRUD actions (`POST /auth/login`, `POST /orders/42/cancel`, `POST /payments/99/refund`), appending a clear action verb after the resource ID is far cleaner than forcing awkward boolean PATCH payloads!"
      ),
      q(
        6,
        "What is HATEOAS (Level 3 of Richardson Maturity Model)?",
        "HATEOAS (Hypermedia as the Engine of Application State) embeds `_links` in JSON responses telling clients valid next actions (`next`, `cancel`, `receipt`). In practice, most mobile/web REST APIs target Richardson Level 2 (proper resource URIs + HTTP verbs + accurate status codes)."
      ),
      q(
        7,
        "How do you design consistent Success and Error JSON response envelopes?",
        "Stick to one predictable JSON format across all endpoints—either `{ data, meta }` on collections or `{ ok: true, data }` / `{ ok: false, error: { code, message, details } }`—and keep field naming consistent (`camelCase` or `snake_case`, never mixed!)."
      ),
      q(
        8,
        "Why shouldn't trailing slashes or file extensions appear in REST URLs?",
        "`/users` and `/users/` should resolve consistently (avoid duplicate cache keys). Use `Accept: application/json` headers rather than `/users.json` extensions."
      ),
      q(
        9,
        "How do you handle Bulk Operations cleanly in REST (`POST /users/bulk` vs batch)?",
        "Expose explicit batch endpoints like `POST /api/v1/orders/bulk` returning `200 OK` (or `207 Multi-Status` when partial items succeed and others fail validation) with per-item success/error summaries."
      ),
      q(
        10,
        "Practice: Design clean REST endpoints for a Blog (Posts, Comments, Likes).",
        "Task: Map list/create posts, update single post, list/create comments on a post, and like/unlike a post.",
        `// Practice Solution:
// GET    /api/v1/posts
// POST   /api/v1/posts
// GET    /api/v1/posts/:postId
// PATCH  /api/v1/posts/:postId
// DELETE /api/v1/posts/:postId
// GET    /api/v1/posts/:postId/comments
// POST   /api/v1/posts/:postId/comments
// PUT    /api/v1/posts/:postId/like   (idempotent like!)
// DELETE /api/v1/posts/:postId/like`
      ),
    ]
  ),
  makeTopic(
    2,
    "http-methods-idempotency-safety",
    "HTTP Methods, Safety & Idempotency",
    "Beginner",
    ["http-methods", "idempotency", "put-vs-patch", "safety"],
    [
      q(
        11,
        "What are the core HTTP Methods and which ones are Safe or Idempotent?",
        "**Safe** means the method does not modify server state (read-only). **Idempotent** means calling the exact same request 1 time or 10 times leaves the server in the **exact same state** (critical for safe network retries!).",
        {
          headers: ["Method", "Purpose", "Safe?", "Idempotent?", "Request Body?"],
          rows: [
            ["GET", "Read resource(s)", "Yes", "Yes", "No"],
            ["HEAD", "Read response headers only (no body)", "Yes", "Yes", "No"],
            ["POST", "Create new resource / trigger action", "No", "No (repeats create duplicates!)", "Yes"],
            ["PUT", "Replace entire resource at URI", "No", "Yes", "Yes"],
            ["PATCH", "Partially update specific fields", "No", "Usually yes (unless relative op)", "Yes"],
            ["DELETE", "Remove resource", "No", "Yes", "Optional"],
            ["OPTIONS", "Check allowed methods / CORS preflight", "Yes", "Yes", "No"],
          ],
        }
      ),
      q(
        12,
        "What is the exact difference between `PUT` and `PATCH`?",
        "`PUT` replaces the **entire** target resource—any omitted optional fields reset to `null`/default (and `PUT` can even create at a client-known URI). `PATCH` sends **only the changed fields** (`{ price: 499 }`), leaving all other fields untouched."
      ),
      q(
        13,
        "Why is `DELETE` considered Idempotent even if the second call returns `404`?",
        "Idempotency is defined by **final server state**, not identical HTTP status codes! After calling `DELETE /orders/5` once or five times, order 5 no longer exists on the server (`200`/`204` on first call, `404` or `204` on repeat)."
      ),
      q(
        14,
        "Why is `POST` NOT Idempotent—and how do you make `POST /payments` safe on retries (Idempotency Keys)?",
        "If a mobile client sends `POST /payments` (`charge ₹500`), times out on weak Wi-Fi, and retries, the user gets charged TWICE! Fix this with an **`Idempotency-Key` header** (a client-generated UUID): the server stores `(idempotencyKey, userId) -> savedResponse` in PostgreSQL/Redis with a unique key and returns the exact cached response if the same key arrives again.",
        `// Client sends unique UUID per checkout attempt:
// POST /api/v1/payments
// Idempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d

// Server checks Redis / DB first:
const cached = await redis.get("idem:" + key);
if (cached) return res.status(200).json(JSON.parse(cached));`
      ),
      q(
        15,
        "What is the difference between `HTTP/1.1`, `HTTP/2`, and `HTTP/3` for REST APIs?",
        "`HTTP/1.1` sends 1 request at a time per TCP connection (Head-of-Line blocking, needing 6 parallel browser sockets). `HTTP/2` adds binary framing, header compression (`HPACK`), and **multiplexing** many concurrent requests over ONE TCP connection. `HTTP/3` replaces TCP with UDP-based **QUIC**, eliminating TCP packet-loss stalls and enabling 0-RTT mobile handshakes."
      ),
      q(
        16,
        "When should a `GET` endpoint NEVER mutate database state (except analytics)?",
        "Search crawlers, link pre-fetchers, and browser caches automatically re-fire `GET` links! Never attach destructive actions (`GET /users/42/delete` or `GET /unsubscribe?token=...` without confirmation) to `GET`."
      ),
      q(
        17,
        "How does `HEAD` help clients before downloading large files?",
        "`HEAD /files/video.mp4` returns identical headers as `GET` (`Content-Length`, `ETag`, `Last-Modified`) with zero body bytes—letting clients check file size or cache freshness cheaply."
      ),
      q(
        18,
        "What is Optimistic Concurrency Control on `PUT`/`PATCH` (`If-Match` / ETag)?",
        "If two admins edit the same product simultaneously, the second `PATCH` silently overwrites the first admin's edits (Lost Update). Send the current `ETag` (or `version`) in `If-Match: \"v4\"`; if another update bumped the version to `v5`, the server rejects with `412 Precondition Failed` (or `409 Conflict`)."
      ),
      q(
        19,
        "When should you use `POST /search` instead of `GET /items?...`?",
        "URLs have practical length limits (~2,000–8,000 chars depending on proxies) and sensitive query params appear in server access logs! For massive filter payloads (50+ IDs, complex nested JSON filters, or PII queries), `POST /items/search` with a JSON body is cleaner and safer."
      ),
      q(
        20,
        "Practice: Implement an Express Idempotency middleware using Redis `SET ... NX EX`.",
        "Task: Guard `POST /orders` using `req.headers['idempotency-key']` so concurrent duplicate clicks are blocked cleanly (`409` while in-flight, cached JSON once complete).",
        `// Practice Solution:
export async function idempotencyGuard(req, res, next) {
  const key = req.headers["idempotency-key"];
  if (!key) return next();

  const cacheKey = "idem:" + req.user.id + ":" + key;
  const existing = await redis.get(cacheKey);
  if (existing) {
    if (existing === "PROCESSING") {
      return res.status(409).json({ error: "Duplicate request already in progress" });
    }
    return res.status(200).json(JSON.parse(existing));
  }

  await redis.set(cacheKey, "PROCESSING", { NX: true, EX: 60 });
  const origJson = res.json.bind(res);
  res.json = (body) => {
    redis.set(cacheKey, JSON.stringify(body), { EX: 86400 });
    return origJson(body);
  };
  next();
}`
      ),
    ]
  ),
  makeTopic(
    3,
    "http-status-codes-errors",
    "HTTP Status Codes & Problem Details",
    "Beginner",
    ["status-codes", "rfc9457", "errors", "http"],
    [
      q(
        21,
        "What do the 5 HTTP Status Code classes (`1xx`–`5xx`) mean?",
        "`1xx` Informational (`101 Switching Protocols`), `2xx` Success (`200`, `201`, `204`), `3xx` Redirection (`301`, `304`), `4xx` Client Error (caller made a mistake—do NOT retry unchanged!), and `5xx` Server Error (backend crashed/timed out—safe to retry with backoff)."
      ),
      q(
        22,
        "Which `2xx` Success codes should every REST API use cleanly?",
        "Use `200 OK` for standard reads/updates returning JSON, `201 Created` (optionally with `Location` header) when `POST` creates a new resource, `202 Accepted` when a slow job is queued asynchronously (like report export), and `204 No Content` (with empty body) for `DELETE` or updates returning nothing."
      ),
      q(
        23,
        "What is the exact difference between `401 Unauthorized` and `403 Forbidden`?",
        "`401 Unauthorized` actually means **Unauthenticated** ('Who are you? Missing, expired, or invalid token/login'). `403 Forbidden` means **Authenticated, NOT Authorized** ('I know who you are, and your role does not have permission for this action').",
        {
          headers: ["Status Code", "Meaning", "Client Action"],
          rows: [
            ["400 Bad Request", "Malformed JSON or validation error", "Fix request payload fields"],
            ["401 Unauthorized", "Missing/invalid auth credentials", "Refresh token or prompt login"],
            ["403 Forbidden", "Valid login, insufficient role/permissions", "Show 'Access Denied' (refreshing login won't help)"],
            ["404 Not Found", "Resource ID or route doesn't exist", "Verify URL or ID"],
            ["409 Conflict", "Duplicate email / stock/version conflict", "Prompt user or resolve state conflict"],
            ["422 Unprocessable Content", "Valid JSON syntax, failed semantic rule", "Display field/business rule message"],
            ["429 Too Many Requests", "Rate limit exceeded (include Retry-After)", "Back off and retry after delay"],
          ],
        }
      ),
      q(
        24,
        "What is `400 Bad Request` vs `422 Unprocessable Content`?",
        "`400` handles syntactically broken requests (invalid JSON, missing required header, wrong query types). `422` handles well-formed JSON that fails domain/semantic checks (e.g., `startDate > endDate` or invalid email format)—many APIs standardize on `400` or `422` consistently."
      ),
      q(
        25,
        "What are `500`, `502`, `503`, and `504` Server Errors?",
        "`500 Internal Server Error` = unhandled crash or DB error in your API. `502 Bad Gateway` = proxy/Nginx got a broken response (or closed keep-alive socket) from upstream Node. `503 Service Unavailable` = server overloaded or maintenance mode (`Retry-After`). `504 Gateway Timeout` = upstream backend took too long to reply."
      ),
      q(
        26,
        "What is `301` vs `302` vs `304 Not Modified`?",
        "`301 Moved Permanently` updates bookmarks/SEO links permanently (note: `308` strictly preserves POST method). `302 Found` (`307` preserves method) is a temporary redirect. `304 Not Modified` tells the client its cached copy matching `ETag` is still valid—empty body, super fast!"
      ),
      q(
        27,
        "What is RFC 9457 (Problem Details for HTTP APIs)?",
        "RFC 9457 (updating RFC 7807) defines a standard machine-readable error JSON schema using `Content-Type: application/problem+json` with fields `type`, `title`, `status`, `detail`, and `instance`, plus custom extensions like `errors`.",
        `{
  "type": "https://api.devprep.dev/errors/insufficient-balance",
  "title": "Insufficient Wallet Balance",
  "status": 422,
  "detail": "Account balance (₹200) is less than order total (₹500).",
  "instance": "/api/v1/orders/ord_88"
}`
      ),
      q(
        28,
        "Should an empty list (`GET /orders?status=refunded` with 0 matches) return `200` or `404`?",
        "Always return **`200 OK`** with `data: []` for an empty collection search! Reserve `404 Not Found` strictly for missing single resources (`GET /orders/nonexistent-id`) or nonexistent routes."
      ),
      q(
        29,
        "Should you return `403` or `404` when a user requests another tenant's private ID?",
        "To prevent **ID Enumeration** (attackers probing which IDs exist by looking for 403 vs 404), multi-tenant SaaS APIs often return `404 Not Found` (filtering `WHERE id = $1 AND tenant_id = $2`) unless the user legitimately belongs to the org without role permission."
      ),
      q(
        30,
        "Practice: Map common backend failures to the exact right HTTP status code.",
        "Scenario check: invalid email -> `400`/`422`; expired JWT -> `401`; non-admin calling `/admin` -> `403`; duplicate SKU insert -> `409`; exceeded rate limit -> `429` with `Retry-After` header; job queued in BullMQ -> `202 Accepted`."
      ),
    ]
  ),
];
