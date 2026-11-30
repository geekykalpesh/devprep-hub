# Props and State

> **Subject:** React | **Difficulty:** Beginner | **Tags:** `props`, `state`, `data-flow`, `components`

## 1. Definition

- **Props (Properties):** Read-only inputs passed from a parent component to a child component.
- **State:** Mutable, component-owned data managed internally that triggers a re-render when updated.

---

## 2. Why Do We Need It?

Props make components reusable and configurable (like function arguments), while State makes components interactive over time (like a form input, modal toggle, or fetched data).

---

## 3. Comparison: Props vs. State

| Feature | Props | State |
| :--- | :--- | :--- |
| **Ownership** | Passed from parent | Owned by the component |
| **Mutability** | Read-only (immutable in child) | Updated via setter (`setState`) |
| **Triggers Re-render?** | Yes, when parent passes new props | Yes, when updated via setter |

---

## 4. Practical Code Example

```jsx
import { useState } from "react";

// Child receives `label` and `onToggle` via props
function BookmarkButton({ isBookmarked, onToggle }) {
  return (
    <button onClick={onToggle}>
      {isBookmarked ? "Bookmarked ★" : "Bookmark ☆"}
    </button>
  );
}

// Parent owns `bookmarked` state
export default function TopicHeader() {
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <BookmarkButton
      isBookmarked={bookmarked}
      onToggle={() => setBookmarked((prev) => !prev)}
    />
  );
}
```

---

## 5. Common Mistakes

- **Mutating props inside a child component:** Never modify `props.user.name = "..."`; treat props as strictly read-only.
- **Duplicating props into state unnecessarily:** Only copy props to state if you intentionally need an independent local draft; otherwise derive values directly during render.

---

## 6. Related Concepts

- [useState](./use-state.md)
- [useEffect](./use-effect.md)

---

## 7. Interview Questions

### Beginner

**Q1: What is the main difference between props and state?**

**Answer:** Props are passed into a component from its parent and cannot be modified by the receiving component. State is managed inside the component itself and can change over time via state setters.

### Intermediate

**Q2: What does "lifting state up" mean in React?**

**Answer:** When two sibling components need to share or sync the same state, you move that state to their closest common parent component and pass the value and update handler down as props.

### Advanced

**Q3: What is prop drilling and how can you avoid it?**

**Answer:** Prop drilling happens when props are passed through multiple intermediate components that don't need them just to reach a deeply nested child. It can be avoided with Component Composition (`children`), React Context, or state management libraries.

---

## 8. Quick Revision

- Props = external, read-only inputs.
- State = internal, updatable memory that triggers re-renders.

---

## 9. References

- [React Docs: Passing Props to a Component](https://react.dev/learn/passing-props-to-a-component)
