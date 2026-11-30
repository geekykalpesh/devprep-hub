# Closures

> **Subject:** JavaScript | **Difficulty:** Intermediate | **Tags:** `closures`, `lexical-environment`, `functions`

## 1. Definition

A **closure** is a function bundled together with references to its surrounding **lexical environment**. In simple terms, a closure allows an inner function to remember and access variables from an outer function even after the outer function has finished executing.

---

## 2. Why Do We Need It?

Closures enable **data encapsulation (private state)**, **function factories**, **memoization**, and **callbacks/event handlers** that remember context without polluting the global scope.

---

## 3. How Does It Work?

When an outer function runs, it creates a lexical environment for its local variables. Normally, that environment is garbage-collected when the function returns. However, if an inner function references those variables and is returned (or passed as a callback), JavaScript keeps the outer lexical environment alive in memory so the inner function can still read and update it.

---

## 4. Architecture / Diagram

```mermaid
flowchart LR
    Outer["createCounter() returns increment"] --> Env["Preserved Lexical Env: count = 0"]
    Inner["counter()"] -.->|"reads & updates"| Env
```

---

## 5. Practical Code Example

```javascript
function createCounter(initialValue = 0) {
  let count = initialValue; // Private variable

  return {
    increment() {
      count += 1;
      return count;
    },
    getValue() {
      return count;
    },
  };
}

const counter = createCounter(10);
console.log(counter.increment()); // 11
console.log(counter.increment()); // 12
console.log(counter.getValue());  // 12
// count cannot be accessed directly from outside!
```

---

## 6. Real-World Use Cases

- **React Hooks (`useState`):** Hooks rely on closure-like module state and render closures.
- **Debouncing & Throttling:** Remembering the `timerId` across repeated calls.
- **Data Privacy:** Creating private variables before ES2022 `#private` class fields.

---

## 7. Common Mistakes

- **Loop closure bug with `var`:**
  ```javascript
  for (var i = 0; i < 3; i++) {
    setTimeout(() => console.log(i), 100); // Prints 3, 3, 3
  }
  // Fix: use `let i = 0` so each iteration gets its own block-scoped binding
  ```
- **Unintended memory retention:** Holding large objects inside long-lived closures prevents garbage collection.

---

## 8. Related Concepts

- [Scope](./scope.md)
- [Event Loop](./event-loop.md)

---

## 9. Interview Questions

### Beginner

**Q1: What is a closure in JavaScript?**

**Answer:** A closure is formed when a function retains access to variables from its outer lexical scope even after the outer function has returned.

### Intermediate

**Q2: How can you use closures to create private variables?**

**Answer:** Declare variables inside an outer factory function and return inner methods that read or modify them. External code cannot directly access the outer variables, only the returned methods.

### Advanced

**Q3: How do closures interact with React `useEffect` stale state?**

**Answer:** Each React render creates a new function scope. If an effect or callback captures a state variable from an older render and omits it from the dependency array, the closure continues reading the stale value from that earlier render.

---

## 10. Quick Revision

- Every function in JavaScript forms a closure over its lexical environment.
- Closures capture **references** to outer variables, not static snapshots.

---

## 11. References

- [MDN: Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures)
