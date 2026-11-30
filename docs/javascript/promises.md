# Promises

> **Subject:** JavaScript | **Difficulty:** Intermediate | **Tags:** `promises`, `async`, `async-await`, `microtasks`

## 1. Definition

A **Promise** is an object representing the eventual completion (or failure) of an asynchronous operation and its resulting value.

---

## 2. Why Do We Need It?

Before Promises, asynchronous operations relied on deeply nested callbacks ("callback hell"), making error handling and sequential/parallel composition difficult. Promises flatten async flows and provide unified `.catch()` error handling, and form the foundation for `async/await`.

---

## 3. How Does It Work?

A Promise is always in one of three states:
1. **`pending`:** Initial state, neither fulfilled nor rejected.
2. **`fulfilled`:** Operation completed successfully (`resolve(value)`).
3. **`rejected`:** Operation failed (`reject(error)`).

Once settled (`fulfilled` or `rejected`), a Promise's state is immutable. Reactions attached via `.then()`, `.catch()`, and `.finally()` are queued in the **Microtask Queue**.

---

## 4. Architecture / Diagram

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Fulfilled: resolve(value)
    Pending --> Rejected: reject(error)
```

---

## 5. Practical Code Example

```javascript
function fetchUser(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id <= 0) {
        reject(new Error("Invalid user ID"));
        return;
      }
      resolve({ id, name: "Kalpesh" });
    }, 300);
  });
}

// Using async/await (syntactic sugar over Promises)
async function loadProfile() {
  try {
    const user = await fetchUser(1);
    console.log("Loaded:", user.name);
  } catch (err) {
    console.error("Error:", err.message);
  }
}

loadProfile();
```

---

## 6. Promise Combinators

- `Promise.all(iterable)`: Resolves when **all** succeed; rejects immediately if **any** fails.
- `Promise.allSettled(iterable)`: Waits for **all** to settle and returns status objects (`fulfilled` or `rejected`).
- `Promise.race(iterable)`: Settles as soon as the **first** promise settles (fulfilled or rejected).
- `Promise.any(iterable)`: Resolves as soon as the **first** promise fulfills (ignores rejections unless all reject).

---

## 7. Common Mistakes

- **Forgetting to `return` inside `.then()`:** Breaks chaining and passes `undefined` to the next `.then()`.
- **Sequential `await` for independent requests:** Running two independent `fetch()` calls one after another wastes time; use `Promise.all([req1, req2])`.

---

## 8. Related Concepts

- [Event Loop](./event-loop.md)

---

## 9. Interview Questions

### Beginner

**Q1: What are the three states of a JavaScript Promise?**

**Answer:** `pending`, `fulfilled`, and `rejected`.

### Intermediate

**Q2: What is the difference between `Promise.all` and `Promise.allSettled`?**

**Answer:** `Promise.all` fails fast—if any promise rejects, the entire `Promise.all` rejects immediately. `Promise.allSettled` waits for every promise to finish and returns an array describing each outcome (`{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }`).

### Advanced

**Q3: Are Promise executor functions synchronous or asynchronous?**

**Answer:** The executor function passed to `new Promise((resolve, reject) => { ... })` runs **synchronously** when the Promise is constructed. Only the `.then()` / `.catch()` / `.finally()` callbacks run asynchronously as microtasks.

---

## 10. Quick Revision

- Promises represent future values and are immutable once settled.
- `async/await` is built on top of Promises; always handle rejections with `try/catch` or `.catch()`.

---

## 11. References

- [MDN: Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)
