# JSX

> **Subject:** React | **Difficulty:** Beginner | **Tags:** `jsx`, `react`, `babel`, `syntax`

## 1. Definition

**JSX (JavaScript XML)** is a syntax extension for JavaScript that lets you write HTML-like markup directly inside JavaScript files for React components.

---

## 2. Why Do We Need It?

Writing `React.createElement(...)` calls by hand for nested UI trees is verbose and hard to read. JSX keeps rendering logic and markup together in a readable format, which build tools (Babel, SWC, Vite) compile into standard JavaScript function calls.

---

## 3. How Does It Work?

JSX is not understood natively by browsers. During the build step, JSX is transformed into `jsx(...)` / `React.createElement(...)` calls that return plain JavaScript objects (React elements).

Key JSX rules:
1. Return a **single root element** (or wrap with a Fragment `<>...</>`).
2. Close all tags (e.g., `<img />`, `<input />`).
3. Use `camelCase` for HTML attributes (`className`, `htmlFor`, `onClick`).
4. Embed JavaScript expressions inside `{ ... }`.

---

## 4. Practical Code Example

```jsx
function TopicBadge({ title, isCompleted }) {
  return (
    <>
      <span className={isCompleted ? "badge done" : "badge"}>
        {title}
      </span>
      {isCompleted && <span> ✓</span>}
    </>
  );
}
```

---

## 5. Common Mistakes

- **Using `if/else` statements directly inside `{ }`:** `{ }` only accepts JavaScript **expressions** (ternary `?:`, `&&`, `.map()`), not statements.
- **Forgetting `key` in `.map()` lists:** Every list item needs a stable, unique `key` prop for React reconciliation.

---

## 6. Related Concepts

- [What is React?](./what-is-react.md)
- [Virtual DOM](./virtual-dom.md)

---

## 7. Interview Questions

### Beginner

**Q1: Can browsers execute JSX directly?**

**Answer:** No. Browsers only understand JavaScript. Build tools like Babel, SWC, or TypeScript transpile JSX into `React.createElement` or `_jsx` function calls.

### Intermediate

**Q2: Why do we use `className` instead of `class` in JSX?**

**Answer:** `class` is a reserved keyword in JavaScript. Since JSX compiles to JavaScript, React uses `className` to map to the DOM element's `className` property.

### Advanced

**Q3: How does JSX protect against Cross-Site Scripting (XSS) by default?**

**Answer:** React escapes any string values embedded in `{expression}` before rendering them to the DOM, preventing raw HTML/script injection unless you explicitly opt into `dangerouslySetInnerHTML`.

---

## 8. Quick Revision

- JSX compiles to JavaScript function calls returning React elements.
- Use `{ }` for expressions, `<>...</>` for Fragments, and `className` instead of `class`.

---

## 9. References

- [React Docs: Writing Markup with JSX](https://react.dev/learn/writing-markup-with-jsx)
