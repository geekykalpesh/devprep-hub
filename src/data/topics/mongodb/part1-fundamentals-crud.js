import { makeMongoTopic, mq } from "./helper.js";

export const mongoPart1FundamentalsCrud = [
  makeMongoTopic(
    1,
    "mongodb-fundamentals-bson-objectid",
    "MongoDB Fundamentals, BSON & ObjectId",
    "Beginner",
    ["bson", "objectid", "collections", "validation"],
    [
      mq(
        1,
        "What is MongoDB and how does the Document model differ from SQL tables?",
        "MongoDB is a distributed NoSQL document database that stores data as rich JSON-like documents inside collections instead of flat tables with rigid columns. Related arrays and nested subdocuments live together in one record, reducing impedance mismatch with JavaScript/Node.js objects and avoiding heavy multi-table joins for common reads.",
        {
          headers: ["SQL Concept", "MongoDB Equivalent", "Notes"],
          rows: [
            ["Database", "Database", "Isolated namespace for collections"],
            ["Table", "Collection", "Group of documents (schema flexible or validated)"],
            ["Row / Tuple", "Document (BSON)", "Nested JSON-like object up to 16 MB"],
            ["Column", "Field", "Key-value pair (can vary per doc unless validated)"],
            ["JOIN", "$lookup / Embedding", "Embed for frequent co-reads; $lookup when needed"],
            ["Primary Key", "_id", "Mandatory, immutable, automatically indexed"],
          ],
        }
      ),
      mq(
        2,
        "What is BSON and why does MongoDB use it instead of plain JSON?",
        "BSON (Binary JSON) is a binary-encoded serialization format. Compared to text-based JSON, BSON is faster for machines to parse/traverse using length prefixes and supports extra native types missing from JSON—such as `ObjectId`, `Date`, `Int32`, `Int64`, `Decimal128` (exact money calculations), and `BinData`.",
        {
          headers: ["Format", "Encoding", "Extra Types Supported?", "Speed & Size Tradeoff"],
          rows: [
            ["JSON", "UTF-8 Plain Text", "Only string, number, boolean, null, array, object", "Human-readable; slower number/key scanning"],
            ["BSON", "Binary", "ObjectId, Date, Int32/64, Decimal128, BinData, RegExp", "Fast field traversal & type precision; slightly larger size for small docs"],
          ],
        }
      ),
      mq(
        3,
        "What is the maximum BSON document size and what happens if you exceed it?",
        "A single MongoDB document is capped at **16 MB** so a single record cannot consume excessive RAM or saturate network bandwidth during queries. For files larger than 16 MB (videos, PDFs, large images), store metadata in a normal collection and store file chunks in **GridFS** or an object store like AWS S3."
      ),
      mq(
        4,
        "What is the `_id` field and what is inside a 12-byte ObjectId?",
        "Every MongoDB document MUST have a unique, immutable `_id` primary key with an automatic unique index. If you don't pass `_id`, MongoDB generates a 12-byte `ObjectId`—which embeds its creation timestamp so sorting by `_id` also sorts chronologically!",
        {
          headers: ["Byte Slice", "Size", "Contains"],
          rows: [
            ["Bytes 0–3", "4 bytes", "Unix timestamp in seconds when ObjectId was created"],
            ["Bytes 4–8", "5 bytes", "Random value generated once per machine/process"],
            ["Bytes 9–11", "3 bytes", "Auto-incrementing counter starting at random value"],
          ],
        },
        `// Extract creation timestamp directly from an ObjectId
const doc = await db.collection("users").findOne({});
console.log(doc._id.getTimestamp()); // e.g., 2026-12-14T...`
      ),
      mq(
        5,
        "Does 'schema-flexible' mean MongoDB has no schema at all?",
        "No—'schemaless' means the database doesn't force every document in a collection to share identical columns upfront, which speeds up early iteration and polymorphic objects. In production, you still design deliberate document structures and optionally enforce rules at the DB layer with `$jsonSchema` validation."
      ),
      mq(
        6,
        "How do you enforce Schema Validation in MongoDB using `$jsonSchema`?",
        "Attach a `validator` using `$jsonSchema` when running `db.createCollection()` (or `collMod` on existing collections) to enforce required fields, data types, regex formats, and numeric ranges directly inside MongoDB.",
        `await db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "email", "age"],
      properties: {
        name: { bsonType: "string", minLength: 2 },
        email: { bsonType: "string", pattern: "^.+@.+\\\\..+$" },
        age: { bsonType: "int", minimum: 18 },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});`
      ),
      mq(
        7,
        "What are Capped Collections vs Time Series Collections?",
        "A **Capped Collection** is a fixed-size circular buffer that automatically overwrites the oldest documents when full while preserving insertion order (great for ring-buffer logs, though documents cannot grow in place). A **Time Series Collection** (MongoDB 5.0+) transparently compresses and clusters timestamped metrics/IoT sensor measurements into optimized internal buckets for fast range analytics."
      ),
      mq(
        8,
        "How do you switch databases, inspect collections, and check stats in mongosh?",
        "In `mongosh`, `use my_db` switches to (and lazily creates on first insert) a database, `show collections` lists collections, and `db.collection.stats()` reports document counts, average object size, and index sizes.",
        `// mongosh shell commands
// use ecommerce_db
// show collections
// db.orders.countDocuments()
// db.orders.getIndexes()`
      ),
      mq(
        9,
        "Can you use custom primary keys instead of ObjectId for `_id`?",
        "Yes! `_id` accepts any unique non-array BSON value such as a UUID string, email slug, or SKU (`{ _id: 'SKU-101', title: 'Mouse' }`). Avoid sequential auto-increment integers on sharded clusters if a monotonic write hotspot could hit a single shard."
      ),
      mq(
        10,
        "Practice: Connect with the official Node.js MongoClient and insert a typed BSON document.",
        "Task: Connect to MongoDB, pick `devprep_db`, insert a user document containing an explicit `Date` and `Decimal128` balance, and verify the timestamp stored in `_id`.",
        `// Practice Solution:
import { MongoClient, Decimal128 } from "mongodb";

const client = new MongoClient(process.env.MONGO_URI);
await client.connect();

const users = client.db("devprep_db").collection("users");
const res = await users.insertOne({
  name: "Aarav Sharma",
  email: "aarav@mail.com",
  balance: Decimal128.fromString("2499.50"),
  joinedAt: new Date(),
});

console.log("Inserted ID:", res.insertedId, "Created:", res.insertedId.getTimestamp());`
      ),
    ]
  ),
  makeMongoTopic(
    2,
    "mongodb-crud-operations",
    "CRUD Operations (insert, find, update, delete)",
    "Beginner",
    ["crud", "insert", "update", "delete", "operators"],
    [
      mq(
        11,
        "How do `insertOne()` and `insertMany()` work (including `ordered: false`)?",
        "`insertOne()` inserts a single document and returns `{ acknowledged, insertedId }`. `insertMany()` inserts an array of documents in one batch: by default `ordered: true` stops immediately on the first duplicate-key error; setting `{ ordered: false }` inserts all valid documents and reports only the failed ones.",
        `const users = db.collection("users");

await users.insertOne({ name: "Priya", role: "admin" });

await users.insertMany(
  [
    { _id: "u2", name: "Rohan", role: "user" },
    { _id: "u3", name: "Neha", role: "user" },
  ],
  { ordered: false }
);`
      ),
      mq(
        12,
        "How do `find()`, `findOne()`, and Projections work?",
        "`findOne(filter, options)` returns the first matching document (or `null`), whereas `find(filter)` returns a lazy **Cursor** you iterate or convert with `.toArray()`. Use `projection` (`1` include, `0` exclude) to omit sensitive fields like `passwordHash` or large blobs (`_id` is included by default unless `_id: 0`).",
        `// Return cursor -> array with only name and email (excluding _id)
const activeUsers = await db
  .collection("users")
  .find({ isActive: true }, { projection: { _id: 0, name: 1, email: 1 } })
  .toArray();`
      ),
      mq(
        13,
        "What is the difference between `updateOne()`, `updateMany()`, and `replaceOne()`?",
        "`updateOne` and `updateMany` modify specific fields using update operators (`$set`, `$inc`), preserving untouched fields. `replaceOne` replaces the ENTIRE document body (except `_id`) with a new object—if you omit existing fields during `replaceOne`, they are deleted!",
        {
          headers: ["Method", "Scope", "Requires Update Operators ($set)?", "Untouched Fields"],
          rows: [
            ["updateOne()", "First matching doc", "Yes", "Preserved"],
            ["updateMany()", "All matching docs", "Yes", "Preserved"],
            ["replaceOne()", "First matching doc", "No (takes replacement document)", "Removed unless included"],
          ],
        }
      ),
      mq(
        14,
        "What are the key Field Update Operators (`$set`, `$unset`, `$inc`, `$mul`, `$rename`)?",
        "Field operators modify documents atomically on the server without race conditions: `$set` assigns values, `$unset` deletes a field, `$inc` atomically adds/subtracts numbers (safe under concurrency!), `$mul` multiplies, and `$rename` renames a key.",
        `// Atomic view increment + status update
await db.collection("posts").updateOne(
  { _id: postId },
  {
    $inc: { views: 1 },
    $set: { lastViewedAt: new Date() },
    $unset: { tempDraftNote: "" },
  }
);`
      ),
      mq(
        15,
        "How do Array Update Operators (`$push`, `$addToSet`, `$pull`, `$pop`) work?",
        "`$push` appends an element to an array (use `$each` to append multiple). `$addToSet` acts like a Set—it inserts ONLY if the value is not already in the array. `$pull` removes all elements matching a condition, and `$pop` removes the first (`-1`) or last (`1`) item.",
        `// Add tag only if missing, and remove 'draft' tag
await db.collection("articles").updateOne(
  { _id: articleId },
  { $addToSet: { tags: "mongodb" } }
);

await db.collection("articles").updateOne(
  { _id: articleId },
  { $pull: { tags: "draft" } }
);`
      ),
      mq(
        16,
        "How do you update a specific element inside an array of objects (`$` and `arrayFilters`)?",
        "Match an array item in the filter and use positional `$` to update the FIRST matching array item, or use `$[elem]` with `arrayFilters` to update ALL matching elements in the array cleanly.",
        `// Update quantity of item with productId = 'p10' inside order items array
await db.collection("orders").updateOne(
  { _id: orderId, "items.productId": "p10" },
  { $set: { "items.$.quantity": 3 } }
);

// Update ALL items where price < 100 using arrayFilters
await db.collection("orders").updateOne(
  { _id: orderId },
  { $inc: { "items.$[item].discount": 5 } },
  { arrayFilters: [{ "item.price": { $lt: 100 } }] }
);`
      ),
      mq(
        17,
        "How do Upsert (`{ upsert: true }`) and `$setOnInsert` work?",
        "Passing `{ upsert: true }` to `updateOne` updates the document if found, or inserts a brand-new document combining the filter and update operators if missing. Fields wrapped in `$setOnInsert` apply ONLY when a new document is inserted (e.g., `createdAt`), never on updates.",
        `await db.collection("pageViews").updateOne(
  { slug: "/sql-guide", day: "2026-12-14" },
  {
    $inc: { hits: 1 },
    $setOnInsert: { createdAt: new Date() },
  },
  { upsert: true }
);`
      ),
      mq(
        18,
        "How does `findOneAndUpdate()` work (`returnDocument: 'after'`)?",
        "Normal `updateOne()` returns only `{ matchedCount, modifiedCount }`. When you need the actual document back atomically (for instance, claiming the next queued job or returning the updated cart), use `findOneAndUpdate()` with `{ returnDocument: 'after' }` (or `{ new: true }` in Mongoose).",
        `const claimedJob = await db.collection("jobs").findOneAndUpdate(
  { status: "queued" },
  { $set: { status: "processing", startedAt: new Date() } },
  { sort: { createdAt: 1 }, returnDocument: "after" }
);`
      ),
      mq(
        19,
        "How do `deleteOne()`, `deleteMany()`, and `bulkWrite()` work?",
        "`deleteOne(filter)` removes at most one matching document; `deleteMany(filter)` removes all matches (passing `{}` empties the whole collection). `bulkWrite()` sends multiple mixed `insertOne`, `updateOne`, and `deleteOne` operations in a single network round trip.",
        `await db.collection("sessions").deleteMany({
  expiresAt: { $lt: new Date() },
});

await db.collection("products").bulkWrite([
  { updateOne: { filter: { sku: "A1" }, update: { $inc: { stock: -1 } } } },
  { deleteOne: { filter: { sku: "OLD-9" } } },
]);`
      ),
      mq(
        20,
        "Practice: Deduct product stock safely in one atomic MongoDB update.",
        "Task: Deduct `qty = 2` from a product only if `stock >= 2`, returning the updated document or throwing an error if out of stock.",
        `// Practice Solution:
const updatedProduct = await db.collection("products").findOneAndUpdate(
  { sku: "KB-01", stock: { $gte: 2 } },
  { $inc: { stock: -2 } },
  { returnDocument: "after" }
);

if (!updatedProduct) {
  throw new Error("Insufficient stock or product not found");
}`
      ),
    ]
  ),
];
