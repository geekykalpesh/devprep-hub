# Virtual DOM

> **Subject:** React | **Difficulty:** Intermediate | **Tags:** `virtual-dom`, `reconciliation`, `fiber`, `keys`

## 1. Definition

The **Virtual DOM (VDOM)** is a lightweight, in-memory JavaScript object representation of the real browser DOM that React uses to compute minimal UI updates.

---

## 2. Why Do We Need It?

Directly querying and mutating the real browser DOM repeatedly is slow because it can trigger expensive layout recalculations and repaints. Computing differences in plain JavaScript objects first allows React to batch and apply only the necessary DOM mutations.

---

## 3. How Does It Work?

1. **Render:** Components return a tree of React elements (Virtual DOM).
2. **Diffing (Reconciliation):** When state changes, React creates a new VDOM tree and compares it with the previous tree using heuristics:
   - Elements of **different types** (e.g., `<div>` → `<span>`) tear down the old subtree and build a new one.
   - Elements of the **same type** keep the DOM node and update only changed attributes/props.
   - Lists use the `key` prop to match items across renders without recreating unchanged nodes.
3. **Commit:** React applies the minimal diff to the real DOM.

---

## 4. Architecture / Diagram

```mermaid
flowchart LR
    State["State Change"] --> NewVDOM["New Virtual DOM"]
    NewVDOM --> Diff["Reconciliation (Diffing)"]
    OldVDOM["Previous Virtual DOM"] --> Diff
    Diff --> RealDOM["Minimal Real DOM Updates"]
```

---

## 5. Practical Code Example

```jsx
function TopicList({ topics }) {
  return (
    <ul>
      {topics.map((topic) => (
        // Stable key lets React track items accurately on reorder/insert
        <li key={topic.id}>{topic.title}</li>
      ))}
    </ul>
  );
}
```

---

## 6. Common Mistakes

- **Using array `index` as `key` in dynamic lists:** Inserting or reordering items shifts indices, causing React to reuse wrong component state or DOM inputs.

---

## 7. Related Concepts

- [JSX](./jsx.md)
- [Props and State](./props-and-state.md)

---

## 8. Interview Questions

### Beginner

**Q1: What is the Virtual DOM?**

**Answer:** It is an in-memory JavaScript tree mirroring the real DOM structure that React uses to determine what changed before updating the browser DOM.

### Intermediate

**Q2: Why are `key` props important in React lists?**

**Answer:** Keys give each list element a stable identity across renders so React's diffing algorithm can detect insertions, deletions, and reorders instead of unnecessarily destroying and recreating DOM nodes.

### Advanced

**Q3: What is React Fiber?**

**Answer:** Fiber is React's reconciliation engine (introduced in React 16) that breaks rendering work into incremental units ("fibers"), allowing React to pause, prioritize, and resume rendering for smoother UI responsiveness.

---

## 9. Quick Revision

- VDOM = JS representation of DOM; Reconciliation = Diffing; Commit = Real DOM update.
- Always use unique, stable IDs as `key` props.

---

## 10. References

- [React Docs: Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state)
