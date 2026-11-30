# Collections and Documents

> **Subject:** MongoDB | **Difficulty:** Beginner | **Tags:** `mongodb`, `collections`, `documents`, `objectid`

## 1. Definition

- **Document:** The basic unit of data in MongoDB—a set of key-value pairs (like a JSON object), up to **16 MB** in size.
- **Collection:** A grouping of MongoDB documents, analogous to a table in relational databases.

---

## 2. Why Do We Need It?

Documents allow nested objects and arrays to live together naturally, eliminating the need to split a single entity across multiple tables when queried together.

---

## 3. How Does It Work?

Every document must have a unique `_id` field (which acts as the primary key). If you omit `_id` on insert, MongoDB automatically generates a 12-byte **`ObjectId`** containing:
- 4-byte timestamp (seconds since Unix epoch)
- 5-byte random value (unique to machine/process)
- 3-byte incrementing counter

---

## 4. Practical Code Example

```javascript
// Example document inside the `topics` collection
{
  "_id": ObjectId("65f1a2b3c4d5e6f7a8b9c0d1"),
  "title": "Closures",
  "subject": "JavaScript",
  "tags": ["scope", "functions"],
  "metadata": {
    "difficulty": "Intermediate",
    "author": "Kartik"
  }
}
```

---

## 5. Common Mistakes

- **Storing huge files (>16 MB) inside a single document:** MongoDB caps BSON documents at 16 MB. Use GridFS or object storage (like S3) for large binaries.

---

## 6. Related Concepts

- [What is MongoDB?](./what-is-mongodb.md)
- [Schema Design](./schema-design.md)

---

## 7. Interview Questions

### Beginner

**Q1: What is the `_id` field in MongoDB?**

**Answer:** `_id` is the mandatory, immutable, uniquely indexed primary key field on every MongoDB document. By default, MongoDB generates an `ObjectId` for it.

### Intermediate

**Q2: What is the maximum size of a single MongoDB document?**

**Answer:** 16 MB (BSON document size limit).

### Advanced

**Q3: Can two documents in the same collection have completely different fields?**

**Answer:** Yes, unless you enforce a JSON Schema validator on the collection. However, in practice, documents in a collection usually share a consistent structure for predictable queries and indexing.

---

## 8. Quick Revision

- Document = BSON record (max 16 MB); Collection = group of documents.
- `_id` is automatically indexed and unique per collection.

---

## 9. References

- [MongoDB Docs: Documents](https://www.mongodb.com/docs/manual/core/document/)
