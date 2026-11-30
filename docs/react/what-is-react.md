# What is React?

> **Subject:** React | **Difficulty:** Beginner | **Tags:** `react`, `components`, `ui`, `spa`

## 1. Definition

**React** is a declarative, component-based JavaScript library for building user interfaces. You describe *what* the UI should look like for a given state, and React efficiently updates the DOM when state changes.

---

## 2. Why Do We Need It?

Manipulating the DOM manually with `document.createElement` and `innerHTML` becomes error-prone and hard to maintain as applications grow. React solves this with reusable components, unidirectional data flow, and automatic UI synchronization.

---

## 3. How Does It Work?

1. You build **Components** (JavaScript functions that return JSX).
2. React builds a lightweight in-memory tree (Virtual DOM) from your components.
3. When state or props change, React compares the new tree with the previous one (**reconciliation**) and applies only the minimal necessary DOM updates.

---

## 4. Practical Code Example

```jsx
function WelcomeCard({ name, role }) {
  return (
    <div className="card">
      <h2>Hello, {name}</h2>
      <p>Track: {role}</p>
    </div>
  );
}

export default function App() {
  return <WelcomeCard name="Kartik" role="Frontend Developer" />;
}
```

---

## 5. Common Mistakes

- **Thinking React is a full framework:** React focuses on the UI layer. Routing, global state management, and SSR are handled by companion libraries or frameworks like Next.js.
- **Mutating state directly:** Always replace state immutably so React detects changes and re-renders.

---

## 6. Related Concepts

- [JSX](./jsx.md)
- [Virtual DOM](./virtual-dom.md)
- [Props and State](./props-and-state.md)

---

## 7. Interview Questions

### Beginner

**Q1: What is the difference between a library like React and a framework like Angular or Next.js?**

**Answer:** React is a UI library focused on rendering components and managing component state, leaving routing and data-fetching choices to the developer. A framework like Next.js or Angular provides built-in routing, build conventions, and full-stack architecture out of the box.

### Intermediate

**Q2: What does "declarative UI" mean in React?**

**Answer:** In imperative UI programming, you write step-by-step instructions to mutate DOM nodes. In declarative UI, you describe the desired output for a given state (`UI = f(state)`), and React handles the DOM transitions.

### Advanced

**Q3: Why does React use unidirectional (one-way) data flow?**

**Answer:** Data flows downward from parent to child via props. This makes state changes predictable and easier to debug compared to two-way data binding, where multiple components can mutate shared state unpredictably.

---

## 8. Quick Revision

- React = Component-based + Declarative + Unidirectional data flow.

---

## 9. References

- [React Official Docs: Quick Start](https://react.dev/learn)
