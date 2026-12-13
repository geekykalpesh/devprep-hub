import { makePrismaTopic, pq } from "./helper.js";

export const prismaPart4TransactionsRawPerf = [
  makePrismaTopic(
    7,
    "nested-queries-transactions-raw-sql",
    "Nested Queries, Transactions & Raw SQL",
    "Advanced",
    ["nested-writes", "transactions", "raw-sql", "error-handling"],
    [
      pq(
        61,
        "How do Nested Reads (`include` with nested filters and limits) work?",
        "Use `include` to fetch related records alongside the parent model. Inside any nested relation you can also pass `where`, `orderBy`, `take`, and nested `select` so you don't over-fetch unused child columns.",
        `const userWithRecentPaidOrders = await prisma.user.findUnique({
  where: { id: 1 },
  include: {
    orders: {
      where: { status: "PAID" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, total: true, createdAt: true },
    },
  },
});`
      ),
      pq(
        62,
        "How do Nested Writes (`create`, `connect`, `connectOrCreate`) work atomically?",
        "Every single Prisma `create` or `update` containing nested relation operations automatically runs inside an implicit SQL transaction! Use `connect` to link existing rows, `create` to insert brand-new children, and `connectOrCreate` to link or insert on the fly.",
        `const order = await prisma.order.create({
  data: {
    total: 2999,
    user: { connect: { id: 1 } },
    items: {
      create: [
        { productId: 10, quantity: 1, unitPrice: 2999 },
      ],
    },
  },
  include: { items: true },
});`
      ),
      pq(
        63,
        "How do Sequential Transactions vs Interactive Transactions (`$transaction`) work?",
        "Sequential transactions (`prisma.$transaction([q1, q2])`) run a fixed array of independent Prisma queries in one transaction. Interactive transactions (`prisma.$transaction(async (tx) => { ... })`) pass a transactional `tx` client so you can run conditional JavaScript logic, read balances, validate rules, and decide whether to commit or throw to rollback.",
        `// Interactive Transaction: transfer money safely
await prisma.$transaction(async (tx) => {
  const sender = await tx.account.update({
    where: { id: fromId },
    data: { balance: { decrement: amount } },
  });

  if (sender.balance.lt(0)) {
    throw new Error("Insufficient balance"); // Automatically rolls back!
  }

  await tx.account.update({
    where: { id: toId },
    data: { balance: { increment: amount } },
  });
});`
      ),
      pq(
        64,
        "What options can you pass to Interactive `$transaction` (isolationLevel, timeout)?",
        "You can configure `isolationLevel` (e.g., `Prisma.TransactionIsolationLevel.Serializable`), `maxWait` (time waiting to acquire a transaction slot, default 2000ms), and `timeout` (max runtime before auto-abort, default 5000ms). Keep transactions tiny—never call external HTTP APIs (Stripe/emails) inside an active `$transaction`!",
        `import { Prisma } from "@prisma/client";

await prisma.$transaction(
  async (tx) => {
    // critical DB work only
  },
  {
    isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    maxWait: 3000,
    timeout: 5000,
  }
);`
      ),
      pq(
        65,
        "How do you run Raw SQL safely with `$queryRaw` and `$executeRaw`?",
        "Use `$queryRaw` for `SELECT` queries returning rows, and `$executeRaw` for `INSERT/UPDATE/DELETE` returning affected row counts. Always use tagged template literals (backticks `` `...` ``)—Prisma automatically turns interpolated `${value}` variables into SQL parameters (`$1`, `$2`), preventing SQL injection!",
        `const minSpend = 5000;

// SAFE: Prisma parameterizes minSpend as $1 automatically
const topUsers = await prisma.$queryRaw\`
  SELECT u.id, u.name, SUM(o.total) AS lifetime_spend
  FROM users u
  JOIN orders o ON o.user_id = u.id
  WHERE o.status = 'PAID'
  GROUP BY u.id, u.name
  HAVING SUM(o.total) >= \${minSpend}
  ORDER BY lifetime_spend DESC
\`;`
      ),
      pq(
        66,
        "Why should you avoid `$queryRawUnsafe` and when is `Prisma.sql` needed?",
        "`$queryRawUnsafe` accepts plain strings without automatic parameterization—if user input touches it, your app becomes vulnerable to SQL injection. When building dynamic raw SQL fragments (like dynamic `WHERE` clauses or `IN (...)`), compose them with `Prisma.sql` and `Prisma.join(ids)` instead.",
        `import { Prisma } from "@prisma/client";

const ids = [1, 2, 3];
const rows = await prisma.$queryRaw(
  Prisma.sql\`SELECT id, email FROM users WHERE id IN (\${Prisma.join(ids)})\`
);`
      ),
      pq(
        67,
        "How do you handle common Prisma Error Codes (`P2002`, `P2025`, `P2003`) cleanly?",
        "Catch `Prisma.PrismaClientKnownRequestError` to map DB constraints into clean HTTP responses: `P2002` is Unique Constraint Violation (map to HTTP 409 Conflict), `P2025` is Record Not Found (HTTP 404), and `P2003` is Foreign Key Constraint Failure (HTTP 400).",
        `import { Prisma } from "@prisma/client";

try {
  await prisma.user.create({ data: { email, name } });
} catch (err) {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return res.status(409).json({ error: "Email already exists" });
    }
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Record not found" });
    }
  }
  throw err;
}`
      ),
      pq(
        68,
        "What is TypedSQL in Prisma?",
        "TypedSQL (`npx prisma generate --sql`) lets you place `.sql` files inside `prisma/sql/` (great for complex PostgreSQL CTEs and window functions) and generates fully typed TypeScript functions for them—giving you raw SQL power with compile-time type safety."
      ),
      pq(
        69,
        "Practice: Implement an atomic Checkout transaction deducting stock and creating an Order.",
        "Task: Inside `prisma.$transaction`, verify and decrement stock on a product atomically (`stock >= qty`), throw an error if `count === 0`, and create the `Order` + `OrderItem`.",
        `// Practice Solution:
const createdOrder = await prisma.$transaction(async (tx) => {
  const updated = await tx.product.updateMany({
    where: { id: productId, stock: { gte: qty } },
    data: { stock: { decrement: qty } },
  });

  if (updated.count === 0) {
    throw new Error("Product out of stock");
  }

  return tx.order.create({
    data: {
      userId,
      total: unitPrice * qty,
      status: "PAID",
      items: {
        create: [{ productId, quantity: qty, unitPrice }],
      },
    },
    include: { items: true },
  });
});`
      ),
      pq(
        70,
        "Practice: Write a safe `$queryRaw` PostgreSQL ranking query (Top 3 products by sales).",
        "Task: Use `DENSE_RANK()` in a `$queryRaw` query returning the top `limit` products by total units sold.",
        `// Practice Solution:
const topN = 3;
const rankedProducts = await prisma.$queryRaw\`
  WITH sales AS (
    SELECT p.id, p.title, SUM(oi.quantity)::INT AS units_sold
    FROM products p
    JOIN order_items oi ON oi.product_id = p.id
    GROUP BY p.id, p.title
  )
  SELECT id, title, units_sold, DENSE_RANK() OVER (ORDER BY units_sold DESC) AS rnk
  FROM sales
  LIMIT \${topN}
\`;`
      ),
    ]
  ),
  makePrismaTopic(
    8,
    "performance-extensions-production",
    "Performance, N+1, Extensions & Production",
    "Advanced",
    ["performance", "n+1", "extensions", "pooling", "architecture"],
    [
      pq(
        71,
        "How does Prisma avoid the N+1 Problem when fetching relations?",
        "Wait—avoid looping `for (const u of users) await prisma.order.findMany({ where: { userId: u.id } })` (classic N+1!). Instead use `include` / nested `select`, which runs either batched `IN (...)` queries (via DataLoader-style query batching—2 queries total instead of N+1) or a single SQL lateral `JOIN` in PostgreSQL (`relationLoadStrategy: 'join'`).",
        `// Fast: single SQL JOIN query in PostgreSQL (no N+1!)
const users = await prisma.user.findMany({
  relationLoadStrategy: "join",
  include: {
    orders: { take: 5, orderBy: { createdAt: "desc" } },
  },
});`
      ),
      pq(
        72,
        "What is `relationLoadStrategy: 'join'` vs `'query'` in PostgreSQL?",
        "By default (`'query'`), Prisma fetches parents first and child rows in a second batched `WHERE id IN (...)` query, assembling JSON in Rust/Node. Setting `relationLoadStrategy: 'join'` asks PostgreSQL to perform a database-level `LATERAL JOIN` and return nested JSON in 1 round trip—faster for relational joins over high-latency networks."
      ),
      pq(
        73,
        "How do you log slow queries and inspect Prisma's generated SQL?",
        "Enable event-based logging (`log: [{ emit: 'event', level: 'query' }]`) and attach `$on('query', ...)` to inspect generated SQL parameters and `e.duration` in milliseconds so slow endpoints are flagged immediately in dev/staging.",
        `const prisma = new PrismaClient({
  log: [{ emit: "event", level: "query" }],
});

prisma.$on("query", (e) => {
  if (e.duration > 100) {
    console.warn("Slow query (" + e.duration + "ms):", e.query);
  }
});`
      ),
      pq(
        74,
        "What are Prisma Client Extensions (`$extends`) and how did they replace `$use` middleware?",
        "Prisma replaced legacy `$use` middleware with composable, type-safe Client Extensions (`$extends`). You can add custom computed fields (`result`), reusable model methods (`model`), or automatic soft-delete query filters (`query`) without mutating the base `PrismaClient` globally.",
        `const extendedPrisma = prisma.$extends({
  result: {
    user: {
      displayName: {
        needs: { name: true, email: true },
        compute(user) {
          return user.name + " (" + user.email + ")";
        },
      },
    },
  },
});`
      ),
      pq(
        75,
        "How does Connection Pooling work with Prisma and PgBouncer?",
        "Prisma maintains an internal connection pool (default ~`(num_cpus * 2) + 1`). When deploying auto-scaling Node containers or serverless functions (AWS Lambda / Vercel), too many pods exhaust PostgreSQL `max_connections`. Put PgBouncer or Prisma Accelerate in front of PostgreSQL, pass `?pgbouncer=true` (disables incompatible prepared statements in transaction pooling mode), and tune `connection_limit`.",
        `# Connection string behind PgBouncer (Transaction mode)
DATABASE_URL="postgresql://user:pass@pooler.host:6432/appdb?pgbouncer=true&connection_limit=5"`
      ),
      pq(
        76,
        "What are Prisma Driver Adapters (`@prisma/adapter-pg`, `@prisma/adapter-neon`)?",
        "Driver Adapters let Prisma Client run on top of standard JavaScript database drivers (`pg`, `@neondatabase/serverless`, `@libsql/client`) instead of Prisma's native Rust TCP pool—enabling HTTP/WebSocket serverless pooling and Edge runtime compatibility (Cloudflare Workers / Vercel Edge)."
      ),
      pq(
        77,
        "How does Prisma compare with Drizzle ORM, TypeORM, and Raw `pg`?",
        "Interviewers frequently ask why you'd choose Prisma vs alternatives like Drizzle.",
        {
          headers: ["Tool", "Style", "Strengths", "Tradeoffs"],
          rows: [
            ["Prisma ORM", "Declarative schema + generated client", "Best DX, Studio, strong migrations, easy nested writes", "Slightly heavier runtime unless using driver adapters / slim client"],
            ["Drizzle ORM", "TypeScript SQL-like query builder", "Zero binary overhead, edge-ready, SQL-transparent", "Less high-level nested write ergonomics"],
            ["TypeORM", "OOP classes + decorators", "Familiar to NestJS/Java devs", "Weaker type inference on partial selects"],
            ["Raw pg / Kysely", "Pure SQL / typed SQL builder", "Maximum control over complex query plans", "More manual CRUD & migration boilerplate"],
          ],
        }
      ),
      pq(
        78,
        "What are the most common Prisma production mistakes to avoid?",
        "1) Forgetting `@@index` on foreign keys (causes slow joins/deletes). 2) Not using a `globalThis` singleton in dev. 3) Fetching full rows instead of `select` / `omit` (leaking passwords or bloated payloads). 4) Querying inside `for` loops (N+1) instead of `include` or `in`. 5) Running external network calls inside `$transaction` (holds DB locks and starves the pool)."
      ),
      pq(
        79,
        "Practice: Add a Client Extension (`$extends`) that enforces soft-delete filtering automatically.",
        "Task: Write a `$extends` query extension on `post` so `findMany` and `findFirst` always add `deletedAt: null` unless explicitly queried.",
        `// Practice Solution:
const db = prisma.$extends({
  query: {
    post: {
      async findMany({ args, query }) {
        args.where = { deletedAt: null, ...args.where };
        return query(args);
      },
      async findFirst({ args, query }) {
        args.where = { deletedAt: null, ...args.where };
        return query(args);
      },
    },
  },
});`
      ),
      pq(
        80,
        "Practice: Explain your end-to-end Prisma + PostgreSQL setup in a 30-second interview pitch.",
        "Model your database cleanly in `schema.prisma` with PostgreSQL `@db.*` types and explicit `@@index` on foreign keys; manage versioned schema changes with `migrate dev` locally and `migrate deploy` in CI/CD; reuse a singleton `PrismaClient` with PgBouncer/driver adapters in production; prefer `select` + `relationLoadStrategy: 'join'` or cursor pagination for fast queries; and wrap multi-step writes in short interactive `$transaction` blocks or `$queryRaw` for complex analytics."
      ),
    ]
  ),
];
