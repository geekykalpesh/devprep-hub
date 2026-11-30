# useState

> **Subject:** React | **Difficulty:** Beginner | **Tags:** `hooks`, `useState`, `state`, `immutability`

## 1. Definition

`useState` is a React Hook that lets functional components declare and update local state variables across re-renders.

---

## 2. Why Do We Need It?

Regular local variables inside a function component reset on every render and do not tell React to update the UI. `useState` preserves values between renders and schedules a re-render when the setter is called.

---

## 3. Syntax

```jsx
const [state, setState] = useState(initialValue);
```

---

## 4. Practical Code Example

```jsx
import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);
  const [items, setItems] = useState(["Closures", "Promises"]);

  const incrementTwice = () => {
    // Functional updater ensures both updates read the latest state
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
  };

  const addItem = (topic) => {
    // Always create a new array instead of mutating with .push()
    setItems((prev) => [...prev, topic]);
  };

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={incrementTwice}>+2</button>
      <button onClick={() => addItem("Event Loop")}>Add Topic</button>
    </div>
  );
}
```

---

## 5. Common Mistakes

- **Mutating arrays/objects directly:** Calling `items.push(x); setItems(items);` keeps the same reference, so React skips re-rendering.
- **Reading state right after calling `setState`:** State updates are asynchronous/batched for the next render, not mutated immediately in the current render.

---

## 6. Related Concepts

- [Props and State](./props-and-state.md)
- [useEffect](./use-effect.md)

---

## 7. Interview Questions

### Beginner

**Q1: What does `useState` return?**

**Answer:** It returns a two-element array: `[currentState, setterFunction]`.

### Intermediate

**Q2: When should you pass a callback function to `setState` (e.g., `setCount(prev => prev + 1)`)?**

**Answer:** Whenever the next state depends on the previous state—especially when multiple updates happen in the same event handler or inside async callbacks—to avoid stale state values.

### Advanced

**Q3: What is lazy initialization in `useState`?**

**Answer:** Passing a function `useState(() => computeExpensiveInitialValue())` ensures the initializer runs only once on the initial mount instead of re-executing on every re-render.

---

## 8. Quick Revision

- Never mutate state directly; always pass a new reference.
- Use functional updaters `setState(prev => ...)` when deriving from previous state.

---

## 9. References

- [React Docs: useState](https://react.dev/reference/react/useState)
