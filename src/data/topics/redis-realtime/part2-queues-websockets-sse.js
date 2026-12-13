import { makeTopicHelpers } from "../backend-helper.js";

const { q, makeTopic } = makeTopicHelpers("redis-realtime", ["queues", "bullmq", "websockets", "sse"]);

export const redisPart2QueuesWebsocketsSse = [
  makeTopic(
    4,
    "background-queues-bullmq-workers",
    "Background Job Queues & BullMQ Workers",
    "Intermediate",
    ["queues", "bullmq", "retries", "dlq"],
    [
      q(
        31,
        "Why use a Background Job Queue (like BullMQ + Redis) instead of `await`ing or `setImmediate`?",
        "Sending emails, generating PDFs, resizing videos, or calling flaky webhooks inside an HTTP route slows response times and fails permanently if Node crashes mid-task! A persistent **Queue** stores jobs safely in Redis, lets the HTTP API reply `202 Accepted` immediately, scales worker processes independently, and retries failed jobs automatically."
      ),
      q(
        32,
        "How do Producer, Queue, and Worker operate in BullMQ?",
        "**Producers** (`express` routes) push lightweight payloads (`await emailQueue.add('welcome', { userId })`). Redis holds `waiting`, `active`, `delayed`, `completed`, and `failed` lists. Separate **Worker** processes pull jobs concurrently, run handlers, and update job state."
      ),
      q(
        33,
        "Why must every Queue Job Handler be **Idempotent**?",
        "Queues guarantee **At-Least-Once Delivery**—if a worker finishes charging/emailing and crashes right before acknowledging Redis, Redis re-delivers the job to another worker! Guard side effects with unique keys (`jobId` deduplication or DB unique constraint on `eventId`) so running the same job twice never sends two emails or double charges."
      ),
      q(
        34,
        "How do Exponential Backoff Retries and Dead Letter Queues (DLQ) work?",
        "Temporary network blips shouldn't discard jobs permanently, nor hammer a struggling API every 10ms! Configure `attempts: 5, backoff: { type: 'exponential', delay: 1000 }` (`1s -> 2s -> 4s -> 8s`). Once all 5 attempts fail, the job moves to the **`failed` (Dead Letter) state** so engineers can inspect, fix, and replay it without blocking active jobs."
      ),
      q(
        35,
        "Why keep Job Payloads tiny (`{ orderId }` instead of full 500 KB objects)?",
        "Keep payloads under a few KB (just IDs!) and fetch fresh database state inside the worker! Huge payloads waste Redis RAM, and fetching fresh DB state avoids acting on stale snapshots (e.g., skipping an email if the user already cancelled the order)."
      ),
      q(
        36,
        "How do Delayed Jobs & Repeatable Cron Jobs work in BullMQ?",
        "Pass `{ delay: 30 * 60 * 1000 }` to remind a user 30 minutes after abandoning checkout, or `{ repeat: { pattern: '0 2 * * *' } }` for nightly reports—remember `jobId` deduplication so scaling to 5 API pods doesn't schedule 5 duplicate crons!"
      ),
      q(
        37,
        "How do Redis Pub/Sub vs Redis Streams vs BullMQ differ?",
        "**Redis Pub/Sub** is fire-and-forget (messages vanish immediately if zero subscribers are connected—great for live WebSocket fan-out, terrible for durable tasks!). **Redis Streams** & **BullMQ** persist messages in Redis until acknowledged (`ACK`) by consumer workers, surviving worker restarts cleanly.",
        {
          headers: ["Tool", "Persists Messages?", "Retries & Delays?", "Best For"],
          rows: [
            ["Redis Pub/Sub", "No (fire-and-forget)", "No", "Real-time notifications / WebSocket scaling"],
            ["Redis Streams", "Yes (append-only log)", "Manual consumer groups", "High-throughput event streaming"],
            ["BullMQ", "Yes (built on Redis)", "Built-in backoff, delays, concurrency", "Node.js background jobs (emails, media, webhooks)"],
          ],
        }
      ),
      q(
        38,
        "What is Graceful Shutdown for Queue Workers?",
        "On `SIGTERM`, call `await worker.close()` so the worker stops pulling NEW jobs from Redis while letting currently running active jobs finish cleanly before the container exits (preventing stalled half-finished tasks!)."
      ),
      q(
        39,
        "What causes 'Stalled Jobs' in BullMQ?",
        "If a Worker freezes the Event Loop with heavy synchronous CPU work for longer than `lockDuration` (default 30s) without renewing its heartbeat lock, BullMQ assumes the worker died and marks the job **stalled** to retry on another worker! Offload CPU-heavy jobs via Worker Threads / Sandboxed Processors."
      ),
      q(
        40,
        "Practice: Create a BullMQ Producer + Worker for Order Confirmation Emails with Retries.",
        "Task: Enqueue an email job with `jobId` deduplication and 3 exponential retries, and define the worker processor.",
        `// Practice Solution:
import { Queue, Worker } from "bullmq";

const connection = { host: "127.0.0.1", port: 6379 };
export const emailQueue = new Queue("emails", { connection });

// Producer (in API route):
await emailQueue.add(
  "order-receipt",
  { orderId: "ord_42" },
  { jobId: "receipt-ord_42", attempts: 3, backoff: { type: "exponential", delay: 2000 } }
);

// Worker (in worker.js):
const worker = new Worker("emails", async (job) => {
  await sendOrderReceiptEmail(job.data.orderId);
}, { connection, concurrency: 5 });`
      ),
    ]
  ),
  makeTopic(
    5,
    "websockets-sse-realtime",
    "Real-Time: Polling, SSE & WebSockets",
    "Intermediate",
    ["websockets", "sse", "polling", "realtime"],
    [
      q(
        41,
        "How do Short Polling, Long Polling, SSE, and WebSockets compare?",
        "Picking the simplest real-time transport avoids unnecessary WebSocket complexity when one-way server updates suffice.",
        {
          headers: ["Protocol", "Direction", "Transport", "Best Use Case"],
          rows: [
            ["Short Polling", "Client asks every N seconds", "Standard HTTP GET", "Low-frequency status checks"],
            ["Long Polling", "Server holds HTTP open until update", "Standard HTTP", "Legacy fallback where SSE/WS blocked"],
            ["SSE (EventSource)", "Server -> Client (One-way)", "Single HTTP stream", "Live notifications, dashboards, AI LLM token streaming"],
            ["WebSockets", "Full-Duplex (Bidirectional)", "TCP ws:// / wss:// upgrade", "Chat apps, multiplayer games, collaborative cursors"],
          ],
        }
      ),
      q(
        42,
        "How does the WebSocket HTTP Upgrade handshake work?",
        "Clients start with a normal HTTP/1.1 `GET` request carrying headers `Upgrade: websocket` and `Connection: Upgrade`. If accepted, the server replies **`101 Switching Protocols`**, upgrading that exact TCP socket into a persistent, lightweight binary/text frame channel."
      ),
      q(
        43,
        "Why pick Server-Sent Events (SSE) over WebSockets for AI streaming or Notification feeds?",
        "SSE runs over plain HTTP (`text/event-stream`) with ZERO custom handshake protocol: browsers include native `EventSource` **automatic reconnection** with `Last-Event-ID` catch-up, it passes through corporate firewalls cleanly, and handles HTTP/2 multiplexing natively—ideal whenever the client doesn't need high-frequency binary upstream frames!"
      ),
      q(
        44,
        "How do you authenticate WebSocket connections securely (`wss://`)?",
        "Browser `new WebSocket(url)` cannot set custom `Authorization` headers! Authenticate cleanly either via **`HttpOnly` session/JWT cookies** sent automatically during the initial HTTP Upgrade handshake (remember to verify the **`Origin` header** to prevent Cross-Site WebSocket Hijacking!), OR pass a short-lived one-time WebSocket ticket obtained over REST (`POST /ws-ticket`). Avoid long-lived JWTs in `?token=` URLs since proxies log URLs!"
      ),
      q(
        45,
        "How do Heartbeats (`ping`/`pong`) detect Half-Open Dead WebSocket connections?",
        "When a mobile user walks into an elevator or loses Wi-Fi, the OS TCP socket often stays silently open on the server (ghost connection!). Periodically send WebSocket `ping` frames (every 30s) and terminate any socket that misses returning a `pong` so stale connections don't leak RAM."
      ),
      q(
        46,
        "What is Socket.IO vs raw `ws` library in Node.js?",
        "Raw **`ws`** is ultra-lightweight, fast, and follows standard browser `WebSocket` protocol cleanly. **Socket.IO** adds higher-level conveniences—automatic reconnection, Rooms (`io.to('room1')`), Namespaces, Acknowledgements, and HTTP long-polling fallback—at the cost of a custom protocol (requires Socket.IO client too)."
      ),
      q(
        47,
        "How do you scale WebSockets horizontally across multiple Node servers (Redis Pub/Sub Adapter)?",
        "User A is connected via WebSocket to Server 1, and User B is on Server 2. Calling `server1.emit()` alone cannot reach User B! Use **Redis Pub/Sub** (e.g., `@socket.io/redis-adapter`): Server 1 publishes room events to Redis, and every server subscribed to that channel pushes frames down to its local sockets!"
      ),
      q(
        48,
        "Do you need Sticky Sessions when load-balancing WebSockets?",
        "Raw `ws://` connections over a single persistent TCP socket don't strictly need sticky sessions once upgraded—UNLESS you use **Socket.IO** with HTTP long-polling fallback before upgrade, where handshake polling packets MUST hit the same backend pod (`cookie` or IP sticky routing on Nginx/ALB)."
      ),
      q(
        49,
        "How do you handle Backpressure on slow WebSocket clients?",
        "Check `ws.bufferedAmount` before pushing rapid real-time updates (like stock ticks). If `ws.bufferedAmount` exceeds a threshold (e.g. 1 MB), skip/drop intermediate frames or disconnect stalled clients so one slow consumer doesn't fill Node server RAM."
      ),
      q(
        50,
        "Practice: Implement an Express SSE endpoint with clean disconnect cleanup.",
        "Task: Stream live heartbeats/events over SSE and clear timers cleanly when `req.on('close')` fires.",
        `// Practice Solution:
app.get("/api/events", requireAuth, (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const sendEvent = (event, data) => {
    res.write("event: " + event + "\\ndata: " + JSON.stringify(data) + "\\n\\n");
  };

  sendEvent("connected", { userId: req.user.id });
  const timer = setInterval(() => sendEvent("ping", { ts: Date.now() }), 15000);

  req.on("close", () => {
    clearInterval(timer);
    res.end();
  });
});`
      ),
    ]
  ),
  makeTopic(
    6,
    "realtime-architecture-scaling-patterns",
    "Real-Time Architecture & Production Scaling",
    "Advanced",
    ["pubsub", "presence", "scaling", "outbox"],
    [
      q(
        51,
        "How do you build an Online Presence ('Green Dot' / Last Seen) system using Redis?",
        "Track active user presence via heartbeats updating `SET presence:u42 online EX 45` (auto-expires cleanly if user closes tab/drops offline without needing an unreliable `disconnect` event!) or Redis Hash/Sorted Set (`ZADD online_users timestamp userId` + pruning old timestamps)."
      ),
      q(
        52,
        "What is the Transactional Outbox Pattern (solving DB + Queue dual-write inconsistencies)?",
        "If your API saves an `Order` in PostgreSQL AND then pushes to BullMQ/Kafka, what if Node crashes BETWEEN the two steps—leaving an order saved with ZERO email/payment job? With **Transactional Outbox**, insert BOTH the `Order` AND an `outbox_events` row inside the **exact same PostgreSQL transaction** (`COMMIT`), then let a relay worker publish outbox events safely to the queue!"
      ),
      q(
        53,
        "How do you prevent 'Reconnection Storms' when a WebSocket server restarts?",
        "If 100,000 clients disconnect simultaneously during a deploy and every client retries `connect()` after exactly `1000ms`, the fresh server gets hammered by 100k TLS handshakes at once! Always implement client-side **Exponential Backoff + Full Jitter** (`random(0, min(cap, base * 2^attempt))`)."
      ),
      q(
        54,
        "How do you avoid 'Fat Redis Channels' when scaling chat/notifications to millions of users?",
        "Publishing every notification to one global channel forces all 20 Node pods to deserialize and ignore 95% of messages. Partition Pub/Sub channels by room/shard (`room:123` or `user:42`), or use Redis Sharded Pub/Sub (`SSUBSCRIBE`/`SPUBLISH` in Redis 7+) so messages route only to nodes caring about that channel."
      ),
      q(
        55,
        "How should Chat Messages guarantee ordering & offline delivery across reconnects?",
        "Persist chat messages in PostgreSQL/Cassandra/MongoDB with sequential server timestamps/IDs FIRST before broadcasting via WebSocket! When a mobile client reconnects after going offline, it fetches missed messages cleanly via `GET /rooms/:id/messages?afterId=lastSeenId`."
      ),
      q(
        56,
        "What happens if Redis Pub/Sub drops a message during a brief network hiccup?",
        "Redis Pub/Sub is ephemeral—any disconnected server or mobile client misses messages emitted during the gap. That's why persistent storage (`Postgres` / `Redis Streams`) acts as the source of truth while WebSockets/Pub/Sub act purely as the **fast real-time notification push layer**."
      ),
      q(
        57,
        "How do you handle Fan-Out on Write vs Fan-Out on Read for Notification Feeds?",
        "When User A posts, **Fan-Out on Write** pushes notifications into each follower's feed list immediately (blazing fast feed reads—used for regular users). For a celebrity with 10M followers, pushing 10M writes stalls queues—use **Fan-Out on Read** (merge celebrity posts dynamically when followers open the app)."
      ),
      q(
        58,
        "How do WebSocket Gateways decouple Stateful Sockets from Stateless REST Services?",
        "Run dedicated **WebSocket Gateway** nodes holding stateful client sockets (subscribed to Redis channels), while keeping core REST/BullMQ services completely stateless. Gateways scale cleanly alongside connection count (`64 KB` per idle socket * 100k sockets) without tying up API compute!"
      ),
      q(
        59,
        "How do you monitor Real-Time & Queue Health in Production?",
        "Track 4 golden metrics: Queue depth (`waiting` count—alerts if backlog grows continuously!), Job failure/DLQ rate, Active WebSocket connection count + `bufferedAmount`, and Redis `used_memory` / hit ratio (`keyspace_hits / (hits + misses)`)."
      ),
      q(
        60,
        "Practice: Implement a Redis Pub/Sub Broadcaster bridging REST/Workers to WebSocket Gateways.",
        "Task: Publish a `notification:new` JSON payload to a per-user channel `notify:user:${userId}` from a worker and forward it cleanly on the WS gateway.",
        `// Practice Solution:
// Worker / Service publishes:
await pubClient.publish("notify:user:" + userId, JSON.stringify({
  type: "ORDER_SHIPPED",
  orderId: "ord_42",
}));

// WS Gateway subscribes cleanly:
await subClient.pSubscribe("notify:user:*", (message, channel) => {
  const targetUserId = channel.split(":")[2];
  const socket = activeUserSockets.get(targetUserId);
  if (socket && socket.readyState === 1) {
    socket.send(message);
  }
});`
      ),
    ]
  ),
];
