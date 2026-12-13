import { makeMongoTopic, mq } from "./helper.js";

export const mongoPart4TransactionsScalingMongoose = [
  makeMongoTopic(
    7,
    "mongodb-transactions-replication-sharding",
    "Transactions, Write Concerns, Replication & Sharding",
    "Advanced",
    ["transactions", "replica-set", "sharding", "write-concern"],
    [
      mq(
        61,
        "What is the WiredTiger storage engine and how does locking work?",
        "**WiredTiger** is MongoDB's default storage engine. It provides **document-level concurrency control** (two clients updating two different documents in the same collection never block each other), block/prefix compression (Snappy/Zstd) to shrink disk & index footprint, and Write-Ahead Logging (journal) + 60-second checkpoints for durability."
      ),
      mq(
        62,
        "How do Single-Document Atomicity and Multi-Document ACID Transactions work?",
        "In MongoDB, any write to a **single document** (including updating multiple nested fields and embedded arrays at once) is always atomic by default—which is why good embedding eliminates most transaction needs! When you MUST update multiple documents/collections atomically (like transferring funds across accounts), use a multi-document ACID transaction via `session.withTransaction()` on a Replica Set or Sharded Cluster.",
        `const session = client.startSession();
try {
  await session.withTransaction(async () => {
    const accounts = db.collection("accounts");
    const debit = await accounts.updateOne(
      { _id: fromId, balance: { $gte: amount } },
      { $inc: { balance: -amount } },
      { session }
    );
    if (debit.modifiedCount === 0) throw new Error("Insufficient balance");

    await accounts.updateOne(
      { _id: toId },
      { $inc: { balance: amount } },
      { session }
    );
  });
} finally {
  await session.endSession();
}`
      ),
      mq(
        63,
        "What are Write Concern (`w: 1`, `w: 'majority'`, `j: true`) and Read Concern?",
        "**Write Concern** controls durability acknowledgment before returning success: `w: 1` confirms Primary memory only (fast, tiny risk if Primary crashes before replicating), while `w: 'majority'` + `j: true` waits for a majority of replica nodes to write to disk journal (prevents rollback loss). **Read Concern** controls isolation: `local` returns node's current data (fastest); `majority` returns only data committed by a majority of nodes (never rolled back)."
      ),
      mq(
        64,
        "How does a MongoDB Replica Set provide High Availability and Failover?",
        "A **Replica Set** typically runs 3+ nodes: 1 **Primary** (handles all writes and copies operations to its `oplog`) and 2 **Secondaries** (tail the `oplog` asynchronously). If the Primary crashes or loses heartbeat, surviving nodes hold an automatic **election** (usually < 10 seconds) to promote an up-to-date Secondary to Primary without manual intervention."
      ),
      mq(
        65,
        "What is an Arbiter and why should Replica Sets have an odd number of voting nodes?",
        "Replica elections require a strict majority (`> 50%`) to avoid split-brain dual primaries. An odd count (3 or 5 nodes) prevents ties during a network split. An **Arbiter** holds a tie-breaking vote without storing any data copy—cheaper than a full Secondary, though 3 data-bearing nodes is safer in production."
      ),
      mq(
        66,
        "What are Read Preferences (`primary`, `secondaryPreferred`, `nearest`)?",
        "`primary` (default) reads strictly from Primary for strong read-your-writes consistency. `secondaryPreferred` offloads heavy analytics/reports onto Secondaries (accepting slight replication lag). `nearest` reads from the lowest-latency node regardless of role—useful for geo-distributed read-mostly apps."
      ),
      mq(
        67,
        "How does MongoDB Sharding work (`mongos`, Config Servers, Shards)?",
        "**Sharding** scales horizontally when data size or write throughput outgrows one machine: **Shards** store subsets of data (each shard is itself a Replica Set for HA), **Config Servers** store cluster chunk routing metadata, and stateless **`mongos` routers** receive app queries and route them either directly to the owning shard (**Targeted Query**) or broadcast to all shards (**Scatter-Gather**)."
      ),
      mq(
        68,
        "How do Ranged Sharding vs Hashed Sharding work, and what makes a good Shard Key?",
        "**Ranged Sharding** splits contiguous key ranges into chunks (fast range queries on shard key, but monotonic keys like `_id` or `createdAt` route ALL new writes to one hot last shard!). **Hashed Sharding** hashes the key evenly across all shards (great write distribution, loses range locality). Pick a high-cardinality, evenly distributed, immutable shard key matching frequent query filters (e.g., `{ tenantId: 1, _id: 1 }`)."
      ),
      mq(
        69,
        "What are Change Streams (`collection.watch()`)?",
        "Built on top of the Replica Set `oplog`, **Change Streams** let Node.js services subscribe in real time (`collection.watch()`) to inserts, updates, and deletes on a collection or database—ideal for cache invalidation, sending notifications, or syncing search indexes cleanly without polling."
      ),
      mq(
        70,
        "Practice: Configure a Replica-Safe Read & Write pipeline for an Order Payment service.",
        "Task: Insert a payment record requiring majority durable confirmation (`w: 'majority', j: true`) inside an atomic transaction.",
        `// Practice Solution:
await session.withTransaction(
  async () => {
    await db.collection("payments").insertOne(
      { orderId, amount, status: "captured", at: new Date() },
      { session }
    );
    await db.collection("orders").updateOne(
      { _id: orderId },
      { $set: { status: "paid" } },
      { session }
    );
  },
  {
    readConcern: { level: "majority" },
    writeConcern: { w: "majority", j: true },
  }
);`
      ),
    ]
  ),
  makeMongoTopic(
    8,
    "mongodb-mongoose-security-production",
    "Mongoose ODM, Security & Production Best Practices",
    "Intermediate",
    ["mongoose", "lean", "security", "pooling", "production"],
    [
      mq(
        71,
        "What is the difference between the Native MongoDB Driver and Mongoose ODM?",
        "The official `mongodb` Node driver gives minimal abstraction and top performance, whereas **Mongoose** is an ODM (Object Data Modeling) library adding Schema definitions, automatic type casting, built-in validation, virtual fields, and middleware hooks.",
        {
          headers: ["Feature", "Native mongodb Driver", "Mongoose ODM"],
          rows: [
            ["Schemas & Validation", "Manual or $jsonSchema on DB", "Rich JS/TS Schema rules & validators"],
            ["Document Overhead", "Plain JS objects (fastest)", "Full Mongoose Document instances (unless .lean())"],
            ["Middleware / Hooks", "None built-in", "pre/post save, validate, delete hooks"],
            ["Best Fit", "Maximum speed, aggregations, TypeScript drivers", "Express/REST APIs wanting structured models"],
          ],
        }
      ),
      mq(
        72,
        "Why does `.lean()` speed up Mongoose read queries significantly?",
        "By default, Mongoose wraps every returned document into a heavy Mongoose Document class instance carrying change-tracking, getters/setters, `.save()`, and validation methods—burning CPU and RAM on large arrays. Adding `.lean()` returns plain lightweight JSON objects directly, often cutting memory and latency dramatically on read-only endpoints!",
        `// Fast read-only API query with Mongoose .lean()
const posts = await Post.find({ published: true })
  .select("title slug createdAt")
  .sort({ createdAt: -1 })
  .limit(20)
  .lean();`
      ),
      mq(
        73,
        "What are Mongoose Virtuals and Middleware Hooks (and common hook gotchas)?",
        "**Virtuals** compute derived properties (like `fullName` from `firstName + lastName`) without storing them in MongoDB (`toJSON: { virtuals: true }`). **Hooks** (`schema.pre('save', ...)`) run logic like hashing passwords before saving. Watch out: `pre('save')` ONLY fires on `.save()` / `.create()`, NOT on `findOneAndUpdate()` or `updateOne()`!"
      ),
      mq(
        74,
        "How does `populate()` work in Mongoose and what should you watch out for?",
        "`Model.find().populate('authorId', 'name avatar')` resolves referenced `_id`s by running an extra batched `$in` query behind the scenes—convenient, though chaining deep nested `populate()` calls quickly triggers N+1 latency and large joins. Prefer embedding frequently displayed fields (Extended Reference) or `$lookup` for complex aggregations."
      ),
      mq(
        75,
        "What is NoSQL Injection in MongoDB/Express and how do you prevent it?",
        "If an attacker sends JSON `{ \"email\": { \"$ne\": null }, \"password\": { \"$ne\": \"\" } }` inside `req.body` and you pass `req.body` straight to `User.findOne(req.body)`, MongoDB evaluates `$ne` as a query operator and logs them in! Always validate & cast inputs strictly to primitives using Zod/Joi (e.g., `String(req.body.email)`), and strip keys starting with `$` or `.`."
      ),
      mq(
        76,
        "How should you manage MongoDB Connection Pooling in Node.js and Serverless?",
        "Create ONE shared `MongoClient` (or `mongoose.connect()`) singleton cached outside request handlers (reusing the driver's built-in connection pool—configure `maxPoolSize`, e.g. `10`–`50`). Never call `MongoClient.connect()` and `close()` inside individual HTTP endpoints, and in serverless functions cache the promise on `globalThis` across warm invocations."
      ),
      mq(
        77,
        "When should you use MongoDB Atlas Search (`$search`) instead of `$regex` or `$text`?",
        "`$regex` struggles on huge text fields without prefix anchors, and built-in `$text` indexes lack fuzzy typo tolerance, autocomplete edge n-grams, and customizable relevance scoring. **Atlas Search** (powered by Apache Lucene alongside your cluster) gives full typo-tolerant autocomplete, facets, and highlighting directly inside aggregation pipelines (`$search`)."
      ),
      mq(
        78,
        "How do you handle `select: false` fields cleanly in Mongoose (like passwords)?",
        "Mark `passwordHash: { type: String, select: false }` in your Mongoose schema so normal `find()` queries exclude it automatically, and explicitly opt in with `.select('+passwordHash')` ONLY inside your login verification handler."
      ),
      mq(
        79,
        "What are the top MongoDB mistakes that hurt production apps?",
        "1) Embedding unbounded arrays until hitting 16 MB. 2) Running unindexed queries (`COLLSCAN`) or deep `.skip(100000)`. 3) Ignoring ESR order on compound indexes. 4) Passing unvalidated `req.body` objects directly to `find()` (NoSQL injection). 5) Re-creating `MongoClient` per request. 6) Forgetting `.lean()` on large read endpoints in Mongoose."
      ),
      mq(
        80,
        "Practice: Write a safe Express login lookup preventing NoSQL injection and using `.lean()`.",
        "Task: Validate inputs with strict string types, fetch a user with `+passwordHash` cleanly using `.lean()`, and strip sensitive fields before returning.",
        `// Practice Solution:
app.post("/login", async (req, res) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (!email || !password) return res.status(400).json({ error: "Invalid input" });

  const user = await User.findOne({ email }).select("+passwordHash").lean();
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const { passwordHash, ...safeUser } = user;
  res.json({ user: safeUser });
});`
      ),
    ]
  ),
];
