# Schema Design in MongoDB

> **Subject:** MongoDB | **Difficulty:** Intermediate | **Tags:** `mongodb`, `schema-design`, `embedding`, `referencing`

## 1. Definition

**MongoDB Schema Design** is the practice of structuring documents and relationships (**embedding** vs. **referencing**) based on how your application reads and writes data.

---

## 2. Why Do We Need It?

The golden rule of MongoDB schema design is: **"Data that is accessed together should be stored together."** Choosing correctly between embedding and referencing prevents slow `$lookup` joins and avoids hitting the 16 MB document limit.

---

## 3. Embedding vs. Referencing

| Approach | Best When | Example |
| :--- | :--- | :--- |
| **Embedding (Denormalized)** | One-to-One or One-to-Few; child data is always read with parent | User + Address; Post + small list of Tags |
| **Referencing (Normalized)** | One-to-Many (unbounded) or Many-to-Many; child data is queried independently | User + thousands of Orders; Course + Students |

---

## 4. Practical Code Example

```javascript
// Embedded (One-to-Few)
const userDoc = {
  _id: ObjectId("..."),
  name: "Kalpesh",
  addresses: [
    { city: "Pune", type: "home" }
  ]
};

// Referenced (One-to-Many, unbounded)
const orderDoc = {
  _id: ObjectId("..."),
  userId: ObjectId("..."), // References userDoc._id
  total: 49.99,
};
```

---

## 5. Common Mistakes

- **Unbounded arrays:** Embedding comments or activity logs directly into a `Post` or `User` document can grow past 16 MB and degrade write performance as the document is relocated on disk.

---

## 6. Related Concepts

- [Collections and Documents](./collections-and-documents.md)
- [Indexing](./indexing.md)

---

## 7. Interview Questions

### Beginner

**Q1: What is the difference between embedding and referencing in MongoDB?**

**Answer:** Embedding stores related subdocuments directly inside the parent document. Referencing stores only the `_id` of the related document in a separate collection.

### Intermediate

**Q2: When should you avoid embedding in MongoDB?**

**Answer:** Avoid embedding when the subdocument array can grow without bound (e.g., millions of logs/comments), when child items are frequently updated independently, or when many-to-many relationships cause excessive data duplication.

### Advanced

**Q3: What is the Subset Pattern in MongoDB?**

**Answer:** Instead of embedding *all* 10,000 reviews inside a Product document, you embed only the most recent 10 reviews (the working subset) in the Product document and store the full history in a separate `reviews` collection.

---

## 8. Quick Revision

- Embed for **one-to-few** read together; Reference for **unbounded one-to-many** or **many-to-many**.

---

## 9. References

- [MongoDB Docs: Data Modeling](https://www.mongodb.com/docs/manual/data-modeling/)
