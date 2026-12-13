import { makeMongoTopic, mq } from "./helper.js";

export const mongoPart3AggregationIndexing = [
  makeMongoTopic(
    5,
    "mongodb-aggregation-pipelines",
    "Aggregation Framework & Pipelines",
    "Intermediate",
    ["aggregation", "lookup", "unwind", "facet", "group"],
    [
      mq(
        41,
        "What is the MongoDB Aggregation Pipeline and how do stages work?",
        "The Aggregation Pipeline transforms and summarizes documents through a sequence of stages (`[{ stage1 }, { stage2 }, ...]`), similar to a Unix pipe (`|`). Each stage takes the stream of documents from the previous stage, filters/reshapes/groups them, and passes the output to the next stage."
      ),
      mq(
        42,
        "How do `$match`, `$project`, `$addFields`, `$sort`, and `$limit` work?",
        "`$match` filters documents (like SQL `WHERE`/`HAVING`); `$project` includes, excludes, or reshapes fields; `$addFields` (or `$set`) appends new computed fields while keeping existing ones; `$sort` orders documents; and `$limit`/`$skip` slice results.",
        `await db.collection("orders").aggregate([
  { $match: { status: "paid", total: { $gte: 500 } } },
  { $addFields: { tax: { $multiply: ["$total", 0.18] } } },
  { $project: { _id: 1, total: 1, tax: 1, createdAt: 1 } },
  { $sort: { total: -1 } },
  { $limit: 10 },
]).toArray();`
      ),
      mq(
        43,
        "How does `$group` aggregate data with accumulators (`$sum`, `$avg`, `$min`, `$max`, `$addToSet`)?",
        "`$group` collapses documents sharing the `_id` grouping expression into summary documents—just like SQL `GROUP BY`. Always prefix input field references with `\"$fieldName\"`. Pass `_id: null` to aggregate across the entire filtered stream.",
        `const revenueByCity = await db.collection("orders").aggregate([
  { $match: { status: "paid" } },
  {
    $group: {
      _id: "$shippingCity",
      orderCount: { $sum: 1 },
      totalRevenue: { $sum: "$total" },
      avgOrder: { $avg: "$total" },
      uniqueCustomers: { $addToSet: "$userId" },
    },
  },
  { $sort: { totalRevenue: -1 } },
]).toArray();`
      ),
      mq(
        44,
        "How does `$unwind` flatten arrays (and what is `preserveNullAndEmptyArrays`)?",
        "`$unwind` outputs one separate document for EVERY element in an array field—essential before grouping or summing individual order `items`. By default it drops documents where the array is missing or empty; pass `{ path: '$items', preserveNullAndEmptyArrays: true }` to keep them (like a `LEFT JOIN`).",
        `const topSellingProducts = await db.collection("orders").aggregate([
  { $match: { status: "paid" } },
  { $unwind: "$items" },
  {
    $group: {
      _id: "$items.productId",
      unitsSold: { $sum: "$items.qty" },
      revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } },
    },
  },
  { $sort: { revenue: -1 } },
]).toArray();`
      ),
      mq(
        45,
        "How does `$lookup` perform Joins across collections?",
        "`$lookup` performs a Left Outer Join from the current collection to another collection (`from`), attaching matched documents into a new array field (`as`). Remember to index `foreignField` in the target collection so `$lookup` doesn't scan the whole foreign collection per document!",
        `await db.collection("orders").aggregate([
  { $match: { status: "paid" } },
  {
    $lookup: {
      from: "users",
      localField: "userId",
      foreignField: "_id",
      as: "customer",
    },
  },
  { $unwind: { path: "$customer", preserveNullAndEmptyArrays: true } },
  { $project: { total: 1, customerName: "$customer.name" } },
]).toArray();`
      ),
      mq(
        46,
        "How does `$facet` run multiple aggregation pipelines in a single database round trip?",
        "`$facet` branches the same incoming stream into multiple parallel sub-pipelines—super useful for returning both paginated items AND total count (or category filter counts) in one single query.",
        `const searchResult = await db.collection("products").aggregate([
  { $match: { inStock: true } },
  {
    $facet: {
      metadata: [{ $count: "totalCount" }],
      items: [{ $sort: { price: 1 } }, { $skip: 0 }, { $limit: 12 }],
    },
  },
]).toArray();`
      ),
      mq(
        47,
        "What is the difference between `$out` and `$merge`?",
        "`$out` replaces an ENTIRE target collection atomically with the aggregation output (dangerous if you want incremental updates!). `$merge` merges results into an existing collection incrementally (`whenMatched: 'merge' | 'replace'`, `whenNotMatched: 'insert'`), making `$merge` ideal for scheduled materialized analytics rollups."
      ),
      mq(
        48,
        "How do you optimize an Aggregation Pipeline for speed and memory?",
        "1) Place `$match` and `$sort` as early as possible so MongoDB uses a B-tree index instead of sorting unindexed data in RAM. 2) Place `$project` early to strip large unused fields. 3) Keep stages under the 100 MB per-stage RAM cap (MongoDB 6.0+ auto-spills to disk if needed, or pass `{ allowDiskUse: true }`)."
      ),
      mq(
        49,
        "Practice: Calculate monthly paid revenue and order count sorted chronologically.",
        "Task: Group paid orders by `'YYYY-MM'` formatted from `createdAt` using `$dateToString`, returning `month`, `orders`, and `revenue`.",
        `// Practice Solution:
const monthlySales = await db.collection("orders").aggregate([
  { $match: { status: "paid" } },
  {
    $group: {
      _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
      orders: { $sum: 1 },
      revenue: { $sum: "$total" },
    },
  },
  { $project: { _id: 0, month: "$_id", orders: 1, revenue: 1 } },
  { $sort: { month: 1 } },
]).toArray();`
      ),
      mq(
        50,
        "Practice: Find the Top 3 highest-spending customers along with their user names.",
        "Task: Filter `status: 'paid'`, group `orders` by `userId` summing `total`, sort descending, take top 3, and join `users` via `$lookup` (note: `$lookup` runs on ONLY 3 rows after `$limit: 3`!).",
        `// Practice Solution:
const vipCustomers = await db.collection("orders").aggregate([
  { $match: { status: "paid" } },
  { $group: { _id: "$userId", totalSpent: { $sum: "$total" } } },
  { $sort: { totalSpent: -1 } },
  { $limit: 3 },
  {
    $lookup: {
      from: "users",
      localField: "_id",
      foreignField: "_id",
      as: "user",
    },
  },
  { $unwind: "$user" },
  { $project: { _id: 0, userId: "$_id", name: "$user.name", totalSpent: 1 } },
]).toArray();`
      ),
    ]
  ),
  makeMongoTopic(
    6,
    "mongodb-indexes-esr-performance",
    "Indexes, ESR Rule & Query Performance",
    "Intermediate",
    ["indexing", "esr-rule", "explain", "ttl-index", "covered-query"],
    [
      mq(
        51,
        "How do B-Tree Indexes work in MongoDB (`COLLSCAN` vs `IXSCAN`)?",
        "Without an index, MongoDB runs a `COLLSCAN`, inspecting every document in the collection (`O(N)`). With a B-tree index, MongoDB runs an `IXSCAN` (`O(log N)`), scanning sorted index keys in RAM to fetch only matching document pointers (`FETCH`)."
      ),
      mq(
        52,
        "What types of Indexes does MongoDB support?",
        "MongoDB creates B-tree indexes across single fields, multiple fields, arrays, geospatial coordinates, text, and hashed shard keys.",
        {
          headers: ["Index Type", "Created On", "Key Behavior"],
          rows: [
            ["Single Field", "{ email: 1 }", "Helps equality, range, and sort in ascending or descending order"],
            ["Compound", "{ status: 1, createdAt: -1 }", "Supports prefix subsets following ESR order"],
            ["Multikey", "{ tags: 1 } (on arrays)", "Creates one index key per element inside the array"],
            ["Text", "{ title: 'text', body: 'text' }", "Tokenizes words & stemming for $text search (max 1 per collection)"],
            ["2dsphere", "{ location: '2dsphere' }", "GeoJSON queries like 'restaurants within 5 km'"],
            ["Hashed", "{ userId: 'hashed' }", "Uniform shard distribution; supports equality only"],
          ],
        }
      ),
      mq(
        53,
        "What is the ESR Rule for Compound Indexes?",
        "Always order compound index fields as **E**quality -> **S**ort -> **R**ange! Putting Equality first narrows keys immediately, Sort second avoids an expensive in-memory blocking `SORT` stage, and Range last scans a contiguous slice.",
        `// Query: find({ status: "paid", total: { $gt: 1000 } }).sort({ createdAt: -1 })
// Follow ESR: Equality (status) -> Sort (createdAt) -> Range (total)
await db.collection("orders").createIndex({
  status: 1,
  createdAt: -1,
  total: 1,
});`
      ),
      mq(
        54,
        "What is the Index Prefix Rule on Compound Indexes?",
        "A compound index `{ a: 1, b: 1, c: 1 }` can serve queries filtering on `{ a }`, `{ a, b }`, or `{ a, b, c }`. It CANNOT serve a query filtering only on `{ b }` or `{ c }` (without `a`), because the index is sorted primarily by `a` first."
      ),
      mq(
        55,
        "What are Partial Indexes, Sparse Indexes, and TTL Indexes?",
        "**Partial Indexes** index only documents matching a `partialFilterExpression` (shrinking RAM usage dramatically by skipping inactive/archived rows). **Sparse Indexes** skip documents missing the indexed field. **TTL Indexes** automatically delete documents in the background `N` seconds after a `Date` field—ideal for OTPs, sessions, and temporary logs!",
        `// TTL Index: delete session automatically 3600s after 'expiresAt'
await db.collection("sessions").createIndex(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

// Partial Index: index only active orders (smaller & faster RAM footprint)
await db.collection("orders").createIndex(
  { userId: 1, createdAt: -1 },
  { partialFilterExpression: { status: "pending" } }
);`
      ),
      mq(
        56,
        "What is a Covered Query and why is it the fastest possible read?",
        "A **Covered Query** satisfies EVERY filtered field, sort field, AND projected field inside the index itself (remember to exclude `_id: 0` unless `_id` is in the index!). Because `totalDocsExamined` equals `0`, MongoDB answers directly from RAM index pages without touching collection documents on disk.",
        `await db.collection("users").createIndex({ role: 1, email: 1 });

// Covered Query: totalDocsExamined === 0!
const emails = await db
  .collection("users")
  .find({ role: "admin" }, { projection: { _id: 0, email: 1 } })
  .toArray();`
      ),
      mq(
        57,
        "How do you read `.explain('executionStats')` to diagnose a slow query?",
        "Inspect four critical metrics in `.explain('executionStats')`: `winningPlan.stage` (want `IXSCAN`, NOT `COLLSCAN` or `SORT`), `nReturned` (docs returned), `totalKeysExamined`, and `totalDocsExamined`. Ideally `totalKeysExamined` and `totalDocsExamined` are close to `nReturned`!",
        `const plan = await db
  .collection("orders")
  .find({ userId: "u1", status: "paid" })
  .sort({ createdAt: -1 })
  .explain("executionStats");

console.log(plan.executionStats);`
      ),
      mq(
        58,
        "What is a Multikey Index limitation you must watch out for?",
        "When indexing an array (`tags`), MongoDB creates a Multikey index entry per element. Note two rules: a single compound index can include **at most ONE array field** (to prevent Cartesian explosion of index keys), and unique multikey constraints only prevent duplicates across different documents, not inside the same document's array."
      ),
      mq(
        59,
        "Practice: Optimize a slow e-commerce query using ESR + explain verification.",
        "Task: Optimize `db.products.find({ category: 'laptops', price: { $lte: 80000 } }).sort({ rating: -1 })` by creating the optimal compound index.",
        `// Practice Solution:
// E: category, S: rating, R: price
await db.collection("products").createIndex({
  category: 1,
  rating: -1,
  price: 1,
});`
      ),
      mq(
        60,
        "Practice: Create a unique case-insensitive email index using Collation.",
        "Task: Ensure `'Kartik@Mail.com'` and `'kartik@mail.com'` cannot both be inserted into `users`, and queries match case-insensitively using collation strength 2.",
        `// Practice Solution:
await db.collection("users").createIndex(
  { email: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);`
      ),
    ]
  ),
];
