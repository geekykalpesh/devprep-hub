import { makeMongoTopic, mq } from "./helper.js";

export const mongoPart2QueriesModeling = [
  makeMongoTopic(
    3,
    "mongodb-query-operators-pagination",
    "Query Operators, Sorting & Pagination",
    "Beginner",
    ["queries", "operators", "elemMatch", "pagination", "cursor"],
    [
      mq(
        21,
        "What are MongoDB Comparison Operators (`$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`, `$in`, `$nin`)?",
        "Comparison operators live inside filter objects keyed by field name. `$in` matches any value in an array (like SQL `IN`), while `$nin` excludes listed values.",
        `const orders = await db.collection("orders").find({
  status: { $in: ["paid", "shipped"] },
  amount: { $gte: 1000, $lte: 5000 },
  custId: { $ne: "test_user" },
}).toArray();`
      ),
      mq(
        22,
        "How do Logical Operators (`$and`, `$or`, `$not`, `$nor`) work?",
        "Comma-separated fields inside a filter implicitly combine with `AND`. Use explicit `$or: [...]` when matching alternative fields, or explicit `$and: [...]` when combining two separate rules on the same field or nested `$or` blocks.",
        `const users = await db.collection("users").find({
  isActive: true,
  $or: [
    { role: "admin" },
    { plan: "pro", credits: { $gt: 0 } },
  ],
}).toArray();`
      ),
      mq(
        23,
        "What is the difference between `{ field: null }`, `{ field: { $exists: false } }`, and `$type`?",
        "Watch out: `{ phone: null }` matches BOTH documents where `phone` is explicitly `null` AND documents where the `phone` key does not exist at all! Use `{ phone: { $exists: true, $ne: null } }` for non-null existing values, or `{ phone: { $type: 'string' } }` to match by BSON type.",
        `// Only docs where 'phone' key actually exists AND has a BSON string value
const verified = await db.collection("users").find({
  phone: { $exists: true, $type: "string" },
}).toArray();`
      ),
      mq(
        24,
        "How do you query nested subdocuments cleanly using Dot Notation?",
        "Use quoted dot notation (`'address.city'`) in filters and updates to drill into embedded objects. Always wrap dotted field names in quotes inside JavaScript objects.",
        `const puneUsers = await db.collection("users").find({
  "address.city": "Pune",
  "address.zip": { $exists: true },
}).toArray();`
      ),
      mq(
        25,
        "Why is `$elemMatch` critical when querying an array of embedded objects?",
        "Without `$elemMatch`, multiple conditions on an array of objects can match DIFFERENT array elements independently! `$elemMatch` ensures ALL conditions are satisfied by the SAME single element inside the array.",
        `// WRONG: matches if item[0] is 'Laptop' AND item[1] has qty >= 2
// db.orders.find({ "items.product": "Laptop", "items.qty": { $gte: 2 } })

// RIGHT: single item element must be BOTH 'Laptop' AND qty >= 2
const matchedOrders = await db.collection("orders").find({
  items: { $elemMatch: { product: "Laptop", qty: { $gte: 2 } } },
}).toArray();`
      ),
      mq(
        26,
        "How do `$all` and `$size` filter arrays?",
        "`$all` matches arrays containing EVERY listed value (regardless of order or extra items), while `$size` matches arrays with an exact element count (note: `$size` cannot directly take range `$gt`, so store a counter field like `itemsCount` if you need range queries on array length).",
        `// Articles having BOTH 'react' and 'hooks' tags, and exact 3 tags
const posts = await db.collection("articles").find({
  tags: { $all: ["react", "hooks"], $size: 3 },
}).toArray();`
      ),
      mq(
        27,
        "How does `$regex` search work and why do anchored prefixes (`^abc`) matter?",
        "`$regex` matches patterns like SQL `LIKE`/`ILIKE`. Unanchored regex (`{ name: { $regex: 'dev', $options: 'i' } }`) forces a full collection scan (`COLLSCAN`), whereas a case-sensitive anchored prefix (`/^dev/`) can use a B-tree index! For full-text search across paragraphs, use a `text` index (`$text`) or Atlas Search.",
        `// Fast prefix regex (can utilize index on 'email')
const corpUsers = await db.collection("users").find({
  email: { $regex: "^kartik" },
}).toArray();`
      ),
      mq(
        28,
        "What is the difference between `skip`/`limit` pagination and Cursor (Keyset) pagination?",
        "`.skip(offset).limit(pageSize)` makes MongoDB walk and discard `offset` documents on every deep page, slowing down linearly. Cursor pagination filters directly from the last seen indexed value (`{ _id: { $lt: lastId } }`) plus `.sort({ _id: -1 }).limit(pageSize)` so every page stays `O(log N)` fast.",
        `// Keyset / Cursor pagination (newest first)
const pageSize = 20;
const query = lastSeenId ? { _id: { $lt: lastSeenId } } : {};

const docs = await db
  .collection("posts")
  .find(query)
  .sort({ _id: -1 })
  .limit(pageSize)
  .toArray();`
      ),
      mq(
        29,
        "What is the difference between `countDocuments()` and `estimatedDocumentCount()`?",
        "`countDocuments(filter)` performs an exact filtered count using indexes or scans, whereas `estimatedDocumentCount()` reads collection metadata in `O(1)` instant time—always use `estimatedDocumentCount()` when you just need total collection size with no filter!"
      ),
      mq(
        30,
        "Practice: Query orders containing a specific item and paginate results smoothly.",
        "Task: Find paid orders where at least one item has `category: 'electronics'` AND `price > 500`, sorted newest first, returning only `_id`, `total`, `createdAt` using cursor pagination (`lastId`).",
        `// Practice Solution:
const filter = {
  status: "paid",
  items: { $elemMatch: { category: "electronics", price: { $gt: 500 } } },
  ...(lastId ? { _id: { $lt: lastId } } : {}),
};

const results = await db
  .collection("orders")
  .find(filter, { projection: { total: 1, createdAt: 1 } })
  .sort({ _id: -1 })
  .limit(15)
  .toArray();`
      ),
    ]
  ),
  makeMongoTopic(
    4,
    "mongodb-schema-design-patterns",
    "Schema Design & Data Modeling Patterns",
    "Intermediate",
    ["schema-design", "embedding", "referencing", "patterns"],
    [
      mq(
        31,
        "What is the golden rule of MongoDB Schema Design?",
        "**Data that is accessed together should be stored together.** Unlike SQL normalization (which designs around eliminating duplication first regardless of queries), MongoDB schema design starts from your application's most frequent read and write patterns."
      ),
      mq(
        32,
        "When should you Embed subdocuments vs Reference `_id`s across collections?",
        "Embed for `1:1` and `1:Few` relationships always read together; reference by `_id` when child arrays are unbounded (`1:Many` / `1:Squillions`), heavily duplicated across parents with frequent updates, or queried independently.",
        {
          headers: ["Factor", "Embed (Denormalized)", "Reference (_id Link)"],
          rows: [
            ["Relationship Scale", "One-to-One or One-to-Few (< ~100 items)", "One-to-Many (unbounded) or Many-to-Many"],
            ["Read Pattern", "Parent + children always loaded together", "Children loaded separately or paginated"],
            ["Update Pattern", "Rarely updated independently", "Updated frequently by multiple entities"],
            ["Document Size Risk", "Must stay well under 16 MB", "Parent stays small & constant size"],
          ],
        },
        `// Embedded 1:Few (addresses belong only to this user)
const userDoc = {
  _id: "u1",
  name: "Sneha",
  addresses: [{ label: "Home", city: "Bengaluru" }],
};

// Referenced 1:Squillions (logs grow indefinitely)
const logDoc = { _id: "log_991", userId: "u1", action: "LOGIN", at: new Date() };`
      ),
      mq(
        33,
        "Why are Unbounded Embedded Arrays a major MongoDB anti-pattern?",
        "If you embed every comment, sensor log, or order inside a parent document, the array grows forever: eventually it hits the **16 MB document limit**, forces MongoDB to reallocate and move growing documents on disk (write amplification), and bloats RAM cache."
      ),
      mq(
        34,
        "How do you model One-to-One, One-to-Many, and Many-to-Many in MongoDB?",
        "For `1:1`, embed directly unless one side is huge/rarely read. For `1:Few`, embed an array on the parent; for `1:Many` (e.g., Blog -> thousands of Comments), store `postId` on the child (`comments` collection). For `M:N` (e.g., Students <-> Courses), store an array of `courseIds` on the smaller/bounded side or a dedicated `enrollments` collection if extra fields like `grade` exist."
      ),
      mq(
        35,
        "What is the Subset Pattern?",
        "The **Subset Pattern** solves huge arrays without sacrificing single-query page loads: store only the most recent or most-viewed `N` items (e.g., the top 5 latest reviews) embedded directly inside the `product` document, and store the full archive of 50,000 reviews in a separate `reviews` collection."
      ),
      mq(
        36,
        "What is the Extended Reference Pattern?",
        "Instead of running expensive `$lookup` joins on every product/order page just to display the customer's name, copy the frequently displayed immutable/rarely-changing fields (like `customerName` and `customerEmail`) alongside `customerId` right inside the `order` document—duplicating small read fields to keep reads single-collection fast."
      ),
      mq(
        37,
        "What is the Computed Pattern?",
        "If thousands of users view a product page showing `reviewCount` and `avgRating`, running an aggregation over all reviews on every page load wastes CPU. With the **Computed Pattern**, store `reviewCount` and `ratingSum` directly on the `product` document and update them atomically (`$inc`) whenever a review is posted."
      ),
      mq(
        38,
        "What is the Bucket Pattern and when is it useful?",
        "For IoT sensors or chat apps generating millions of tiny events, storing one document per tick creates massive index overhead. The **Bucket Pattern** groups ~100 measurements (or 1 hour of readings) into an array inside a single bucket document (`{ sensorId, hour, readings: [...], count }`), shrinking index size dramatically."
      ),
      mq(
        39,
        "What are the Outlier Pattern and Schema Versioning Pattern?",
        "The **Outlier Pattern** handles rare extreme documents (like a celebrity post with 1M likes while normal posts have 20) by setting `{ hasOverflow: true }` and storing overflow items in extra linked docs instead of redesigning the entire system. **Schema Versioning** adds `{ schemaVersion: 2 }` to documents so app code can migrate legacy document shapes lazily on read without downtime."
      ),
      mq(
        40,
        "Practice: Design a MongoDB Product + Order + Review document structure.",
        "Task: Combine Embedding, Extended Reference, Computed, and Subset patterns so a Product page loads in 1 query and Orders retain historical product titles/prices.",
        `// Practice Solution:
// 1. 'products' collection (Subset + Computed patterns)
const product = {
  _id: "prod_1",
  title: "Mechanical Keyboard",
  price: 4999,
  ratingAvg: 4.8,       // Computed pattern
  reviewCount: 420,
  recentReviews: [      // Subset pattern (latest 3 reviews only)
    { user: "Karan", rating: 5, text: "Great tactile switches!" },
  ],
};

// 2. 'orders' collection (Extended Reference pattern - snapshot at purchase time)
const order = {
  _id: "ord_501",
  userId: "user_9",
  customerName: "Kartik", // Extended reference
  items: [
    { productId: "prod_1", title: "Mechanical Keyboard", unitPrice: 4999, qty: 1 },
  ],
  total: 4999,
  createdAt: new Date(),
};`
      ),
    ]
  ),
];
