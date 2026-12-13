import { makeTopicHelpers } from "../backend-helper.js";

const { q, makeTopic } = makeTopicHelpers("rest-api", ["rest-api", "http", "caching", "openapi"]);

export const restApiPart2VersioningCachingOpenapi = [
  makeTopic(
    4,
    "pagination-filtering-sorting",
    "Pagination, Filtering, Sorting & Field Selection",
    "Intermediate",
    ["pagination", "filtering", "sorting", "cursor"],
    [
      q(
        31,
        "Why must every collection `GET` endpoint enforce Pagination?",
        "Unbounded `GET /orders` might work with 50 dev rows, then pull 500,000 rows in production and crash Node RAM, saturate DB I/O, and time out clients! Always apply a default `limit` (e.g., `20`) AND a hard `maxLimit` cap (e.g., `100`)."
      ),
      q(
        32,
        "What is Offset Pagination vs Cursor (Keyset) Pagination?",
        "Offset (`?page=3&limit=20` or `?offset=40&limit=20`) uses SQL `OFFSET`—great for jump-to-page admin tables, bad for deep pages or live feeds where newly inserted items shift rows and create duplicates. Cursor (`?cursor=eyJpZCI6OTB9&limit=20`) seeks straight from the last seen indexed ID/timestamp, staying fast at page 100,000!",
        {
          headers: ["Feature", "Offset (?page=3&limit=20)", "Cursor (?after=cursor&limit=20)"],
          rows: [
            ["Performance on Page 10,000", "Slow (DB counts & skips 200k rows)", "Fast O(log N) index seek"],
            ["Live Feed Stability", "Shows duplicate items if rows insert", "No skipped or duplicate items"],
            ["Jump to Arbitrary Page?", "Yes (Page 1, 2, ... 50)", "No (Next / Previous only)"],
            ["Best Fit", "Admin dashboards with total page numbers", "Mobile feeds, timelines, infinite scroll"],
          ],
        }
      ),
      q(
        33,
        "How do you design a clean Cursor Pagination response (`nextCursor`, `hasMore`)?",
        "Fetch `limit + 1` rows from the database! If `rows.length > limit`, drop the extra `(limit + 1)th` row, set `hasMore = true`, and Base64-encode the last returned item's sort keys (`{ createdAt, id }`) into `nextCursor`—avoiding an expensive `SELECT COUNT(*)` query!",
        `// Clean Cursor Pagination response payload
{
  "data": [ /* 20 items */ ],
  "pageInfo": {
    "hasMore": true,
    "nextCursor": "eyJjcmVhdGVkQXQiOiIyMDI2LTEyLTE0VDEwOjAwOjAwWiIsImlkIjoxNDJ9"
  }
}`
      ),
      q(
        34,
        "How should you design Query Filtering and Range params (`?status=paid&minPrice=500`)?",
        "Keep query parameters flat and allowlist-validated (`?status=paid&category=books`, or `?price[gte]=500&price[lte]=2000`). Reject or ignore unknown filter fields cleanly, and verify indexed DB columns exist for allowed filters."
      ),
      q(
        35,
        "How do you design safe Sorting parameters (`?sort=-createdAt,price`)?",
        "Use a `-` prefix (`?sort=-createdAt` -> `ORDER BY created_at DESC`) or `?sortBy=createdAt&order=desc`. ALWAYS map user sort strings through an explicit allowlist (`const ALLOWED_SORTS = { createdAt: 'created_at', price: 'price' }`) so attackers can't pass arbitrary SQL column names!"
      ),
      q(
        36,
        "What is Sparse Fieldsets (`?fields=id,name,email`)?",
        "Sparse Fieldsets let mobile clients request only needed JSON keys (`GET /products?fields=id,title,price`), reducing network payload size and DB I/O—pass allowed field names straight into Prisma `select` or Mongo `projection`."
      ),
      q(
        37,
        "How do you compute `hasNext` without slowing down huge tables with `COUNT(*)`?",
        "On PostgreSQL tables with millions of rows, exact `COUNT(*)` triggers heavy index/table scans. Fetching `limit + 1` rows tells you `hasMore` for free, or expose exact totals only when explicitly requested or cached."
      ),
      q(
        38,
        "How should Search (`?q=keyboard`) be implemented safely and fast?",
        "Trim and cap query string length (e.g., max 100 chars), debounce on the frontend (`300ms`), and query PostgreSQL `ILIKE` + trigram (`pg_trgm`) or full-text `tsvector` indexes (or Meilisearch/Elastic/Atlas Search) instead of unindexed `%term%` scans."
      ),
      q(
        39,
        "What happens when you sort by a non-unique column (like `createdAt`) during Cursor Pagination?",
        "If two orders share the exact same `createdAt` timestamp, paginating by `createdAt < cursorTime` skips tied records! Always add a deterministic tie-breaker like `id` (`ORDER BY created_at DESC, id DESC` and filter `(created_at, id) < (cursorTime, cursorId)`)."
      ),
      q(
        40,
        "Practice: Parse `?sort=-price,createdAt` safely with an allowlist in Express.",
        "Task: Convert comma-separated sort tokens into safe Prisma/SQL order objects, throwing `400 Bad Request` on disallowed fields.",
        `// Practice Solution:
const SORT_ALLOWLIST = new Set(["price", "createdAt", "title"]);

export function parseSort(rawSort = "-createdAt") {
  return String(rawSort).split(",").map((token) => {
    const desc = token.startsWith("-");
    const field = desc ? token.slice(1) : token;
    if (!SORT_ALLOWLIST.has(field)) {
      throw new AppError("Invalid sort field: " + field, 400);
    }
    return { [field]: desc ? "desc" : "asc" };
  });
}`
      ),
    ]
  ),
  makeTopic(
    5,
    "versioning-caching-content-negotiation",
    "API Versioning, HTTP Caching & Headers",
    "Intermediate",
    ["versioning", "caching", "etag", "cache-control", "headers"],
    [
      q(
        41,
        "What are the three strategies for API Versioning (URI, Header, Query Param)?",
        "Versioning lets you introduce breaking schema changes without crashing existing mobile apps.",
        {
          headers: ["Strategy", "Example", "Pros & Cons"],
          rows: [
            ["URI Path Versioning", "GET /api/v1/users", "Most common, super clear in browser/logs/CDNs"],
            ["Custom Header Versioning", "Accept-Version: v2", "Keeps URLs pure, harder to test directly in browser bar"],
            ["Accept Media Type", "Accept: application/vnd.app.v2+json", "Strict REST purity, verbose for client teams"],
            ["Query String", "GET /api/users?v=2", "Easy to test, awkward for CDN cache rules"],
          ],
        }
      ),
      q(
        42,
        "What counts as a Breaking Change vs Non-Breaking Change in a REST API?",
        "**Non-breaking** (safe without bumping `/v2`): adding a new optional response field, adding a new optional query parameter, or adding a brand-new endpoint. **Breaking** (requires `/v2` + deprecation window): renaming/removing a JSON field, changing field type (`number` -> `string`), making an optional request field required, or changing auth/status contracts."
      ),
      q(
        43,
        "How do you sunset an old API version gracefully (`Deprecation` & `Sunset` headers)?",
        "Announce deprecation months ahead using standard headers (`Deprecation: true`, `Sunset: Wed, 01 Jul 2027 00:00:00 GMT`, `Link: <https://docs...>; rel=\"deprecation\"`), monitor `v1` traffic metrics until near zero, then retire it."
      ),
      q(
        44,
        "How does `Cache-Control` work in HTTP responses (`public`, `private`, `no-store`, `max-age`)?",
        "`Cache-Control` instructs browsers AND CDNs (Cloudflare/CloudFront) whether and how long to reuse responses.",
        {
          headers: ["Directive", "Meaning", "Use Case"],
          rows: [
            ["public, max-age=3600, s-maxage=86400", "Shared CDNs & browsers can cache", "Public product catalogs, docs, blogs"],
            ["private, max-age=60", "Only user's browser may cache (NEVER CDN!)", "Authenticated user profile/settings"],
            ["no-cache", "May store, MUST revalidate ETag with server before use", "Always-fresh resources using 304 savings"],
            ["no-store", "Never write to any browser/proxy cache", "Bank balances, OTPs, tokens, medical data"],
          ],
        }
      ),
      q(
        45,
        "How do `ETag` and `If-None-Match` save bandwidth on REST APIs?",
        "Server returns `ETag: \"v1-abc123\"` alongside data. On the next poll, the browser/mobile app sends `If-None-Match: \"v1-abc123\"`. If unchanged, the server skips serializing/sending JSON and replies instantly with `304 Not Modified` (empty body!)."
      ),
      q(
        46,
        "What does `Vary` header do in HTTP Caching (e.g., `Vary: Accept-Encoding, Origin`)?",
        "`Vary` tells CDNs which request headers change the response so cached copies don't cross-contaminate—for instance `Vary: Origin` stops a CDN from serving `Access-Control-Allow-Origin: https://site-a.com` to `https://site-b.com`!"
      ),
      q(
        47,
        "What is Content Negotiation (`Accept` & `Content-Type`)?",
        "`Content-Type` describes the format of the body being **sent** (`application/json`). `Accept` tells the server what format the client **wants back** (`application/json` vs `text/csv`). Return `406 Not Acceptable` or `415 Unsupported Media Type` when unsupported formats are requested/sent."
      ),
      q(
        48,
        "What useful custom/standard Rate Limit response headers should APIs expose?",
        "Send IETF draft standard headers (`RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`) plus `Retry-After: 60` on `429 Too Many Requests` so well-behaved SDK clients pause accurately instead of hammering retries."
      ),
      q(
        49,
        "What is `stale-while-revalidate` in `Cache-Control`?",
        "`Cache-Control: public, max-age=60, stale-while-revalidate=300` serves the cached copy instantaneously (`0ms`) up to 5 minutes past expiry while quietly refreshing the cache in the background for the next visitor!"
      ),
      q(
        50,
        "Practice: Set secure `Cache-Control` headers cleanly for Public vs Auth vs Sensitive endpoints.",
        "Task: Express helper/route examples applying CDN cache on `/catalog`, `no-store` on `/wallet`, and `private` on `/me`.",
        `// Practice Solution:
app.get("/api/v1/catalog", (_req, res) => {
  res.set("Cache-Control", "public, max-age=60, s-maxage=300, stale-while-revalidate=600");
  res.json({ items: [] });
});

app.get("/api/v1/wallet", requireAuth, (_req, res) => {
  res.set("Cache-Control", "no-store");
  res.json({ balance: 1500 });
});`
      ),
    ]
  ),
  makeTopic(
    6,
    "webhooks-openapi-architecture-comparison",
    "Webhooks, OpenAPI/Swagger & REST vs GraphQL/gRPC",
    "Advanced",
    ["webhooks", "openapi", "swagger", "graphql", "grpc"],
    [
      q(
        51,
        "What is a Webhook and how do you secure & process incoming webhooks reliably?",
        "A **Webhook** is a 'reverse API': instead of your backend polling Stripe every 5 seconds, Stripe sends an `HTTP POST` to your URL whenever `payment.succeeded` happens. Best practices: 1) Verify the HMAC cryptographic signature (`X-Signature`) over the **raw** body using `crypto.timingSafeEqual`. 2) Deduplicate using `event.id` (webhooks deliver at-least-once!). 3) Push heavy processing into a background queue and return `200 OK` within 2–3 seconds."
      ),
      q(
        52,
        "How do you verify a Webhook HMAC-SHA256 signature in Node.js safely?",
        "Compute `crypto.createHmac('sha256', secret).update(rawBuffer).digest('hex')` and compare with `crypto.timingSafeEqual()` (never `===`, which leaks byte-by-byte timing hints!).",
        `import crypto from "node:crypto";

export function verifyWebhookSignature(rawBodyBuffer, signatureHex, secret) {
  const expected = crypto.createHmac("sha256", secret).update(rawBodyBuffer).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(String(signatureHex), "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}`
      ),
      q(
        53,
        "What is OpenAPI (Swagger) and why do teams document APIs with it?",
        "**OpenAPI** is a language-agnostic YAML/JSON contract specification describing every REST route, parameter, request schema, auth scheme, and response status. Tools like Swagger UI / Scalar render interactive API docs from it AND auto-generate typed frontend TypeScript SDKs (`openapi-typescript`) cleanly."
      ),
      q(
        54,
        "What is Over-Fetching and Under-Fetching in REST APIs?",
        "**Over-fetching** happens when `/users/1` returns 40 fields (`bio`, `settings`, `addresses`) when a card UI only needed `name` and `avatar`. **Under-fetching** happens when loading a screen forces 3 sequential waterfalls (`/user`, `/user/posts`, `/posts/comments`—N+1 HTTP calls). Mitigate in REST via `?fields=...`, tailored BFF (Backend-for-Frontend) summary endpoints, or GraphQL."
      ),
      q(
        55,
        "How do REST, GraphQL, and gRPC compare?",
        "Every backend system design interview asks when to pick REST vs GraphQL vs gRPC.",
        {
          headers: ["Feature", "REST (HTTP + JSON)", "GraphQL", "gRPC (HTTP/2 + Protobuf)"],
          rows: [
            ["Protocol / Format", "HTTP 1.1/2/3 + JSON", "HTTP POST + JSON query graph", "HTTP/2 + Binary Protobuf"],
            ["Contract", "Optional OpenAPI", "Strict built-in Schema (SDL)", "Strict .proto schema (mandatory)"],
            ["Caching", "Native HTTP/CDN caching effortless", "Harder (POST queries need client cache)", "No browser HTTP cache"],
            ["Streaming", "SSE / chunked", "Subscriptions (WebSockets)", "Native bi-directional HTTP/2 streams"],
            ["Best Fit", "Public APIs, standard CRUD backends", "Complex UI screens with varied data needs", "High-speed internal microservices"],
          ],
        }
      ),
      q(
        56,
        "What is a BFF (Backend-for-Frontend) pattern?",
        "Instead of a React web app and React Native mobile app stitching 6 generic REST endpoints together on slow 4G connections, you build a dedicated **BFF** API layer tailored specifically to that UI screen—aggregating microservice calls server-side into one fast payload."
      ),
      q(
        57,
        "How should Client Retries & Circuit Breakers work when calling external REST APIs?",
        "Only retry safe/idempotent calls (`GET`, `PUT`, `DELETE`, or `POST` with `Idempotency-Key`) on `5xx`/`429`/network errors using **Exponential Backoff + Jitter** (randomized delay so 10,000 clients don't stampede at the exact same second!). Wrap flaky dependencies in a **Circuit Breaker** to fail fast while downstream recovers."
      ),
      q(
        58,
        "What is Long-Running Async Job Pattern (`202 Accepted` + Status Polling)?",
        "Never keep an HTTP request open for 45 seconds generating a PDF export (load balancers drop requests at 30–60s!). Have `POST /exports` enqueue a job and immediately return `202 Accepted` with `{ jobId, statusUrl: '/api/v1/jobs/99' }` + `Location` header; the client polls `/jobs/99` (or listens over SSE/WebSocket) until `status: 'completed'` with a download URL."
      ),
      q(
        59,
        "Why always set explicit Timeouts on outbound `fetch` / Axios API calls?",
        "Default HTTP requests in many Node libraries wait minutes or forever when a third-party server hangs silently—tying up sockets and memory! Always pass `signal: AbortSignal.timeout(5000)` on outbound calls."
      ),
      q(
        60,
        "Practice: Write a resilient outbound `fetchWithRetry` using Exponential Backoff + Jitter + Timeout.",
        "Task: Retry transient `502/503/504` responses up to 3 times with jittered delay and per-attempt `3s` timeout.",
        `// Practice Solution:
export async function fetchWithRetry(url, maxAttempts = 3) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (res.ok || (res.status < 500 && res.status !== 429)) return res;
    } catch (err) {
      if (attempt === maxAttempts) throw err;
    }
    const baseMs = 200 * 2 ** (attempt - 1);
    const jitter = Math.random() * 100;
    await new Promise((r) => setTimeout(r, baseMs + jitter));
  }
  throw new Error("Max retry attempts reached");
}`
      ),
    ]
  ),
];
