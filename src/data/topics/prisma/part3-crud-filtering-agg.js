import { makePrismaTopic, pq } from "./helper.js";

export const prismaPart3CrudFilteringAgg = [
  makePrismaTopic(
    5,
    "crud-operations-prisma-client",
    "CRUD Operations with Prisma Client",
    "Beginner",
    ["crud", "create", "findUnique", "update", "upsert", "delete"],
    [
      pq(
        41,
        "How do create(), createMany(), and createManyAndReturn() insert records?",
        "`create()` inserts a single record (supports nested relation writes) and returns the created object. `createMany()` inserts bulk rows in one SQL `INSERT` returning `{ count }` (great for seeds; pass `skipDuplicates: true` to ignore unique conflicts). In PostgreSQL, `createManyAndReturn()` inserts bulk rows AND returns the created records with generated IDs.",
        `const user = await prisma.user.create({
  data: { name: "Kartik", email: "kartik@mail.com" },
});

const batch = await prisma.product.createManyAndReturn({
  data: [
    { sku: "KB-01", title: "Keyboard", price: 2999 },
    { sku: "MS-01", title: "Mouse", price: 1499 },
  ],
  skipDuplicates: true,
});`
      ),
      pq(
        42,
        "What is the difference between findUnique(), findUniqueOrThrow(), findFirst(), and findMany()?",
        "`findUnique()` only filters by `@id` or `@unique` fields and returns one object or `null`. `findFirst()` accepts any `where` filter and optional `orderBy`, returning the first match or `null`. Adding `OrThrow` throws a `NotFoundError` (`P2025`) automatically instead of returning `null`. `findMany()` returns an array of records.",
        `const user = await prisma.user.findUniqueOrThrow({
  where: { email: "kartik@mail.com" },
});

const latestPaid = await prisma.order.findFirst({
  where: { userId: user.id, status: "PAID" },
  orderBy: { createdAt: "desc" },
});`
      ),
      pq(
        43,
        "Why is select / omit important when reading sensitive models like User?",
        "By default Prisma returns EVERY scalar column on the model—which can accidentally expose `passwordHash` in an API response! Use `select` to whitelist exact fields needed (also cuts DB payload size) or `omit` (available in modern Prisma) to strip sensitive fields cleanly.",
        `const safeUser = await prisma.user.findUnique({
  where: { id: 1 },
  select: {
    id: true,
    name: true,
    email: true,
  },
});

// Or exclude only passwordHash with omit:
// const safeUser = await prisma.user.findUnique({ where: { id: 1 }, omit: { passwordHash: true } });`
      ),
      pq(
        44,
        "How do update() and updateMany() work, including atomic increment and decrement?",
        "`update()` modifies one unique record and returns it (throwing `P2025` if missing). `updateMany()` modifies all matching rows in one SQL statement and returns `{ count }`. For counters or inventory, always use atomic `{ decrement: 1 }` / `{ increment: 1 }` instead of reading + computing in JS to avoid lost updates.",
        `// Safe atomic inventory deduction (prevents negative stock race condition)
const result = await prisma.product.updateMany({
  where: { id: 10, stock: { gte: 2 } },
  data: { stock: { decrement: 2 } },
});

if (result.count === 0) {
  throw new Error("Insufficient stock");
}`
      ),
      pq(
        45,
        "How does upsert() work and when should you use it?",
        "`upsert()` checks a unique `where` condition: if a matching record exists, it runs `update`; otherwise it runs `create`. It is ideal for syncing OAuth logins, seed scripts, or idempotent profile updates.",
        `const subscriber = await prisma.subscriber.upsert({
  where: { email: "user@example.com" },
  update: { isActive: true },
  create: { email: "user@example.com", name: "New Reader", isActive: true },
});`
      ),
      pq(
        46,
        "How do delete() and deleteMany() work?",
        "`delete()` removes a single unique record and throws `P2025` if no row exists. `deleteMany()` removes all matching records (or ALL rows if `where` is omitted—so always verify!) and returns `{ count }` without throwing if 0 rows matched.",
        `await prisma.session.deleteMany({
  where: { expiresAt: { lt: new Date() } },
});`
      ),
      pq(
        47,
        "Can you combine select and include in the same Prisma query?",
        "No—Prisma rejects passing both top-level `select` and `include` in the same object because `include` means 'all scalar fields + these relations', whereas `select` means 'ONLY what I explicitly list'. When using `select`, include related data by nesting `select` inside the relation field itself.",
        `const orders = await prisma.order.findMany({
  select: {
    id: true,
    total: true,
    user: {
      select: { id: true, name: true },
    },
  },
});`
      ),
      pq(
        48,
        "How do you implement Soft Deletes cleanly in Prisma?",
        "Add `deletedAt DateTime?` to your model instead of running `DELETE`. Update `delete` service calls to set `deletedAt: new Date()`, add `deletedAt: null` inside normal reads (or enforce it globally using a Prisma Client Extension `$extends` query hook), and index `deletedAt`."
      ),
      pq(
        49,
        "Practice: Implement safe pagination and update for a Product catalog.",
        "Task: Fetch active products priced between 500 and 5000 sorted cheapest first (`select` id, title, price, stock), then apply a 10% price increase on a product SKU.",
        `// Practice Solution:
const products = await prisma.product.findMany({
  where: {
    stock: { gt: 0 },
    price: { gte: 500, lte: 5000 },
  },
  orderBy: { price: "asc" },
  select: { id: true, sku: true, title: true, price: true, stock: true },
});

const updated = await prisma.product.update({
  where: { sku: "KB-01" },
  data: { price: { multiply: 1.1 } },
});`
      ),
      pq(
        50,
        "Practice: Write an idempotent OAuth user login upsert returning safe fields.",
        "Task: Upsert a user by `email`, updating their `name` on returning logins and returning only `id`, `name`, and `email`.",
        `// Practice Solution:
const authUser = await prisma.user.upsert({
  where: { email: profile.email },
  update: { name: profile.name },
  create: { email: profile.email, name: profile.name },
  select: { id: true, name: true, email: true },
});`
      ),
    ]
  ),
  makePrismaTopic(
    6,
    "filtering-sorting-pagination-aggregations",
    "Filtering, Sorting, Pagination & Aggregations",
    "Intermediate",
    ["filtering", "pagination", "cursor", "groupBy", "aggregate"],
    [
      pq(
        51,
        "What comparison and list filter operators exist in Prisma `where`?",
        "Prisma supports `equals`, `not`, `in`, `notIn`, `lt`, `lte`, `gt`, `gte`, plus array filters (`has`, `hasEvery`, `hasSome`) for PostgreSQL array columns.",
        `const orders = await prisma.order.findMany({
  where: {
    status: { in: ["PAID", "SHIPPED"] },
    total: { gte: 1000 },
    userId: { not: 99 },
  },
});`
      ),
      pq(
        52,
        "How do you run case-insensitive string searches (`contains`, `startsWith`, `ILIKE`)?",
        "Use `contains`, `startsWith`, or `endsWith` paired with `mode: 'insensitive'` in PostgreSQL so Prisma compiles the query to case-insensitive `ILIKE` matching.",
        `const matches = await prisma.product.findMany({
  where: {
    title: {
      contains: "keyboard",
      mode: "insensitive",
    },
  },
});`
      ),
      pq(
        53,
        "How do AND, OR, and NOT work together in Prisma `where`?",
        "Multiple fields in `where` default to `AND`. Use explicit `OR: [...]`, `AND: [...]`, or `NOT: {...}` arrays when combining alternative filters cleanly.",
        `const results = await prisma.user.findMany({
  where: {
    isActive: true,
    OR: [
      { email: { endsWith: "@company.com" } },
      { orders: { some: { status: "PAID" } } },
    ],
    NOT: { role: "BANNED" },
  },
});`
      ),
      pq(
        54,
        "How do relation filters (`some`, `every`, `none`, `is`) work?",
        "Filter parent records by their child relations without manual joins: `some` (at least one child matches), `every` (all children match), `none` (zero children match—great for anti-joins!), and `is`/`isNot` for 1:1 or N:1 parents.",
        `// Customers who have NEVER placed a PAID order
const nonBuyers = await prisma.user.findMany({
  where: {
    orders: {
      none: { status: "PAID" },
    },
  },
});`
      ),
      pq(
        55,
        "How does `orderBy` sort by single/multiple fields, NULL placement, and relation counts?",
        "Pass an object or array of objects to `orderBy`. In PostgreSQL you can sort NULLs explicitly (`{ sort: 'desc', nulls: 'last' }`) and even sort users by how many orders they placed (`orders: { _count: 'desc' }`).",
        `const topCustomers = await prisma.user.findMany({
  orderBy: [
    { orders: { _count: "desc" } },
    { createdAt: "desc" },
  ],
  take: 10,
});`
      ),
      pq(
        56,
        "What is the difference between Offset Pagination (`skip`/`take`) and Cursor Pagination?",
        "Offset pagination maps to SQL `LIMIT / OFFSET`—easy for numbered page links, but slow on deep pages (page 10,000 scans and discards 100k rows) and shifts rows if new items insert live. Cursor pagination jumps directly using an indexed unique ID/timestamp (`WHERE id < cursor LIMIT take`), keeping speed `O(log N)` at any depth—ideal for infinite scroll and feeds.",
        {
          headers: ["Feature", "Offset (skip + take)", "Cursor (cursor + take)"],
          rows: [
            ["Deep Page Speed", "Degrades as skip grows", "Constant fast speed at any page"],
            ["Jump to Page 50?", "Yes", "No (sequential next/prev)"],
            ["Live Insert Drift?", "Can show duplicate rows", "Stable feed ordering"],
            ["Best Fit", "Admin tables, small catalogs", "Infinite feeds, chats, large APIs"],
          ],
        },
        `// Cursor Pagination (fetch 20 items AFTER lastSeenId)
const page = await prisma.order.findMany({
  take: 20,
  skip: lastSeenId ? 1 : 0,
  ...(lastSeenId ? { cursor: { id: lastSeenId } } : {}),
  orderBy: { id: "desc" },
});`
      ),
      pq(
        57,
        "How do `count()`, `aggregate()`, and `groupBy()` work?",
        "`count()` counts matching rows efficiently; `aggregate()` returns `_sum`, `_avg`, `_min`, `_max`, and `_count` across filtered records; `groupBy()` mirrors SQL `GROUP BY` + `HAVING` cleanly with typed grouped results.",
        `const summary = await prisma.order.aggregate({
  where: { status: "PAID" },
  _count: { id: true },
  _sum: { total: true },
  _avg: { total: true },
});

const byStatus = await prisma.order.groupBy({
  by: ["status"],
  _count: { id: true },
  _sum: { total: true },
});`
      ),
      pq(
        58,
        "How does `distinct` work in Prisma queries?",
        "Pass `distinct: ['city']` (alongside `orderBy`!) to return only the first row per distinct value—compiling to PostgreSQL's `DISTINCT ON` under the hood.",
        `// Latest order per user using PostgreSQL DISTINCT ON
const latestPerUser = await prisma.order.findMany({
  distinct: ["userId"],
  orderBy: [{ userId: "asc" }, { createdAt: "desc" }],
});`
      ),
      pq(
        59,
        "Practice: Build a search + filter + pagination endpoint query for Orders.",
        "Task: Query orders for a given `userId` (or optional `status` filter), ordered newest first, returning 10 items per page plus `totalCount` in parallel with `Promise.all`.",
        `// Practice Solution:
const skip = (page - 1) * 10;
const where = {
  userId,
  ...(status ? { status } : {}),
};

const [items, totalCount] = await Promise.all([
  prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip,
    take: 10,
  }),
  prisma.order.count({ where }),
]);`
      ),
      pq(
        60,
        "Practice: Group paid orders by user and return top spenders with `having`.",
        "Task: Use `prisma.order.groupBy()` to sum `total` per `userId` for `PAID` orders, keeping only users with total spend >= 5000, sorted highest spend first.",
        `// Practice Solution:
const whales = await prisma.order.groupBy({
  by: ["userId"],
  where: { status: "PAID" },
  _sum: { total: true },
  _count: { id: true },
  having: {
    total: { _sum: { gte: 5000 } },
  },
  orderBy: { _sum: { total: "desc" } },
});`
      ),
    ]
  ),
];
