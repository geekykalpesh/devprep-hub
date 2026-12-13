import { makeTopicHelpers } from "../backend-helper.js";

const { q, makeTopic } = makeTopicHelpers("nodejs", ["nodejs", "backend"]);

export const nodejsPart1RuntimeModulesFs = [
  makeTopic(
    1,
    "nodejs-runtime-v8-libuv",
    "Node.js Runtime, V8 & libuv",
    "Beginner",
    ["v8", "libuv", "runtime", "architecture"],
    [
      q(
        1,
        "What is Node.js and what problem was it built to solve?",
        "Node.js is an open-source, cross-platform server runtime built on Chrome's V8 JavaScript engine and the C/C++ `libuv` library. Before Node.js, JavaScript ran only in browsers and traditional servers spawned one heavy OS thread per request; Node.js uses an asynchronous, event-driven non-blocking I/O model so one thread handles tens of thousands of concurrent connections efficiently."
      ),
      q(
        2,
        "What are the roles of V8 and `libuv` inside Node.js?",
        "**V8** compiles JavaScript into fast native machine code and manages JS heap memory and garbage collection. **`libuv`** provides the cross-platform Event Loop, async OS network/DNS I/O (`epoll`/`kqueue`/IOCP), and a background C++ Thread Pool (default 4 threads) for work that OS kernels cannot handle asynchronously (like file system I/O and `crypto`).",
        {
          headers: ["Component", "Language", "Responsibility"],
          rows: [
            ["V8 Engine", "C++", "Parses/JIT-compiles JS, executes Call Stack, manages Heap & GC"],
            ["libuv", "C", "Runs Event Loop phases, async TCP/UDP sockets, Thread Pool (fs, dns.lookup, crypto)"],
            ["Node C++ Bindings", "C++", "Bridges JS APIs (node:fs, node:http) to libuv and OS syscalls"],
            ["llhttp / OpenSSL / zlib", "C / C++", "Fast HTTP parsing, TLS encryption, and compression"],
          ],
        }
      ),
      q(
        3,
        "Is Node.js completely single-threaded?",
        "Your **JavaScript code** runs on a single main thread (one Call Stack), which avoids race conditions on shared JS variables. However, **Node.js as a whole is NOT strictly single-threaded**: `libuv` maintains a background Thread Pool (default 4 threads via `UV_THREADPOOL_SIZE`), plus OS kernel async I/O and explicit `worker_threads`."
      ),
      q(
        4,
        "When is Node.js a great fit vs a poor fit?",
        "Node.js excels at **I/O-bound** workloads (REST/GraphQL APIs, API gateways, real-time chats, streaming proxies) where the server spends most of its time waiting on databases, Redis, or external APIs. It is a poor fit for heavy **CPU-bound** tasks on the main thread (video encoding, image resizing, heavy ML loops), which freeze the Event Loop unless offloaded to `worker_threads` or another service."
      ),
      q(
        5,
        "What runs inside `libuv`'s Thread Pool vs OS Kernel Async I/O?",
        "Network sockets (`http`, `net` TCP servers/clients) use **OS kernel non-blocking syscalls** (`epoll` on Linux, `kqueue` on macOS) directly—so 10,000 open sockets do NOT wait on the 4-thread pool! Meanwhile, `fs.*` file operations, `dns.lookup()`, `crypto.pbkdf2/scrypt`, and `zlib` run inside `libuv`'s `UV_THREADPOOL_SIZE` (default 4, max 1024) thread pool."
      ),
      q(
        6,
        "What is the `process` global object and key properties (`env`, `argv`, `exit`)?",
        "`process` exposes runtime info and OS controls globally: `process.env` reads environment variables, `process.argv` holds CLI arguments, `process.cwd()` gives the working directory, `process.pid` returns the OS process ID, and `process.exit(code)` terminates Node (`0` success, `1` error)."
      ),
      q(
        7,
        "How does `npx` differ from `npm`, and what does `package-lock.json` guarantee?",
        "`npm` installs and manages project packages; `npx` downloads (if absent) and executes CLI binaries directly (like `npx prisma migrate`). `package-lock.json` locks the exact resolved dependency tree and SHA integrity hashes so CI, teammates, and production servers (`npm ci`) install identical versions."
      ),
      q(
        8,
        "What is semantic versioning (`^1.4.2` vs `~1.4.2` vs exact `1.4.2`)?",
        "SemVer uses `MAJOR.MINOR.PATCH`: breaking changes bump MAJOR, backward-compatible features bump MINOR, bug fixes bump PATCH. Caret (`^1.4.2`) allows `>=1.4.2 <2.0.0` (minor + patch updates); tilde (`~1.4.2`) allows `>=1.4.2 <1.5.0` (patch updates only)."
      ),
      q(
        9,
        "What is `globalThis` in Node.js vs `window` in browsers?",
        "Node.js has no browser `window` or `document` DOM objects. Instead, global variables attach to `global` (or standard `globalThis`, which works identically across Node, browsers, Deno, and Cloudflare Workers)."
      ),
      q(
        10,
        "Practice: Write a minimal Node HTTP server using `node:http` with JSON routing.",
        "Task: Create a native HTTP server responding `{ status: 'ok' }` on `GET /health` and 404 on other paths.",
        `// Practice Solution:
import http from "node:http";

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ status: "ok", pid: process.pid }));
  }
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not Found" }));
});

server.listen(3000, () => console.log("Server on :3000"));`
      ),
    ]
  ),
  makeTopic(
    2,
    "event-loop-async-phases",
    "Node.js Event Loop & Asynchronous Execution",
    "Intermediate",
    ["event-loop", "microtasks", "nexttick", "setimmediate"],
    [
      q(
        11,
        "What are the six phases of the Node.js (`libuv`) Event Loop?",
        "Each tick of Node's Event Loop walks through six ordered phases, executing queued callbacks until a phase empties or hits its cap, then advancing.",
        {
          headers: ["Phase", "What Runs Here"],
          rows: [
            ["1. Timers", "Expired setTimeout() and setInterval() callbacks"],
            ["2. Pending Callbacks", "Deferred system/TCP error I/O callbacks from previous loop"],
            ["3. Idle / Prepare", "Internal libuv housekeeping"],
            ["4. Poll", "Fetches new I/O events & executes I/O callbacks (fs, http, db); waits here if idle"],
            ["5. Check", "setImmediate() callbacks execute immediately after Poll completes"],
            ["6. Close Callbacks", "socket.on('close', ...), stream/connection destroy handlers"],
          ],
        }
      ),
      q(
        12,
        "Where do `process.nextTick()` and Promises (Microtasks) run in Node.js?",
        "Neither `process.nextTick` nor Promise `.then` is one of the 6 `libuv` macrotask phases—they live in Node's high-priority microtask queues! Between EVERY single callback/phase transition in Node, **`process.nextTick` drains completely FIRST**, followed by the **Promise Microtask queue**, BEFORE the Event Loop moves on."
      ),
      q(
        13,
        "What is the difference between `process.nextTick()`, `Promise.resolve()`, and `setImmediate()`?",
        "`process.nextTick` fires right after the current JS stack finishes (even BEFORE Promise microtasks—recursive `nextTick` loops can starve I/O!). `Promise.then` runs right after `nextTick`. `setImmediate` schedules a macrotask in the **Check** phase after Poll I/O finishes."
      ),
      q(
        14,
        "When does `setImmediate()` run before `setTimeout(fn, 0)` (and vice versa)?",
        "In the top-level main module, `setTimeout(fn, 0)` vs `setImmediate(fn)` order is **non-deterministic** because Timer expiry depends on system clock millisecond startup (`1ms`). However, inside an **I/O callback** (like `fs.readFile`), `setImmediate()` ALWAYS runs BEFORE `setTimeout(fn, 0)` because Poll immediately moves to Check before looping back to Timers!",
        `import fs from "node:fs";

fs.readFile("package.json", () => {
  setTimeout(() => console.log("2. setTimeout"), 0);
  setImmediate(() => console.log("1. setImmediate"));
  // Always logs: 1. setImmediate -> 2. setTimeout
});`
      ),
      q(
        15,
        "What blocks the Node.js Event Loop (Event Loop Blocking) and why is it catastrophic?",
        "Synchronous CPU work (`while`, huge `JSON.parse` on 50 MB payload, catastrophic regex backtracking, or `fs.readFileSync` / `bcrypt.hashSync` inside routes) freezes the Call Stack. While blocked, Node accepts ZERO new HTTP requests, health checks time out, and every connected user stalls simultaneously."
      ),
      q(
        16,
        "What is `EventLoopUtilization` / Event Loop Lag and how do you measure it?",
        "Event Loop Lag measures how long a `0ms` timer or `monitorEventLoopDelay()` (`perf_hooks`) waits past its expected fire time. Healthy Node APIs stay under ~10–20 ms lag; spikes warn of CPU bottlenecks or sync blocking."
      ),
      q(
        17,
        "Why should you NEVER call `fs.readFileSync` or `crypto.pbkdf2Sync` inside an HTTP handler?",
        "Sync APIs pause the main JS thread until the OS disk read or hashing completes (`10ms–200ms` of dead time per request). Async equivalents (`fs.promises.readFile`, async `crypto` / `argon2`) offload work to `libuv`'s thread pool so the main thread keeps serving incoming requests."
      ),
      q(
        18,
        "How does `AbortController` cancel slow async work or timers in Node.js?",
        "Node.js supports standard `AbortController` / `signal` across `fetch()`, `fs.readFile(path, { signal })`, `setTimeout(ms, val, { signal })` (`node:timers/promises`), and child processes so timed-out requests clean up cleanly."
      ),
      q(
        19,
        "Output Question: Predict the exact console order of `nextTick`, `Promise`, `setTimeout`, and `setImmediate`.",
        "Execution order: 1) Synchronous code, 2) `nextTick` queue, 3) Promise microtask queue, 4) Event Loop macrotasks (Timers / Check).",
        `console.log("1. sync start");
setTimeout(() => console.log("5. timeout"), 0);
Promise.resolve().then(() => console.log("4. promise"));
process.nextTick(() => console.log("3. nextTick"));
console.log("2. sync end");
// Logs: 1 -> 2 -> 3 -> 4 -> 5`
      ),
      q(
        20,
        "Practice: Rewrite a blocking `JSON` endpoint with async promises and timeout cancellation.",
        "Task: Read `config.json` asynchronously with `fs/promises` using an `AbortSignal.timeout(1000)` guard.",
        `// Practice Solution:
import { readFile } from "node:fs/promises";

export async function loadConfig() {
  const raw = await readFile("./config.json", {
    encoding: "utf8",
    signal: AbortSignal.timeout(1000),
  });
  return JSON.parse(raw);
}`
      ),
    ]
  ),
  makeTopic(
    3,
    "modules-commonjs-vs-esm",
    "Modules: CommonJS vs ES Modules",
    "Beginner",
    ["modules", "commonjs", "esm", "package-json"],
    [
      q(
        21,
        "What is the difference between CommonJS (`require`) and ES Modules (`import`)?",
        "CommonJS (`require` / `module.exports`) is Node's historic synchronous module loader; ES Modules (`import` / `export`) is the standard ECMAScript asynchronous module syntax with static analysis and top-level `await`.",
        {
          headers: ["Feature", "CommonJS (CJS)", "ES Modules (ESM)"],
          rows: [
            ["Syntax", "require() / module.exports", "import / export"],
            ["Loading", "Synchronous & dynamic (anywhere in code)", "Static graph parsed before execution (top-level import())"],
            ["Tree-Shaking", "Difficult", "Supported natively by bundlers"],
            ["Top-Level await", "No", "Yes"],
            ["__dirname / __filename", "Built-in globals", "Use import.meta.dirname / import.meta.url"],
          ],
        }
      ),
      q(
        22,
        "How do you enable ES Modules in a Node.js project?",
        "Either set `\"type\": \"module\"` in `package.json` (making all `.js` files ESM, with `.cjs` for CommonJS exceptions) or name individual files `.mjs` (ESM) vs `.cjs` (CommonJS)."
      ),
      q(
        23,
        "How do you replace `__dirname` and `__filename` inside ES Modules?",
        "In Node 20.11+, use `import.meta.dirname` and `import.meta.filename` directly! In older Node ESM versions, derive them via `fileURLToPath(import.meta.url)` and `path.dirname(...)`.",
        `import path from "node:path";
import { fileURLToPath } from "node:url";

// Node 20.11+
console.log(import.meta.dirname);

// Cross-version ESM fallback
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);`
      ),
      q(
        24,
        "What is Module Caching in Node.js and how can it trap developers?",
        "Node executes a module file **once** on first import and caches its exported object in memory (`require.cache` or ESM module map). Subsequent imports share that exact same object instance—great for DB connection singletons, but mutating exported state affects the entire app!"
      ),
      q(
        25,
        "What is the `node:` prefix (`import fs from 'node:fs'`)?",
        "Prefixing built-in Node modules with `node:` clarifies immediately that you're importing Node's built-in core module (not a third-party npm package that might typosquat names like `fs`), and is required for newer modules like `node:test`."
      ),
      q(
        26,
        "How do ESM and CommonJS interoperate in Node.js?",
        "ESM can `import` CommonJS packages seamlessly (often getting `module.exports` as the `default` export). Historically CommonJS couldn't `require()` ESM synchronously without dynamic `await import(...)`, though Node 22.12+ added synchronous `require(esm)` support for non-top-level-await ESM graphs."
      ),
      q(
        27,
        "What are Conditional Exports (`\"exports\"`) in `package.json`?",
        "The `exports` field in `package.json` controls which files external consumers can import (hiding internal paths) and lets library authors ship dual ESM (`import`) and CJS (`require`) entry points cleanly.",
        `{
  "exports": {
    ".": {
      "import": "./dist/esm/index.js",
      "require": "./dist/cjs/index.cjs"
    }
  }
}`
      ),
      q(
        28,
        "What is Dynamic `import()` and when is it useful in Node.js?",
        "`await import('./plugin.js')` loads a module lazily at runtime inside conditional branches or plugin loaders, returning a Promise resolving to the module namespace."
      ),
      q(
        29,
        "How do Circular Dependencies behave in CommonJS vs ESM?",
        "In CommonJS, circular `require()` returns a partially populated `exports` object at that line of execution (risking missing functions if accessed early). In ESM, exported bindings are **live read-only references** hoisted before code runs, which resolves many circular function calls cleanly as long as variables aren't read before initialization (TDZ)."
      ),
      q(
        30,
        "Practice: Write an ESM config loader that resolves a file relative to the current module.",
        "Task: Resolve `./prompts/system.txt` relative to the current ESM file safely regardless of what directory the user ran `node` from (`cwd`).",
        `// Practice Solution:
import path from "node:path";
import { readFile } from "node:fs/promises";

const filePath = path.join(import.meta.dirname, "prompts", "system.txt");
const content = await readFile(filePath, "utf8");`
      ),
    ]
  ),
  makeTopic(
    4,
    "fs-path-env-os",
    "File System, Paths, Environment & Native APIs",
    "Beginner",
    ["fs", "path", "env", "fetch", "node-test"],
    [
      q(
        31,
        "What is the difference between `node:fs` callbacks, `*Sync`, and `node:fs/promises`?",
        "Always prefer `node:fs/promises` (`await readFile(...)`, `await writeFile(...)`) in async servers and scripts: it gives clean `async/await` error handling without callback pyramids or Event Loop blocking. Reserve `*Sync` strictly for one-time startup CLI scripts."
      ),
      q(
        32,
        "Why must you use `path.join()` or `path.resolve()` instead of string concatenation (`dir + '/' + file`)?",
        "`path.join()` normalizes separators cross-platform (`/` on Linux/macOS vs `\\` on Windows) and cleans extra slashes (`..`), whereas `path.resolve()` resolves segments right-to-left into a clean absolute path."
      ),
      q(
        33,
        "How do you prevent Path Traversal security vulnerabilities when reading user-requested files?",
        "If an API serves files from `/uploads` using `req.query.file`, an attacker sending `../../etc/passwd` breaks out of your directory! Resolve the path (`path.resolve(baseDir, path.basename(userInput))`) or verify `resolved.startsWith(baseDir + path.sep)` before calling `readFile`.",
        `import path from "node:path";

function safeResolve(baseDir, userFile) {
  const target = path.resolve(baseDir, userFile);
  if (!target.startsWith(path.resolve(baseDir) + path.sep)) {
    throw new Error("Path traversal blocked");
  }
  return target;
}`
      ),
      q(
        34,
        "How does native `.env` loading work in Node.js 20.6+ (without `dotenv`)?",
        "Modern Node supports `.env` natively via `node --env-file=.env server.js` or `process.loadEnvFile()`—eliminating the need for third-party `dotenv` in simple apps."
      ),
      q(
        35,
        "Does Node.js have built-in `fetch()` and Web Standards APIs?",
        "Yes! Since Node 18 (stable in Node 21+), `fetch()`, `Request`, `Response`, `Headers`, `FormData`, `URL`, `URLSearchParams`, and `crypto.randomUUID()` are built right in globally—no `node-fetch` or `uuid` package required for common tasks."
      ),
      q(
        36,
        "How do you inspect disk/file stats, create folders recursively, and copy/delete files safely?",
        "Use `await mkdir(dir, { recursive: true })` (never fails if parent exists), `await stat(path)` to check size/modified date, and `await rm(path, { recursive: true, force: true })` to delete files/folders safely."
      ),
      q(
        37,
        "What is Node's built-in Test Runner (`node:test`) and `node:assert/strict`?",
        "Node 20+ includes a zero-dependency native test runner (`node --test`) and strict assertions (`node:assert/strict`), complete with mocking, hooks, and TypeScript stripping in Node 22.6+.",
        `import test from "node:test";
import assert from "node:assert/strict";

test("adds numbers", () => {
  assert.equal(2 + 3, 5);
});`
      ),
      q(
        38,
        "How do you run Node in Watch Mode without `nodemon`?",
        "Run `node --watch src/server.js` (built into Node 18.11+) so Node automatically restarts whenever imported files change during local development."
      ),
      q(
        39,
        "What helpful OS & Crypto utilities are built into Node (`node:os`, `node:crypto`)?",
        "`os.cpus().length` gives CPU core count (used when sizing clusters/worker pools); `os.freemem()` checks memory. `node:crypto` provides `randomUUID()`, `randomBytes(32).toString('hex')` for secure tokens, `createHash('sha256')`, and `timingSafeEqual()` to prevent timing attacks when comparing HMAC signatures."
      ),
      q(
        40,
        "Practice: Write a helper that ensures an `uploads/` folder exists and saves a file safely.",
        "Task: Create `uploads/` recursively, sanitize filename using `path.basename`, and write buffer data asynchronously.",
        `// Practice Solution:
import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";

export async function saveUpload(rawName, content) {
  const dir = path.join(process.cwd(), "uploads");
  await mkdir(dir, { recursive: true });
  const safeName = path.basename(rawName);
  const fullPath = path.join(dir, safeName);
  await writeFile(fullPath, content);
  return fullPath;
}`
      ),
    ]
  ),
];
