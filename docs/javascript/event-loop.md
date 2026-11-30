# Event Loop (JavaScript)

> **Subject:** JavaScript | **Difficulty:** Intermediate | **Tags:** `event-loop`, `call-stack`, `microtasks`, `macrotasks`

## 1. Definition

The **Event Loop** is the concurrency mechanism in JavaScript that coordinates the **Call Stack**, **Web APIs**, **Microtask Queue**, and **Callback (Task) Queue** so single-threaded JavaScript can handle asynchronous operations without blocking the UI.

---

## 2. Why Do We Need It?

JavaScript executes code on a single main thread. If network requests or timers blocked that thread, the entire browser tab would freeze. The Event Loop delegates slow I/O to browser/runtime APIs and schedules their callbacks cleanly once the Call Stack is empty.

---

## 3. How Does It Work?

1. Synchronous code runs on the **Call Stack** (LIFO).
2. Async APIs (`fetch`, `setTimeout`, DOM events) are handed off to the browser's **Web APIs**.
3. When ready:
   - Promise callbacks (`.then`, `.catch`, `queueMicrotask`) go into the **Microtask Queue**.
   - Timer/DOM callbacks (`setTimeout`, `setInterval`) go into the **Task (Macrotask) Queue**.
4. Whenever the **Call Stack** becomes empty, the Event Loop:
   - Drains **all** tasks in the **Microtask Queue** first (including newly queued microtasks).
   - Then picks **one** task from the **Task Queue** (and may allow rendering) before repeating.

---

## 4. Architecture / Diagram

```mermaid
flowchart LR
    CS["Call Stack"] -->|"Empty"| EL{"Event Loop"}
    EL -->|"1. Drain all"| MQ["Microtask Queue (Promises)"]
    EL -->|"2. Take one"| TQ["Task Queue (setTimeout, Events)"]
    MQ --> CS
    TQ --> CS
```

---

## 5. Practical Code Example

```javascript
console.log("1: Sync start");

setTimeout(() => {
  console.log("2: setTimeout (Task Queue)");
}, 0);

Promise.resolve().then(() => {
  console.log("3: Promise.then (Microtask Queue)");
});

console.log("4: Sync end");

// Output order:
// 1: Sync start
// 4: Sync end
// 3: Promise.then (Microtask Queue)
// 2: setTimeout (Task Queue)
```

---

## 6. Common Mistakes

- **Assuming `setTimeout(fn, 0)` runs immediately:** It waits for synchronous code AND all pending microtasks to finish, plus a minimum timer clamp.
- **Starving the Event Loop with recursive microtasks:** Infinite `Promise.resolve().then(...)` prevents rendering and macrotasks from ever running.

---

## 7. Related Concepts

- [Promises](./promises.md)
- [Node.js Event Loop](../nodejs/event-loop.md)

---

## 8. Interview Questions

### Beginner

**Q1: Why is JavaScript called single-threaded if it can run async code?**

**Answer:** JavaScript has only one Call Stack and executes one JS statement at a time, while the host environment (browser or Node.js) handles async I/O in the background and queues callbacks for the Event Loop.

### Intermediate

**Q2: Which runs first after synchronous code finishes: `setTimeout(..., 0)` or `Promise.resolve().then(...)`?**

**Answer:** `Promise.resolve().then(...)` runs first because the Event Loop drains the entire Microtask Queue before taking the next task from the Task (Macrotask) Queue.

### Advanced

**Q3: How can a long-running synchronous loop freeze browser rendering?**

**Answer:** Browser repaints happen between tasks when the Call Stack is empty and microtasks are drained. A heavy synchronous `while` or `for` loop keeps the Call Stack busy, blocking both event handlers and UI repaints.

---

## 9. Quick Revision

- Order of execution: **Sync Call Stack → All Microtasks → One Macrotask → Repeat**.

---

## 10. References

- [MDN: The Event Loop](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop)
