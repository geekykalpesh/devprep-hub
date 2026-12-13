import { makeTopicHelpers } from "../backend-helper.js";

const { q, makeTopic } = makeTopicHelpers("nodejs", ["nodejs", "backend"]);

export const nodejsPart2StreamsWorkersProd = [
  makeTopic(
    5,
    "buffers-and-streams",
    "Buffers & Streams",
    "Intermediate",
    ["buffers", "streams", "backpressure", "pipeline"],
    [
      q(
        41,
        "What is a `Buffer` in Node.js and why does it exist?",
        "`Buffer` represents a fixed-size chunk of raw binary bytes allocated outside the V8 JS object heap (subclass of `Uint8Array`). JavaScript strings only handle UTF-16 text cleanly; `Buffer` handles binary files, TCP network packets, images, cryptography, and streams directly."
      ),
      q(
        42,
        "How do `Buffer.from()`, `Buffer.alloc()`, and `Buffer.allocUnsafe()` differ?",
        "`Buffer.from('hi', 'utf8')` wraps strings/arrays; `Buffer.alloc(1024)` allocates zero-filled safe memory; `Buffer.allocUnsafe(1024)` allocates faster uninitialized RAM (can contain leftover process data until overwritten—never expose raw `allocUnsafe` without filling!)."
      ),
      q(
        43,
        "What are Streams in Node.js and why do they beat `fs.readFile` for large files?",
        "`fs.readFile('video.mp4')` loads the ENTIRE 2 GB file into RAM before sending a single byte—crashing your Node server with Out-Of-Memory! **Streams** read and send data piece by piece (e.g., 64 KB chunks), keeping memory usage constant (`~few MB`) regardless of file size."
      ),
      q(
        44,
        "What are the four types of Streams in Node.js?",
        "Node provides four stream classes in `node:stream`, all built atop `EventEmitter`.",
        {
          headers: ["Stream Type", "Direction / Role", "Common Examples"],
          rows: [
            ["Readable", "Produces chunks to read", "fs.createReadStream, incoming HTTP req, process.stdin"],
            ["Writable", "Consumes chunks to write", "fs.createWriteStream, outgoing HTTP res, process.stdout"],
            ["Duplex", "Both Readable & Writable independently", "net.Socket (TCP), WebSocket"],
            ["Transform", "Modifies chunks passing through", "zlib.createGzip(), crypto cipher streams"],
          ],
        }
      ),
      q(
        45,
        "What is Backpressure in Streams and how does `.pipe()` / `pipeline()` handle it?",
        "**Backpressure** happens when a fast Readable stream reads disk chunks faster than a slow Writable stream (like a slow 3G client socket) can upload them—causing unread chunks to pile up in RAM! Using `.pipe()` or `pipeline()` automatically pauses reading (`stream.pause()`) whenever `writable.write()` returns `false` and resumes on `'drain'`."
      ),
      q(
        46,
        "Why should you ALWAYS use `stream/promises` `pipeline()` instead of `.pipe()`?",
        "`.pipe()` does NOT forward errors or automatically destroy streams when a middle stream fails—causing silent file descriptor & memory leaks! `await pipeline(src, gzip, dest)` catches errors from every stage in one `try/catch` and guarantees full cleanup.",
        `import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

await pipeline(
  createReadStream("access.log"),
  createGzip(),
  createWriteStream("access.log.gz")
);`
      ),
      q(
        47,
        "How do you iterate over a Readable Stream cleanly using `for await...of`?",
        "Readable streams implement `Symbol.asyncIterator`, so you can process line/chunk streams cleanly using `for await (const chunk of stream)` with built-in backpressure."
      ),
      q(
        48,
        "What is `highWaterMark` in a Node.js Stream?",
        "`highWaterMark` sets the internal buffer threshold (default **64 KB** for file streams, **16 KB** for standard object/other streams) before `readable` stops pulling ahead or `writable.write()` returns `false` signaling backpressure."
      ),
      q(
        49,
        "How do Web Streams (`ReadableStream`) work in modern Node.js?",
        "Node 18+ natively supports WHATWG Web Streams (`ReadableStream`, `WritableStream`, `TransformStream` from `node:stream/web`) used by global `fetch(url).body`, allowing portable streaming across Node, Deno, and Edge workers (`Readable.fromWeb(res.body)` bridges them)."
      ),
      q(
        50,
        "Practice: Stream a CSV/log download directly in an HTTP response without loading it into RAM.",
        "Task: Stream `report.csv` cleanly to `res` with `pipeline()`, setting proper download headers.",
        `// Practice Solution:
import { createReadStream } from "node:fs";
import { pipeline } from "node:stream/promises";

app.get("/download", async (req, res, next) => {
  try {
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=report.csv");
    await pipeline(createReadStream("./report.csv"), res);
  } catch (err) {
    next(err);
  }
});`
      ),
    ]
  ),
  makeTopic(
    6,
    "events-child-processes-workers",
    "EventEmitter, Child Processes & Worker Threads",
    "Intermediate",
    ["eventemitter", "child-process", "worker-threads", "cluster"],
    [
      q(
        51,
        "How does `EventEmitter` work (`on`, `once`, `emit`, `off`)?",
        "`EventEmitter` implements the Observer (Pub/Sub) pattern inside Node (`http.Server`, Streams, `process` all inherit from it!). Register listeners with `.on()` or `.once()` (auto-removes after first fire), fire synchronously with `.emit('event', data)`, and clean up with `.off()`."
      ),
      q(
        52,
        "Why does an unhandled `'error'` event crash Node.js—and how do you avoid memory leaks on `EventEmitter`?",
        "If an `EventEmitter` emits `'error'` and ZERO `'error'` listeners are attached, Node throws an uncaught exception and exits the process! Also beware attaching listeners inside request handlers without calling `.off()`—by default Node warns after **10 listeners** (`MaxListenersExceededWarning`) to flag leaks."
      ),
      q(
        53,
        "What is the difference between `spawn`, `exec`, `execFile`, and `fork` in `node:child_process`?",
        "Child processes run separate OS programs or Node scripts outside the main V8 instance.",
        {
          headers: ["Method", "Spawns Shell?", "Output Mode", "Best For"],
          rows: [
            ["spawn(cmd, args)", "No (default, safer!)", "Streams stdout/stderr", "Long-running commands & large output (ffmpeg, git)"],
            ["exec(commandStr)", "Yes (/bin/sh)", "Buffered string (maxBuffer)", "Short shell scripts (avoid unsanitized user input!)"],
            ["execFile(bin, args)", "No", "Buffered string", "Running a binary directly with safe argument array"],
            ["fork(modulePath)", "No (new Node process)", "Built-in IPC message channel", "Running separate Node scripts with process.send()"],
          ],
        }
      ),
      q(
        54,
        "What is the difference between `child_process` vs `worker_threads` vs `cluster`?",
        "`child_process` starts a completely separate OS process (~30 MB+ RAM, OS-level isolation). **`worker_threads`** runs parallel JS threads inside the **same Node process**, sharing memory via `SharedArrayBuffer` and fast `MessageChannel`—best for **CPU-heavy JS work** (crypto, image parsing, heavy loops). **`cluster`** forks multiple Node HTTP server processes sharing ONE port across all CPU cores.",
        {
          headers: ["Tool", "Isolation", "Shares Memory / Port?", "Best Used For"],
          rows: [
            ["worker_threads", "Separate V8 isolate inside 1 process", "Yes (SharedArrayBuffer)", "Heavy CPU-bound JS computations"],
            ["cluster", "Multiple OS processes", "Shares listening TCP port", "Scaling HTTP servers across multi-core CPUs"],
            ["child_process", "Separate OS process", "No (communicates via stdio / IPC)", "Running external CLI binaries (ffmpeg, python)"],
          ],
        }
      ),
      q(
        55,
        "How do Worker Threads communicate with the Main Thread?",
        "Pass initial data via `workerData` and communicate asynchronously using `parentPort.postMessage(...)` and `worker.on('message', ...)`.",
        `import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

if (isMainThread) {
  const worker = new Worker(new URL(import.meta.url), { workerData: 40 });
  worker.on("message", (sum) => console.log("Result:", sum));
} else {
  let total = 0;
  for (let i = 0; i < workerData; i++) total += i;
  parentPort.postMessage(total);
}`
      ),
      q(
        56,
        "How does `node:cluster` scale an API across multi-core servers (and when use PM2/Kubernetes instead)?",
        "One Node process uses only 1 CPU core. `cluster` forks `os.cpus().length` worker processes sharing port `3000`. In modern Docker/Kubernetes deployments, run **1 Node process per container** and let Kubernetes/ECS scale replicas rather than clustering inside each container; on bare VMs, **PM2** (`pm2 start -i max`) handles clustering and zero-downtime reloads cleanly."
      ),
      q(
        57,
        "Why is `exec()` dangerous with user-supplied strings (Command Injection)?",
        "Passing `req.query.name` directly into `exec('convert ' + req.query.name)` lets an attacker pass `foo.png; rm -rf /` because `exec` spawns a shell! Always use `execFile(cmd, [arg1, arg2])` or `spawn(cmd, args)` (without `{ shell: true }`) and validate inputs strictly."
      ),
      q(
        58,
        "What is `async_hooks` / `AsyncLocalStorage` and why is it huge for Backend logging?",
        "`AsyncLocalStorage` (from `node:async_hooks`) stores per-request context (like `requestId` or `userId`) cleanly across nested `await`, timers, and DB queries WITHOUT passing `req` into every helper function!"
      ),
      q(
        59,
        "How do you pool Worker Threads instead of spawning a new Worker per request?",
        "Creating a `new Worker()` boots a fresh V8 isolate (~10–50ms + RAM). Maintain a fixed pool of warm workers (or use libraries like `piscina`) sized to `os.availableParallelism()` so queued CPU jobs reuse workers cleanly."
      ),
      q(
        60,
        "Practice: Wrap `AsyncLocalStorage` to trace a `requestId` through deep service calls.",
        "Task: Create `requestContext` using `AsyncLocalStorage` so any deep logger reads `getRequestId()` without extra parameters.",
        `// Practice Solution:
import { AsyncLocalStorage } from "node:async_hooks";

const als = new AsyncLocalStorage();
export const getRequestId = () => als.getStore()?.requestId ?? "none";

export function withRequestId(requestId, fn) {
  return als.run({ requestId }, fn);
}`
      ),
    ]
  ),
  makeTopic(
    7,
    "error-handling-shutdown-security",
    "Error Handling, Graceful Shutdown & Security",
    "Intermediate",
    ["errors", "graceful-shutdown", "security", "logging"],
    [
      q(
        61,
        "What is the difference between Operational Errors and Programmer Bugs?",
        "**Operational errors** are expected runtime failures (invalid input, DB timeout, network down, 404 record missing)—handle them gracefully and return structured 4xx/5xx responses. **Programmer bugs** (`TypeError: Cannot read properties of undefined`, syntax typos) mean memory/state may be corrupt—log, alert, and restart cleanly."
      ),
      q(
        62,
        "How should you handle `uncaughtException` and `unhandledRejection` in Node.js?",
        "Attach `process.on('unhandledRejection', ...)` and `process.on('uncaughtException', ...)` to log the fatal crash with context, trigger graceful server/DB shutdown with a short timeout, and exit (`process.exit(1)`) so PM2/Docker restarts a clean process—never swallow `uncaughtException` and keep serving indefinitely!"
      ),
      q(
        63,
        "What is Graceful Shutdown (`SIGTERM` / `SIGINT`) and why does Kubernetes/Docker need it?",
        "When deploying new code or scaling down containers, the orchestrator sends `SIGTERM`. If Node exits immediately, active API requests drop mid-write and DB transactions abort! On `SIGTERM`: stop accepting new connections (`server.close()`), wait for in-flight requests to finish, close DB/Redis pools (`prisma.$disconnect()`), and then exit `0`."
      ),
      q(
        64,
        "How do you implement Graceful Shutdown cleanly with a forced safety timeout?",
        "Call `server.close(async () => ...)` and wrap cleanup with a `setTimeout(..., 10000).unref()` safety timer so stuck keep-alive sockets don't hang shutdown forever.",
        `function shutdown(signal) {
  console.log("Received " + signal + ", shutting down...");
  const forceTimer = setTimeout(() => process.exit(1), 10000);
  forceTimer.unref();

  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));`
      ),
      q(
        65,
        "Why use Structured JSON Logging (`pino` / `winston`) instead of `console.log()` in production?",
        "`console.log()` outputs unstructured plain text and can block synchronously in some environments. Structured loggers like **`pino`** emit fast JSON lines (`{ level, time, requestId, userId, msg }`) that log platforms (Datadog, CloudWatch, Grafana Loki) can filter, index, and alert on automatically."
      ),
      q(
        66,
        "How do Keep-Alive Timeouts cause 502 Bad Gateway behind AWS ALB / Nginx?",
        "Node's default `server.keepAliveTimeout` is **5 seconds**, whereas load balancers like AWS ALB default to **60 seconds**. If Node closes an idle socket at 5s right as ALB reuses it, users get intermittent `502 Bad Gateway`! Fix: set `server.keepAliveTimeout = 65000` and `server.headersTimeout = 66000` (higher than the LB!)."
      ),
      q(
        67,
        "What is ReDoS (Regular Expression Denial of Service) in Node.js?",
        "Catastrophic backtracking on nested regex quantifiers like `/(a+)+$/` freezes the single Node Event Loop for minutes on crafted 30-character user strings! Keep regexes simple, avoid nested quantifiers, validate input lengths first, or use linear-time parsers."
      ),
      q(
        68,
        "What is Prototype Pollution (`__proto__` / `constructor.prototype`) in Node backends?",
        "Merging untrusted `req.body` JSON recursively (`target[key] = source[key]`) lets attackers inject `\"__proto__\": { \"isAdmin\": true }`, polluting `Object.prototype` across the whole Node process! Guard recursive merges against `__proto__`/`constructor`/`prototype`, validate schemas with Zod, and use `Object.create(null)` or `Map` for arbitrary dictionaries."
      ),
      q(
        69,
        "How do you secure `process.env` secrets and never leak them in logs/errors?",
        "Validate required env keys at boot (`PORT`, `DATABASE_URL`, `JWT_SECRET`), keep `.env` in `.gitignore`, configure logger redact lists (`redact: ['req.headers.authorization', 'password']`), and never return raw `err.stack` to clients in production."
      ),
      q(
        70,
        "Practice: Write a startup Environment Validator that fails fast on missing variables.",
        "Task: Check required keys before starting HTTP listeners so broken deployments crash immediately at boot instead of failing randomly mid-traffic.",
        `// Practice Solution:
const REQUIRED_ENV = ["DATABASE_URL", "JWT_SECRET"];

for (const key of REQUIRED_ENV) {
  if (!process.env[key]) {
    console.error("Missing required env var:", key);
    process.exit(1);
  }
}`
      ),
    ]
  ),
  makeTopic(
    8,
    "nodejs-performance-profiling-production",
    "Performance, Memory Leaks & Production Checklist",
    "Advanced",
    ["performance", "memory-leaks", "profiling", "diagnostics"],
    [
      q(
        71,
        "What are the most common Memory Leaks in Node.js servers?",
        "1) Unbounded module-level caches (`const cache = {}` or Maps that never evict keys—use LRU caches with max size!). 2) Forgot-to-remove `EventEmitter` listeners. 3) Uncleared `setInterval` timers or closures holding huge request/buffer objects. 4) Unclosed DB cursors or streams."
      ),
      q(
        72,
        "How does V8 Garbage Collection work (Young Generation vs Old Generation)?",
        "V8 splits the heap into **New Space (Young Generation)** for short-lived objects (collected super fast via Scavenger copying) and **Old Space (Old Generation)** for long-lived objects (collected via Mark-Sweep-Compact). Keeping request objects small and short-lived lets V8 collect them cheaply in New Space."
      ),
      q(
        73,
        "How do you debug Memory Leaks and CPU hotspots in Node.js?",
        "Inspect live CPU/memory using `node --inspect server.js` attached to Chrome DevTools (`chrome://inspect`) to capture Heap Snapshots (compare two snapshots over traffic to see growing retainers!), or generate diagnostic reports (`node --report-on-fatalerror`) and flamegraphs with `clinic.js` / `0x`."
      ),
      q(
        74,
        "How do `process.memoryUsage()` metrics (`rss`, `heapTotal`, `heapUsed`, `external`) differ?",
        "`rss` (Resident Set Size) is total process RAM allocated by the OS (V8 + C++ buffers + stack). `heapTotal`/`heapUsed` track V8 JS objects. `external` tracks C++ native allocations like **`Buffer`**—so a spike in `external` means leaking Buffers/streams even if `heapUsed` looks flat!"
      ),
      q(
        75,
        "Why does `NODE_ENV=production` dramatically improve Node/Express performance?",
        "Setting `NODE_ENV=production` disables Express view-template re-parsing on every request, disables verbose stack traces in error handlers, enables compiled route/middleware caching, and avoids dev-only library checks across packages."
      ),
      q(
        76,
        "When should you increase `UV_THREADPOOL_SIZE` (and up to what limit)?",
        "If your server runs heavy concurrent `fs` reads, `dns.lookup()`, or `crypto` calls and latencies spike while CPU sits idle, raising `UV_THREADPOOL_SIZE=16` (default 4) gives `libuv` more worker threads—don't exceed CPU core count excessively or context-switching hurts."
      ),
      q(
        77,
        "Why is `dns.lookup()` slower under concurrency than `dns.resolve4()`, and how does Node handle HTTP pooling?",
        "`dns.lookup()` calls blocking OS `getaddrinfo()` inside the 4-thread `libuv` pool, so high traffic or DNS hiccups can stall file I/O too! Also configure HTTP agents (`keepAlive: true`—default in modern `undici`/`fetch`) so outbound microservices calls reuse TCP/TLS connections instead of re-handshaking every request."
      ),
      q(
        78,
        "How does `Node.js` Compare with `Bun` and `Deno` in production interviews?",
        "Node.js has the largest ecosystem, enterprise battle-testing, and predictable LTS stability. **Deno** offers Web-standard APIs, built-in TypeScript, and fine-grained security permissions. **Bun** (JavaScriptCore + Zig) provides ultra-fast startup, built-in bundler/test runner, and fast package installs while striving for Node compatibility."
      ),
      q(
        79,
        "What belongs in a Node.js Production Readiness Checklist?",
        "Strict env validation at boot, `NODE_ENV=production`, structured JSON logging + `requestId`, `/health` & `/ready` endpoints, graceful `SIGTERM` shutdown, ALB-safe `keepAliveTimeout`, bounded connection pools & LRU caches, rate limiting, and non-root Docker user (`USER node`)."
      ),
      q(
        80,
        "Practice: Add a lightweight `/metrics` / health memory diagnostic endpoint safely.",
        "Task: Return uptime, `process.memoryUsage()` formatted in MB, and Event Loop lag status without exposing sensitive env variables.",
        `// Practice Solution:
app.get("/health", (_req, res) => {
  const mem = process.memoryUsage();
  res.json({
    ok: true,
    uptimeSec: Math.round(process.uptime()),
    memoryMB: {
      rss: Math.round(mem.rss / 1024 / 1024),
      heapUsed: Math.round(mem.heapUsed / 1024 / 1024),
      external: Math.round(mem.external / 1024 / 1024),
    },
  });
});`
      ),
    ]
  ),
];
