# Event Loop (Node.js)

> **Subject:** Node.js | **Difficulty:** Intermediate | **Tags:** `nodejs`, `event-loop`, `libuv`, `nextTick`

## 1. Definition

The **Node.js Event Loop** (powered by `libuv`) is a multi-phase loop that processes asynchronous callbacks—timers, I/O events, `setImmediate`, and close handlers—allowing non-blocking concurrency on a single JavaScript thread.

---

## 2. Why Do We Need It?

A server must handle thousands of concurrent database queries, file reads, and HTTP requests without blocking. The Node.js Event Loop schedules callbacks across structured phases so fast operations never wait behind slow I/O.

---

## 3. How Does It Work?

The Event Loop cycles through **6 main phases**:
1. **Timers:** Executes callbacks scheduled by `setTimeout()` and `setInterval()`.
2. **Pending Callbacks:** Executes I/O callbacks deferred to the next loop iteration.
3. **Idle, Prepare:** Internal libuv use.
4. **Poll:** Retrieves new I/O events and executes I/O-related callbacks (e.g., `fs.readFile`, sockets).
5. **Check:** Executes `setImmediate()` callbacks.
6. **Close Callbacks:** Executes close events (e.g., `socket.on('close', ...)`).

Between phases, Node.js drains **Microtasks**:
- `process.nextTick()` queue (runs **before** other microtasks!)
- Promise microtask queue (`.then`, `.catch`, `queueMicrotask`)

---

## 4. Architecture / Diagram

```mermaid
flowchart TD
    T["1. Timers (setTimeout/setInterval)"] --> P["2. Pending Callbacks"]
    P --> Poll["3. Poll (I/O callbacks)"]
    Poll --> Check["4. Check (setImmediate)"]
    Check --> Close["5. Close Callbacks"]
    Close --> T
```

---

## 5. Practical Code Example

```javascript
const fs = require("node:fs");

console.log("1. Start");

setTimeout(() => console.log("2. setTimeout"), 0);
setImmediate(() => console.log("3. setImmediate"));

Promise.resolve().then(() => console.log("4. Promise.then"));
process.nextTick(() => console.log("5. process.nextTick"));

fs.readFile(__filename, () => {
  setTimeout(() => console.log("6. Inner setTimeout"), 0);
  setImmediate(() => console.log("7. Inner setImmediate"));
});

console.log("8. End");
// Top-level order: 1, 8, 5 (nextTick), 4 (Promise), then Timers/Check.
// Inside I/O callback: 7 (setImmediate) always runs before 6 (setTimeout)!
```

---

## 6. Common Mistakes

- **Recursive `process.nextTick()`:** Because `nextTick` drains completely before the loop advances to I/O, recursive `nextTick` calls starve the Event Loop.

---

## 7. Related Concepts

- [What is Node.js?](./what-is-nodejs.md)
- [JavaScript Event Loop](../javascript/event-loop.md)

---

## 8. Interview Questions

### Beginner

**Q1: Which runs first: `process.nextTick()` or `Promise.then()`?**

**Answer:** `process.nextTick()` runs before `Promise.then()` because Node.js drains the `nextTick` queue prior to the Promise microtask queue.

### Intermediate

**Q2: What is the difference between `setTimeout(fn, 0)` and `setImmediate(fn)`?**

**Answer:** `setTimeout(fn, 0)` runs in the **Timers** phase, whereas `setImmediate(fn)` runs in the **Check** phase immediately after the **Poll** phase. At the top level their order can vary, but inside an I/O callback `setImmediate` always runs before `setTimeout(..., 0)`.

### Advanced

**Q3: Why does Node.js warn against overusing `process.nextTick()`?**

**Answer:** `process.nextTick()` runs before the Event Loop proceeds to the next phase (including I/O polling). Excessive or recursive `nextTick` scheduling can starve I/O and timers. `setImmediate()` is usually safer for deferring work.

---

## 9. Quick Revision

- Phases: Timers → Pending → Poll → Check → Close.
- `process.nextTick` > `Promise.then` > Macrotask phases.

---

## 10. References

- [Node.js Docs: The Node.js Event Loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
