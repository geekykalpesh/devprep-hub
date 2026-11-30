export const mongodbTopics = [
  {
    id: "mongo-what-is",
    subjectId: "mongodb",
    title: "What is MongoDB?",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["mongodb", "nosql", "bson"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "SQL is like a strict spreadsheet where every row needs the same columns. MongoDB is like a folder of JSON folders—each document can hold nested arrays and objects directly.",
    interviewPitch:
      "MongoDB is a NoSQL document database storing JSON-like records encoded internally as BSON. It maps naturally to JavaScript objects, supports flexible schemas, and scales horizontally via sharding.",
    definition:
      "MongoDB is a distributed document-oriented database using BSON (Binary JSON).",
    whyItMatters:
      "Reduces impedance mismatch in Node/JS backends and avoids heavy multi-table joins for nested data.",
    flowSteps: [
      "Database",
      "Collection (like Table)",
      "Document (BSON, max 16 MB)",
      "_id Primary Key",
    ],
    codeExample: {
      title: "Insert & Query with MongoDB Driver",
      language: "javascript",
      code: `const users = db.collection("users");
await users.insertOne({ name: "Kartik", skills: ["React", "Node"] });
const user = await users.findOne({ name: "Kartik" });`,
    },
    codeWalkthrough: [
      "Arrays like `skills` are stored natively inside the document without a junction table.",
    ],
    commonMistakes: [
      "Thinking 'schemaless' means no schema planning—bad document design still hurts performance.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What format does MongoDB store documents in?",
        answer: "BSON (Binary JSON), which adds types like `ObjectId`, `Date`, and binary data.",
      },
      {
        difficulty: "Intermediate",
        question: "When would you pick SQL (PostgreSQL) over MongoDB?",
        answer: "When data is highly relational with complex joins, strict normalization, or multi-row financial ACID workloads.",
      },
      {
        difficulty: "Advanced",
        question: "Does MongoDB support ACID transactions?",
        answer: "Yes—single-document writes are atomic by default, and multi-document ACID transactions are supported on replica sets and sharded clusters.",
      },
    ],
  },
  {
    id: "mongo-collections",
    subjectId: "mongodb",
    title: "Collections, Documents & ObjectId",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["collections", "documents", "objectid"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "A Collection is a filing cabinet drawer, a Document is one folder inside it (up to 16 MB), and `_id` (`ObjectId`) is its unique stamped barcode containing the creation timestamp.",
    interviewPitch:
      "Collections group BSON documents (capped at 16 MB each). Every document requires a unique, indexed `_id` field—if omitted, MongoDB generates a 12-byte `ObjectId` embedding a 4-byte timestamp, random bytes, and counter.",
    definition:
      "Documents are key-value BSON records inside Collections, uniquely identified by `_id`.",
    whyItMatters:
      "Understanding `ObjectId` explains natural chronological sorting and the 16 MB document limit.",
    flowSteps: [
      "ObjectId (12 bytes)",
      "4B Timestamp",
      "5B Random Value",
      "3B Counter",
    ],
    codeExample: {
      title: "Document Structure",
      language: "json",
      code: `{
  "_id": "ObjectId('65f1a2b3c4d5e6f7a8b9c0d1')",
  "title": "Closures",
  "tags": ["scope", "functions"]
}`,
    },
    codeWalkthrough: [
      "`_id` is automatically indexed and immutable once inserted.",
    ],
    commonMistakes: [
      "Trying to store >16 MB files inside a document—use GridFS or S3 instead.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What is the _id field?",
        answer: "The mandatory, uniquely indexed primary key on every MongoDB document.",
      },
      {
        difficulty: "Intermediate",
        question: "What is the max BSON document size?",
        answer: "16 MB.",
      },
      {
        difficulty: "Advanced",
        question: "Can documents in one collection have different fields?",
        answer: "Yes, unless you attach a `$jsonSchema` validation rule to the collection.",
      },
    ],
  },
  {
    id: "mongo-schema",
    subjectId: "mongodb",
    title: "Schema Design: Embed vs Reference",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["schema-design", "embedding", "referencing"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "Keep your passport and boarding pass in the **same pocket (Embed)** if you always show them together. Keep a library of 10,000 books in a **catalog with IDs (Reference)**.",
    interviewPitch:
      "MongoDB schema design follows one rule: data accessed together should be stored together. Embed for one-to-few relationships read together; reference by `_id` for unbounded one-to-many or many-to-many relationships.",
    definition:
      "Modeling relationships via denormalized embedded subdocuments vs normalized `_id` references.",
    whyItMatters:
      "Unbounded embedded arrays hit the 16 MB limit and degrade write performance.",
    flowSteps: [
      "One-to-Few -> Embed",
      "Read together -> Embed",
      "Unbounded Many -> Reference",
      "High-update child -> Reference",
    ],
    codeExample: {
      title: "Embedded vs Referenced",
      language: "javascript",
      code: `// Embedded (One-to-Few)
const user = { _id: "u1", addresses: [{ city: "Pune", type: "home" }] };

// Referenced (Unbounded One-to-Many)
const order = { _id: "o99", userId: "u1", total: 49.99 };`,
    },
    codeWalkthrough: [
      "Orders grow indefinitely, so referencing `userId` keeps the `user` document small.",
    ],
    commonMistakes: [
      "Embedding unbounded comments or logs inside a single Post or User document.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "Embedding vs Referencing?",
        answer: "Embedding nests subdocuments inside the parent; referencing stores only the related `_id` across collections.",
      },
      {
        difficulty: "Intermediate",
        question: "When should you avoid embedding?",
        answer: "When arrays grow without bound, items are updated frequently independently, or data is duplicated heavily.",
      },
      {
        difficulty: "Advanced",
        question: "What is the Subset Pattern?",
        answer: "Embed only the most recent N items (e.g., top 10 reviews) in the main document and store the full history in a separate collection.",
      },
    ],
  },
  {
    id: "mongo-indexing",
    subjectId: "mongodb",
    title: "Indexing & ESR Rule",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["indexing", "btree", "explain", "esr"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "An index is the **alphabetical index at the back of a textbook**—instead of flipping all 800 pages (`COLLSCAN`), you jump straight to page 314 (`IXSCAN`).",
    interviewPitch:
      "MongoDB uses B-tree indexes to turn `O(N)` collection scans (`COLLSCAN`) into `O(log N)` index scans (`IXSCAN`). For compound indexes, we follow the ESR rule—Equality fields first, Sort fields second, Range fields last.",
    definition:
      "Indexes are B-tree data structures that accelerate read queries at the cost of extra RAM and write overhead.",
    whyItMatters:
      "Unindexed queries on millions of documents bring production databases to a crawl.",
    flowSteps: [
      "Compound Index Order (ESR)",
      "1. Equality (=)",
      "2. Sort (.sort())",
      "3. Range ($gt, $lt)",
    ],
    codeExample: {
      title: "Creating & Verifying an Index",
      language: "javascript",
      code: `await db.collection("topics").createIndex({ subject: 1, difficulty: 1 });

const stats = await db
  .collection("topics")
  .find({ subject: "JavaScript", difficulty: "Beginner" })
  .explain("executionStats");`,
    },
    codeWalkthrough: [
      "`.explain('executionStats')` confirms whether MongoDB used `IXSCAN` or `COLLSCAN`.",
    ],
    commonMistakes: [
      "Over-indexing every field—every index slows down `insert`/`update`/`delete`.",
      "Querying only `{ difficulty }` when the compound index is `{ subject: 1, difficulty: 1 }` (breaks prefix rule).",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "COLLSCAN vs IXSCAN?",
        answer: "`COLLSCAN` reads every document; `IXSCAN` uses a B-tree index to jump directly to matching keys.",
      },
      {
        difficulty: "Intermediate",
        question: "What is a Covered Query?",
        answer: "A query where every filtered and projected field lives inside the index, so MongoDB never reads documents from disk.",
      },
      {
        difficulty: "Advanced",
        question: "What is the ESR rule?",
        answer: "Order compound index keys as **E**quality, **S**ort, **R**ange to minimize scanned keys and avoid in-memory sorting.",
      },
    ],
  },
];
