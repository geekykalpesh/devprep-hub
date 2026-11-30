# What is MongoDB?

> **Subject:** MongoDB | **Difficulty:** Beginner | **Tags:** `mongodb`, `nosql`, `database`, `bson`

## 1. Definition

**MongoDB** is a popular open-source **NoSQL document database** that stores data in flexible, JSON-like documents (encoded internally as **BSON** — Binary JSON).

---

## 2. Why Do We Need It?

Traditional relational databases (SQL) require rigid table schemas and expensive joins for nested data. MongoDB lets developers store hierarchical data together in a single document, iterate quickly on evolving schemas, and scale horizontally via sharding.

---

## 3. SQL vs. MongoDB Terminology

| Relational (SQL) | MongoDB |
| :--- | :--- |
| Database | Database |
| Table | Collection |
| Row | Document |
| Column | Field |
| Primary Key | `_id` field |
| Join | Embedded Document or `$lookup` |

---

## 4. Practical Code Example

```javascript
// Inserting and querying a document using the official MongoDB Node.js driver
const users = db.collection("users");

await users.insertOne({
  name: "Kalpesh",
  skills: ["Node.js", "MongoDB", "React"],
  createdAt: new Date(),
});

const user = await users.findOne({ name: "Kalpesh" });
```

---

## 5. Common Mistakes

- **Thinking "schemaless" means "no schema design":** Poorly planned document structures lead to unbounded arrays or slow queries. Good MongoDB schema design is driven by application query patterns.

---

## 6. Related Concepts

- [Collections and Documents](./collections-and-documents.md)
- [Schema Design](./schema-design.md)
- [Indexing](./indexing.md)

---

## 7. Interview Questions

### Beginner

**Q1: What format does MongoDB use internally to store documents?**

**Answer:** **BSON (Binary JSON)**, which extends JSON with additional data types like `ObjectId`, `Date`, `Int32`, and binary data while enabling fast traversal.

### Intermediate

**Q2: When would you choose PostgreSQL (SQL) over MongoDB?**

**Answer:** Choose SQL when your data is highly relational with complex multi-table joins, strict normalized schemas, or heavy multi-row financial transactions. Choose MongoDB when data is naturally hierarchical/document-shaped, schemas evolve rapidly, or horizontal write scaling is a priority.

### Advanced

**Q3: Does MongoDB support ACID transactions?**

**Answer:** Yes. Single-document operations are atomic by default, and since MongoDB 4.0 (replica sets) and 4.2 (sharded clusters), MongoDB supports multi-document ACID transactions—though designing schemas to keep related updates within one document is still preferred for performance.

---

## 8. Quick Revision

- MongoDB stores BSON documents inside collections.
- Single-document writes are atomic; design schemas around access patterns.

---

## 9. References

- [MongoDB Official Documentation](https://www.mongodb.com/docs/manual/)
