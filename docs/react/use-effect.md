# useEffect

> **Subject:** React | **Difficulty:** Intermediate | **Tags:** `hooks`, `useEffect`, `side-effects`, `lifecycle`

## 1. Definition

`useEffect` is a React Hook that lets a component synchronize with external systems—such as fetching API data, setting up subscriptions, timers, or manually updating `document.title`—after React commits to the DOM.

---

## 2. Why Do We Need It?

Component rendering must stay pure. Side effects (network calls, event listeners, timers) should not run arbitrarily during render. `useEffect` runs after render and supports cleanup to prevent memory leaks.

---

## 3. How Does It Work?

`useEffect(setup, dependencies?)` behavior depends on the dependency array:
- **No dependency array:** Runs after **every** render.
- **Empty array `[]`:** Runs **once** after the initial mount (and cleans up on unmount).
- **With dependencies `[a, b]`:** Runs on mount and whenever `a` or `b` changes (via `Object.is`).

---

## 4. Practical Code Example

```jsx
import { useEffect, useState } from "react";

export default function TopicViewer({ topicId }) {
  const [content, setContent] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadTopic() {
      try {
        const res = await fetch(`/api/topics/${topicId}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setContent(data.body);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error(err);
        }
      }
    }

    loadTopic();

    // Cleanup aborts stale in-flight requests if topicId changes or unmounts
    return () => controller.abort();
  }, [topicId]);

  return <article>{content}</article>;
}
```

---

## 5. Common Mistakes

- **Omitting dependencies from the array:** Causes stale closures or missed updates.
- **Forgetting cleanup for `setInterval` or `addEventListener`:** Causes memory leaks and duplicate listeners.
- **Using `useEffect` for derived state:** If you can compute a value from props/state during render, compute it directly instead of storing it in state + `useEffect`.

---

## 6. Related Concepts

- [useState](./use-state.md)
- [Closures](../javascript/closures.md)

---

## 7. Interview Questions

### Beginner

**Q1: What does the empty dependency array `[]` mean in `useEffect`?**

**Answer:** It tells React to run the effect only once after the component mounts, and run its cleanup function (if returned) when the component unmounts.

### Intermediate

**Q2: Why is the cleanup function in `useEffect` important?**

**Answer:** React runs the cleanup function before re-running the effect with new dependencies and when the component unmounts. This prevents memory leaks, stale timers, duplicate event listeners, and race conditions in async fetches.

### Advanced

**Q3: Why does React 18+ Strict Mode run `useEffect` twice in development?**

**Answer:** Strict Mode intentionally mounts, unmounts, and remounts components in development to surface missing cleanup logic and ensure effects are resilient to remounting.

---

## 8. Quick Revision

- `useEffect` is for synchronizing with external systems, not transforming data for rendering.
- Always clean up subscriptions, timers, and abortable fetches.

---

## 9. References

- [React Docs: useEffect](https://react.dev/reference/react/useEffect)
