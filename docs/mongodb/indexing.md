# Indexing in MongoDB

> **Subject:** MongoDB | **Difficulty:** Intermediate | **Tags:** `mongodb`, `indexing`, `btree`, `performance`, `explain`

## 1. Definition

An **index** is a special data structure (a **B-tree** in MongoDB) that stores a small, sorted portion of a collection's data so MongoDB can locate matching documents without scanning every document in the collection.

---

## 2. Why Do We Need It?

Without an index, MongoDB performs a **Collection Scan (`COLLSCAN`)**, reading every document from start to finish. On millions of documents, this makes queries painfully slow. Indexes turn `O(N)` scans into `O(log N)` lookups.

---

## 3. Common Index Types

- **Single-Field Index:** `{ email: 1 }` (ascending) or `-1` (descending).
- **Compound Index:** `{ subject: 1, difficulty: 1 }` — follows the **ESR rule** (Equality, Sort, Range).
- **Unique Index:** `{ email: 1 }, { unique: true }` — enforces uniqueness.
- **TTL (Time-To-Live) Index:** Automatically deletes documents after a set expiration time (great for sessions/OTPs).
- **Text Index:** Supports keyword search on string fields.

---

## 4. Practical Code Example

```javascript
// Create a compound index
await db.collection("topics").createIndex({ subject: 1, difficulty: 1 });

// Inspect query plan to verify index usage (IXSCAN vs COLLSCAN)
const plan = await db
  .collection("topics")
  .find({ subject: "JavaScript", difficulty: "Beginner" })
  .explain("executionStats");
```

---

## 5. Common Mistakes

- **Over-indexing:** Every index speeds up reads but slows down writes (`insert`, `update`, `delete`) and consumes RAM.
- **Ignoring Compound Index prefix order:** An index on `{ a: 1, b: 1 }` accelerates queries on `{ a }` and `{ a, b }`, but **not** queries on `{ b }` alone.

---

## 6. Related Concepts

- [Schema Design](./schema-design.md)

---

## 7. Interview Questions

### Beginner

**Q1: What is the difference between `COLLSCAN` and `IXSCAN`?**

**Answer:** `COLLSCAN` means MongoDB scanned every document in the collection. `IXSCAN` means MongoDB used an index to jump directly to matching keys.

### Intermediate

**Q2: What is a Covered Query in MongoDB?**

**Answer:** A covered query is a query where all fields in the filter AND all projected returned fields are present in the index itself, so MongoDB answers the query directly from the index without reading documents from disk.

### Advanced

**Q3: What is the ESR rule for compound indexes?**

**Answer:** Order compound index fields as **Equality** fields first, **Sort** fields second, and **Range** fields last (`$gt`, `$lt`, `$in`). This minimizes index keys scanned and avoids in-memory sorting.

---

## 8. Quick Revision

- Indexes speed up reads (`IXSCAN`) at the cost of write overhead and memory.
- Always verify critical queries with `.explain("executionStats")`.

---

## 9. References

- [MongoDB Docs: Indexes](https://www.mongodb.com/docs/manual/indexes/)
