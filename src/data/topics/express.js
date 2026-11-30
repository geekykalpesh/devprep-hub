export const expressTopics = [
  {
    id: "express-what-is",
    subjectId: "express",
    title: "What is Express.js?",
    difficulty: "Beginner",
    readTime: "3 min",
    tags: ["express", "nodejs", "backend"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "Raw Node `http` is like building a restaurant from bare bricks. Express gives you the kitchen counter, order routing, and standard plates so you can focus on cooking API endpoints.",
    interviewPitch:
      "Express is a minimal, unopinionated Node.js web framework built around two core ideas: Routing and Middleware. It wraps Node's raw `http` module with clean helpers like `req.params`, `req.query`, `res.status()`, and `res.json()`.",
    definition:
      "Express.js is a lightweight web application framework for Node.js used to build REST APIs and HTTP servers.",
    whyItMatters:
      "Eliminates repetitive URL parsing and body-stream boilerplate.",
    flowSteps: [
      "Client HTTP Request",
      "Express Middleware Stack",
      "Matched Route Handler",
      "res.json() Response",
    ],
    codeExample: {
      title: "Express Health Endpoint",
      language: "javascript",
      code: `import express from "express";
const app = express();
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({ ok: true });
});`,
    },
    codeWalkthrough: [
      "`app.use(express.json())` parses incoming JSON request bodies into `req.body`.",
    ],
    commonMistakes: [
      "Forgetting `express.json()`, leaving `req.body` as `undefined` on POST requests.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "Why use Express over raw Node http?",
        answer: "Clean routing, composable middleware, and built-in request/response helpers.",
      },
      {
        difficulty: "Intermediate",
        question: "What does 'unopinionated' mean?",
        answer: "Express doesn't force a specific folder structure, database, or ORM.",
      },
      {
        difficulty: "Advanced",
        question: "How does Express 4 vs Express 5 handle rejected async route promises?",
        answer: "Express 4 requires catching async errors and calling `next(err)`; Express 5 forwards rejected promises to error middleware automatically.",
      },
    ],
  },
  {
    id: "express-routing",
    subjectId: "express",
    title: "Routing & Express Router",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["routing", "router", "params", "query"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "`express.Router()` is like department extensions in a company phone directory—`/users` goes to the Users department, `/topics` goes to Topics.",
    interviewPitch:
      "Routing maps HTTP methods and URL paths to handler functions. We organize feature endpoints with `express.Router()`, read dynamic segments via `req.params`, filter options via `req.query`, and always place static routes before `:param` routes.",
    definition:
      "Routing determines how an Express server responds to specific HTTP methods and URI paths.",
    whyItMatters:
      "Keeps growing APIs modular and avoids route-matching collisions.",
    flowSteps: [
      "Match HTTP Method + Path",
      "Extract req.params / req.query",
      "Run Route Handler",
      "Fallback 404 Handler",
    ],
    codeExample: {
      title: "Modular Router with Params & Query",
      language: "javascript",
      code: `import { Router } from "express";
const router = Router();

router.get("/me", (req, res) => res.json({ user: "current" })); // Static first!
router.get("/:id", (req, res) => {
  res.json({ id: req.params.id, filter: req.query.difficulty });
});`,
    },
    codeWalkthrough: [
      "Registering `/me` before `/:id` prevents `'me'` from being captured as `req.params.id`.",
    ],
    commonMistakes: [
      "Defining `/:id` before `/me` or `/search`, shadowing the static route.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "req.params vs req.query?",
        answer: "`req.params` holds named path segments (`:id`); `req.query` holds URL query strings (`?page=2`).",
      },
      {
        difficulty: "Intermediate",
        question: "Why use express.Router()?",
        answer: "Splits routes into modular feature files with isolated middleware.",
      },
      {
        difficulty: "Advanced",
        question: "How do you implement a clean 404 handler in Express?",
        answer: "Register a catch-all middleware *after* all routes that returns `res.status(404).json(...)`.",
      },
    ],
  },
  {
    id: "express-middleware",
    subjectId: "express",
    title: "Middleware Pipeline",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["middleware", "next", "error-handling"],
    updatedAt: "2026-12-01",
    visualizer: "middleware",
    simpleAnalogy:
      "Middleware is an **airport security conveyor belt**—each checkpoint (Logger → Auth → Rate Limit) inspects the request and either stamps `next()` to pass it along or stops it right there with `401`.",
    interviewPitch:
      "Middleware functions receive `(req, res, next)` and execute in exact registration order. Each middleware either ends the response or calls `next()` to hand control to the next step, while 4-argument `(err, req, res, next)` functions handle errors at the bottom.",
    definition:
      "Middleware are sequential functions in Express's request-response pipeline with access to `req`, `res`, and `next`.",
    whyItMatters:
      "Centralizes logging, authentication, validation, and error handling without duplicating code in routes.",
    flowSteps: [
      "Incoming Request",
      "Logger Middleware -> next()",
      "Auth Guard -> next() or 401",
      "Route Handler / Error Middleware",
    ],
    codeExample: {
      title: "Auth Guard & 4-Arg Error Middleware",
      language: "javascript",
      code: `function requireAuth(req, res, next) {
  if (!req.headers.authorization) {
    return res.status(401).json({ error: "Unauthorized" }); // return stops execution!
  }
  next();
}

function errorHandler(err, req, res, next) {
  res.status(err.status || 500).json({ error: err.message });
}`,
    },
    codeWalkthrough: [
      "Always `return` when sending an early response so `next()` doesn't run afterward.",
      "Express recognizes error middleware strictly by its 4 parameters: `(err, req, res, next)`.",
    ],
    commonMistakes: [
      "Sending a response AND calling `next()`, causing `ERR_HTTP_HEADERS_SENT`.",
      "Placing `errorHandler` above routes instead of at the very end.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What happens if middleware forgets both res.send() and next()?",
        answer: "The request hangs indefinitely until the client times out.",
      },
      {
        difficulty: "Intermediate",
        question: "How does Express know a function is error-handling middleware?",
        answer: "By having exactly 4 parameters: `(err, req, res, next)`.",
      },
      {
        difficulty: "Advanced",
        question: "Why does registration order matter?",
        answer: "Middleware executes top-to-bottom: body parsers must precede routes, and error handlers must come last.",
      },
    ],
  },
];
