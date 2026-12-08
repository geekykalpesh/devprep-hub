import { makeReactTopic, rq } from "./helper.js";

export const reactPart1Core = [
  makeReactTopic(
    1,
    "react-fundamentals",
    "React Fundamentals",
    "Beginner",
    ["react", "jsx", "virtual-dom", "fiber"],
    [
      rq(
        1,
        "What is React, and why do we use it?",
        "React is an open-source JavaScript library created by Meta for building fast, interactive user interfaces—especially Single Page Applications (SPAs). We use it because its component-based architecture, declarative `UI = f(state)` model, and efficient Virtual DOM updates make complex UIs predictable and easy to maintain."
      ),
      rq(
        2,
        "What are the main features of React?",
        "Main features of React include reusable components, JSX declarative syntax, the Virtual DOM with Fiber reconciliation, unidirectional (one-way) data flow, React Hooks for state and side effects, and cross-platform rendering with React DOM and React Native."
      ),
      rq(
        3,
        "What is the difference between React and Angular?",
        "React is a lightweight UI library focused on the view layer, relying on ecosystem choices like React Router and Redux/Zustand, and uses JSX with a Virtual DOM. Angular is a full-fledged TypeScript framework with built-in routing, forms, HTTP client, and dependency injection using real DOM change detection (and Signals)."
      ),
      rq(
        4,
        "What is the difference between React and JavaScript?",
        "JavaScript is the general-purpose programming language (variables, functions, promises, arrays) that runs in browsers and servers. React is a UI library written in JavaScript that uses JavaScript syntax, closures, and arrays alongside JSX to build user interfaces."
      ),
      rq(
        5,
        "What is JSX, and how does it work internally?",
        "JSX (JavaScript XML) is syntax that lets you write HTML-like UI markup directly inside JavaScript (`<h1>Hello {name}</h1>`). Internally, build tools like Babel or Vite compile JSX tags into `jsx(...)` / `React.createElement(...)` function calls that return plain JavaScript Virtual DOM element objects."
      ),
      rq(
        6,
        "What is the difference between JSX and HTML?",
        "HTML is static markup read directly by browsers, while JSX is a JavaScript syntax extension compiled to JS objects. JSX uses camelCased attributes (`className` instead of `class`, `htmlFor` instead of `for`, `onClick` instead of `onclick`), requires every tag to close (like `<img />`), and embeds JavaScript expressions inside `{}`."
      ),
      rq(
        7,
        "What is the Virtual DOM?",
        "The Virtual DOM is a lightweight in-memory JavaScript tree representation of the actual browser DOM. Creating and comparing plain JavaScript objects in memory is far faster than reading and mutating heavy real DOM nodes directly."
      ),
      rq(
        8,
        "How does React update the DOM efficiently?",
        "When state or props change, React renders a new Virtual DOM tree, compares it against the previous snapshot using its reconciliation diffing algorithm, batches the exact minimal differences, and commits only the changed nodes to the real browser DOM."
      ),
      rq(
        9,
        "What is reconciliation in React?",
        "Reconciliation is React's O(n) heuristic diffing process comparing previous and next Virtual DOM trees. It assumes different element types (`<div>` vs `<span>`) rebuild fresh subtrees, preserves same-type elements by updating changed attributes only, and uses stable `key` props to track moved list items accurately."
      ),
      rq(
        10,
        "What is the Fiber architecture in React?",
        "Fiber is React's core reconciliation engine (introduced in React 16) that represents each component unit of work as a linked-list Fiber node. Unlike the old synchronous recursive stack, Fiber allows React to pause, prioritize, abort, and resume rendering work across frames for smooth concurrent UI updates."
      ),
    ]
  ),

  makeReactTopic(
    2,
    "components-and-props",
    "Components and Props",
    "Beginner",
    ["components", "props", "composition", "hoc"],
    [
      rq(
        11,
        "What are functional components in React?",
        "A functional component is a plain JavaScript function that accepts a `props` object as its argument and returns JSX describing what should appear on screen. With React Hooks, functional components handle state, lifecycle effects, context, and refs cleanly."
      ),
      rq(
        12,
        "What is the difference between functional and class components?",
        "Functional components are simple JS functions using Hooks (`useState`, `useEffect`), requiring less boilerplate and avoiding `this` binding issues. Class components extend `React.Component`, manage `this.state` via `this.setState()`, and use lifecycle methods like `componentDidMount`—largely legacy today except for Error Boundaries."
      ),
      rq(
        13,
        "What are props in React?",
        "Props (short for properties) are read-only inputs passed from a parent component down to a child component, similar to function arguments. They make components dynamic and reusable across different data."
      ),
      rq(
        14,
        "Can we modify props inside a child component?",
        "No, props are strictly immutable (read-only) inside a child component because React enforces unidirectional top-down data flow. To change a value shown in a child, the parent must update its own state (triggered by a callback passed down from the parent) and pass updated props down."
      ),
      rq(
        15,
        "What is the difference between props and state?",
        "Props are external, read-only inputs passed into a component by its parent to configure it. State is internal, mutable-via-setter data owned and managed by the component itself, and updating state triggers a re-render."
      ),
      rq(
        16,
        "How do you pass data from child to parent?",
        "Because React data flows downward, pass a callback function from the parent to the child as a prop (for example, `onSelect={handleSelect}`). When an event occurs inside the child, the child calls `props.onSelect(data)` to send information up to the parent."
      ),
      rq(
        17,
        "How do you pass data between sibling components?",
        "Lift the shared state up to the closest common parent component: the parent holds the state, passes data down to Sibling B via props, and passes an updater callback to Sibling A. For distant siblings, use Context API or a global store like Redux or Zustand."
      ),
      rq(
        18,
        "What is component reusability?",
        "Component reusability means designing generic, decoupled UI building blocks (like `<Button>`, `<Modal>`, `<DataTable>`) driven cleanly by props and `children` so the same component works across multiple screens without duplicating code."
      ),
      rq(
        19,
        "What is component composition?",
        "Component composition builds complex interfaces by combining smaller components together using the special `children` prop or custom slot props (`header`, `footer`) rather than using class inheritance (`extends`). It also helps eliminate unnecessary prop drilling."
      ),
      rq(
        20,
        "What are Higher-Order Components (HOC)?",
        "A Higher-Order Component is a pattern where a function takes a component and returns an enhanced component (`withAuth(Dashboard)`), injecting shared props or auth checks. In modern React, custom Hooks (`useAuth()`) have largely replaced HOCs because Hooks avoid wrapper nesting and prop-name collisions."
      ),
    ]
  ),

  makeReactTopic(
    3,
    "state-and-hooks",
    "State and Hooks",
    "Beginner",
    ["state", "hooks", "useState", "useReducer"],
    [
      rq(
        21,
        "What is state in React?",
        "State is data tracked over time inside a component—such as form inputs, toggles, counters, or fetched API results—that changes due to user actions or async events. Whenever state updates via its setter, React schedules a re-render of the component."
      ),
      rq(
        22,
        "What is useState, and how does it work?",
        "`const [value, setValue] = useState(initialValue)` is a Hook that declares a state variable preserved across renders. Calling `setValue(next)` schedules a new render with the updated value (or skips rendering if `Object.is(prev, next)` is true)."
      ),
      rq(
        23,
        "Why should we not directly modify state?",
        "Mutating state directly (like `user.name = 'Asha'` or `items.push(x)`) keeps the exact same object reference in memory, so React's `Object.is` comparison thinks nothing changed and skips re-rendering. Always pass a new immutable object or array copy to the state setter."
      ),
      rq(
        24,
        "What happens when you update state multiple times?",
        "React batches multiple `setState` calls inside the same event or async callback into a single re-render. If you call `setCount(count + 1)` three times, it uses the same current render snapshot `count` so it only increments by 1; passing functional updaters `setCount(c => c + 1)` three times properly increments by 3."
      ),
      rq(
        25,
        "Why does React state sometimes appear to have an old value?",
        "State updates are asynchronous and trigger on the NEXT render, so logging `count` immediately after `setCount(count + 1)` still prints the current render's snapshot. Similarly, timers or `useEffect` callbacks with missing dependencies capture stale closures from an earlier render."
      ),
      rq(
        26,
        "What are React Hooks?",
        "Hooks (introduced in React 16.8) are special `use*` functions—such as `useState`, `useEffect`, `useRef`, `useMemo`, and `useContext`—that let functional components use React state, lifecycle side effects, and reusable logic cleanly without writing classes."
      ),
      rq(
        27,
        "What are the rules of Hooks?",
        "There are two strict rules: (1) Only call Hooks at the top level of your component or custom Hook—never inside `if` conditions, loops, or nested callbacks; (2) Only call Hooks from React function components or custom Hooks, never regular utility functions."
      ),
      rq(
        28,
        "Can we use Hooks inside conditions or loops?",
        "No. React tracks Hooks internally by their exact call order on every render (like a linked list). Putting a Hook inside an `if` block or loop changes call order between renders, shifting values onto the wrong Hooks and crashing React."
      ),
      rq(
        29,
        "What is the difference between useState and useReducer?",
        "`useState` is best for simple independent values like booleans, strings, or single counters. `useReducer(reducer, initialState)` centralizes complex multi-field transitions or interconnected state logic (like multi-step forms or async status machines) via pure `(state, action) => newState` updates."
      ),
      rq(
        30,
        "What are custom Hooks, and why do we create them?",
        "A custom Hook is a reusable JavaScript function starting with `use` (like `useDebounce`, `useFetch`, `useLocalStorage`) that composes built-in Hooks cleanly. Each component calling a custom Hook gets its own completely isolated state and effects without duplicating logic."
      ),
    ]
  ),

  makeReactTopic(
    4,
    "useeffect-and-lifecycle",
    "useEffect and Lifecycle",
    "Intermediate",
    ["useEffect", "lifecycle", "cleanup", "strictmode"],
    [
      rq(
        31,
        "What is useEffect, and why is it used?",
        "`useEffect(() => { ... }, deps)` runs side effects after React commits UI updates to the screen. It is used to synchronize a component with external systems such as API fetches, WebSocket/event subscriptions, timers, and manual DOM APIs."
      ),
      rq(
        32,
        "What happens when the dependency array is empty?",
        "Passing an empty array `[]` tells React the effect has no reactive dependencies, so it runs only once after initial mount (plus its cleanup once on unmount)—matching `componentDidMount` and `componentWillUnmount`."
      ),
      rq(
        33,
        "What happens if we don't pass a dependency array?",
        "Omitting the dependency array completely (`useEffect(() => { ... })`) causes the effect (and its previous cleanup) to execute after EVERY single render of the component, which is rarely wanted and can cause infinite loops if it updates state."
      ),
      rq(
        34,
        "What happens if we pass dependencies in useEffect?",
        "When you pass `[userId, filter]`, React compares each dependency against its previous render value using `Object.is`. The effect runs on initial mount and re-runs only on renders where at least one dependency changed."
      ),
      rq(
        35,
        "What is the cleanup function in useEffect?",
        "If `useEffect` returns a function (`return () => clearInterval(id)`), React invokes that cleanup function BEFORE re-running the effect on dependency changes and once on component unmount—preventing leaked timers, duplicate listeners, or stale fetches."
      ),
      rq(
        36,
        "How do you prevent memory leaks in useEffect?",
        "Always clear `setInterval`/`setTimeout` timers, remove `window`/`document` event listeners, disconnect observers/sockets, and abort in-flight `fetch` calls with `AbortController` (or an `ignore = true` flag) inside the `useEffect` cleanup function."
      ),
      rq(
        37,
        "How do you call an API inside useEffect?",
        "Define an inner `async` function inside `useEffect` (never mark the `useEffect` callback itself `async`, because it must return cleanup or undefined, not a Promise), invoke it, and abort/ignore stale responses in the cleanup function."
      ),
      rq(
        38,
        "Why does useEffect execute twice in development?",
        "When `<React.StrictMode>` is enabled in React 18+, development mode intentionally mounts, runs cleanup, and remounts every component once to surface missing cleanups, un-aborted fetches, or impure side effects before production builds (which run once)."
      ),
      rq(
        39,
        "What is the difference between useEffect and useLayoutEffect?",
        "`useEffect` runs asynchronously AFTER the browser paints the screen, keeping UI responsive. `useLayoutEffect` runs synchronously after DOM mutations but BEFORE the browser paints—used specifically when measuring DOM sizes/scroll (`getBoundingClientRect`) and repositioning tooltips without visual flicker."
      ),
      rq(
        40,
        "How do you implement componentDidMount and componentWillUnmount using Hooks?",
        "Pass an empty dependency array `[]` to `useEffect`: code inside the effect body runs once on mount (`componentDidMount`), and the returned cleanup function runs once when the component unmounts (`componentWillUnmount`)."
      ),
    ]
  ),

  makeReactTopic(
    5,
    "advanced-hooks",
    "Advanced Hooks",
    "Intermediate",
    ["useRef", "useMemo", "useCallback", "useContext"],
    [
      rq(
        41,
        "What is useRef, and when should we use it?",
        "`useRef(initialValue)` returns a persistent `{ current: ... }` box whose identity stays unchanged across every render and whose `.current` mutations never trigger a re-render. Use it to reference DOM elements (`inputRef.current.focus()`), store timer IDs, or track previous values."
      ),
      rq(
        42,
        "What is the difference between useRef and useState?",
        "Updating `useState` schedules a component re-render and keeps render snapshots immutable; mutating `ref.current` happens synchronously and does NOT trigger any re-render. Use `useState` for rendered UI data and `useRef` for DOM handles or silent mutable values."
      ),
      rq(
        43,
        "What is useMemo?",
        "`useMemo(() => computeValue(), [deps])` caches the computed result of an expensive function or preserves the memory reference of a derived object/array across re-renders until a dependency changes."
      ),
      rq(
        44,
        "What is useCallback?",
        "`useCallback(fn, [deps])` caches the function reference itself across re-renders until dependencies change—equivalent to `useMemo(() => fn, [deps])`. It helps avoid breaking `React.memo` children or re-running `useEffect` dependencies unnecessarily."
      ),
      rq(
        45,
        "What is the difference between useMemo and useCallback?",
        "`useMemo(fn, deps)` invokes `fn` and caches its RETURN VALUE (`const list = useMemo(() => items.filter(...), [items])`). `useCallback(fn, deps)` does NOT invoke `fn`—it caches the FUNCTION INSTANCE itself (`const onSave = useCallback(() => ..., [])`)."
      ),
      rq(
        46,
        "What is React.memo?",
        "`React.memo(Component)` is a higher-order wrapper that memoizes a component's rendered output by performing a shallow `Object.is` comparison on its props, skipping re-renders if the parent re-renders with identical prop references."
      ),
      rq(
        47,
        "What is the difference between React.memo and useMemo?",
        "`React.memo` wraps an entire component to skip re-rendering it when its props haven't shallowly changed. `useMemo` is a Hook called inside a component to cache a specific calculation or object/array value between renders."
      ),
      rq(
        48,
        "What is useContext?",
        "`useContext(MyContext)` reads and subscribes a component directly to the nearest enclosing `<MyContext.Provider>` value above it in the tree without forwarding props through intermediate components."
      ),
      rq(
        49,
        "What is the Context API?",
        "The Context API (`createContext`, `Provider`, `useContext`) lets React components share global-like tree data—such as active theme, authenticated user, or UI locale—across deeply nested components without prop drilling."
      ),
      rq(
        50,
        "What is the difference between Context API and Redux?",
        "Context API is a dependency-injection/propagation mechanism where every consumer re-renders whenever the Context value object changes, making it great for low-frequency globals (theme/auth). Redux (with Toolkit) is a dedicated state management library offering fine-grained selectors (minimizing re-renders), normalized caches, middleware, and time-travel DevTools."
      ),
    ]
  ),
];
