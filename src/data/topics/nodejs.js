export const nodejsTopics = [
  {
    id: "node-what-is",
    subjectId: "nodejs",
    title: "What is Node.js?",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["nodejs", "v8", "libuv"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "If JavaScript was a car built only for the browser racetrack, Node.js put that V8 engine onto a truck chassis (`libuv` + OS APIs) so it can run servers, read files, and talk to databases.",
    interviewPitch:
      "Node.js is a server-side JavaScript runtime built on Chrome's V8 engine and `libuv`. It uses a single-threaded, non-blocking event loop to handle thousands of concurrent I/O requests efficiently without spawning a thread per connection.",
    definition:
      "Node.js is an open-source, cross-platform JavaScript runtime environment for executing JS outside the browser.",
    whyItMatters:
      "Ideal for I/O-heavy APIs, real-time apps, and full-stack JS teams.",
    flowSteps: [
      "JS App",
      "Node C++ Bindings",
      "V8 Engine (Compiles JS)",
      "libuv (Event Loop + Thread Pool)",
    ],
    codeExample: {
      title: "Minimal Built-in HTTP Server",
      language: "javascript",
      code: `import http from "node:http";

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ status: "ok" }));
});

server.listen(3000, () => console.log("Listening on :3000"));`,
    },
    codeWalkthrough: [
      "`node:http` creates a non-blocking HTTP server without external dependencies.",
    ],
    commonMistakes: [
      "Using `*Sync` methods like `fs.readFileSync` inside HTTP request handlers, blocking all other users.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "Is Node.js a language or a framework?",
        answer: "Neither—it is a JavaScript runtime environment powered by V8 and libuv.",
      },
      {
        difficulty: "Intermediate",
        question: "When is Node.js a bad fit?",
        answer: "Heavy CPU-bound tasks (video encoding, ML inference) on the main thread block the event loop unless offloaded to Worker Threads.",
      },
      {
        difficulty: "Advanced",
        question: "How does Node.js handle blocking OS operations like fs or crypto?",
        answer: "libuv delegates them to a background worker thread pool (default 4 threads, configurable via `UV_THREADPOOL_SIZE`).",
      },
    ],
  },
  {
    id: "node-event-loop",
    subjectId: "nodejs",
    title: "Node.js Event Loop Phases",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["event-loop", "libuv", "nextTick", "setImmediate"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "Think of a security guard doing 6 rounds around a building: Timers → Pending → Poll (I/O) → Check (`setImmediate`) → Close. After every single step, he checks his walkie-talkie (`process.nextTick` & Promises) before moving on.",
    interviewPitch:
      "Node's `libuv` Event Loop cycles through Timers, Pending Callbacks, Poll (I/O), Check (`setImmediate`), and Close phases. Between phases, Node drains `process.nextTick` first and then Promise microtasks.",
    definition:
      "The multi-phase libuv loop that schedules timers, I/O callbacks, `setImmediate`, and microtasks in Node.js.",
    whyItMatters:
      "Determines the exact order of `process.nextTick`, `Promise.then`, `setTimeout`, and `setImmediate`.",
    flowSteps: [
      "1. Timers (setTimeout)",
      "2. Poll (I/O callbacks)",
      "3. Check (setImmediate)",
      "4. Close + Microtasks between phases",
    ],
    codeExample: {
      title: "nextTick vs Promise vs setImmediate",
      language: "javascript",
      code: `setTimeout(() => console.log("setTimeout"), 0);
setImmediate(() => console.log("setImmediate"));
Promise.resolve().then(() => console.log("Promise"));
process.nextTick(() => console.log("nextTick"));
// Microtasks run first: nextTick -> Promise -> Timers / Check`,
    },
    codeWalkthrough: [
      "`process.nextTick` always beats `Promise.then` in Node.js.",
      "Inside an I/O callback (`fs.readFile`), `setImmediate` always runs before `setTimeout(..., 0)`.",
    ],
    commonMistakes: [
      "Recursive `process.nextTick()` starves the I/O Poll phase completely.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "Which runs first: process.nextTick or Promise.then?",
        answer: "`process.nextTick` runs before `Promise.then`.",
      },
      {
        difficulty: "Intermediate",
        question: "setTimeout(fn, 0) vs setImmediate(fn)?",
        answer: "`setTimeout` runs in the Timers phase; `setImmediate` runs in the Check phase right after Poll. Inside an I/O callback, `setImmediate` always runs first.",
      },
      {
        difficulty: "Advanced",
        question: "Why avoid recursive process.nextTick?",
        answer: "Node drains the entire `nextTick` queue before advancing phases, which can starve I/O and timers.",
      },
    ],
  },
  {
    id: "node-cjs-esm",
    subjectId: "nodejs",
    title: "CommonJS vs ES Modules",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["commonjs", "esm", "import", "require"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "CommonJS (`require`) is like ordering tools on the phone while the worker waits (synchronous). ES Modules (`import`) is like listing every tool on the blueprint upfront so the builder can optimize and tree-shake unused tools.",
    interviewPitch:
      "CommonJS uses synchronous `require()` and `module.exports`, while ES Modules use standard `import`/`export` syntax that is statically analyzable—enabling tree-shaking and top-level `await`.",
    definition:
      "The two module systems in Node.js: legacy CommonJS (CJS) and standard ECMAScript Modules (ESM).",
    whyItMatters:
      "Modern tools like Vite and modern Node packages rely on ESM for static analysis and smaller bundles.",
    flowSteps: [
      "CJS: require() at runtime (sync)",
      "ESM: import parsed statically",
      "ESM enables Tree Shaking",
      "ESM supports top-level await",
    ],
    codeExample: {
      title: "ESM Export & Import",
      language: "javascript",
      code: `// utils.js (with "type": "module" in package.json)
export const add = (a, b) => a + b;

// index.js
import { add } from "./utils.js";
console.log(add(2, 3));`,
    },
    codeWalkthrough: [
      "Relative ESM imports in Node require the explicit `.js` extension.",
    ],
    commonMistakes: [
      "Using `__dirname` directly in ESM—use `import.meta.dirname` (Node 20.11+) or `fileURLToPath(import.meta.url)`.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "How do you enable ES Modules in Node.js?",
        answer: "Set `\"type\": \"module\"` in `package.json` or use `.mjs` file extensions.",
      },
      {
        difficulty: "Intermediate",
        question: "Why are ES Modules better for bundlers?",
        answer: "Static `import`/`export` structure enables tree shaking (dead-code elimination).",
      },
      {
        difficulty: "Advanced",
        question: "How do you get __dirname in an ES Module?",
        answer: "Use `import.meta.dirname` in Node 20.11+, or `path.dirname(fileURLToPath(import.meta.url))`.",
      },
    ],
  },
];
