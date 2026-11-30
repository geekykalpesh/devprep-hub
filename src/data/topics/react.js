export const reactTopics = [
  {
    id: "react-what-is",
    subjectId: "react",
    title: "What is React?",
    difficulty: "Beginner",
    readTime: "3 min",
    tags: ["react", "components", "declarative"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "Imperative DOM code is like giving turn-by-turn driving directions for every street. React is like typing your destination into GPS—you declare *what* the UI should look like for a given state, and React figures out the DOM steps.",
    interviewPitch:
      "React is a declarative, component-based UI library. Instead of manually mutating DOM nodes, we describe UI as a function of state (`UI = f(state)`), and React efficiently reconciles and updates the real DOM.",
    definition:
      "React is a JavaScript library for building composable, declarative user interfaces using reusable components and unidirectional data flow.",
    whyItMatters:
      "Eliminates spaghetti DOM manipulation and makes complex UI state predictable and maintainable.",
    flowSteps: [
      "State / Props Change",
      "Component Function Re-runs",
      "React Reconciles Changes",
      "Minimal DOM Update",
    ],
    codeExample: {
      title: "Declarative Component Example",
      language: "jsx",
      code: `function TopicBadge({ title, completed }) {
  return (
    <div className={completed ? "badge-done" : "badge-pending"}>
      <span>{title}</span>
      {completed && <strong> ✓</strong>}
    </div>
  );
}`,
    },
    codeWalkthrough: [
      "You never call `document.createElement` or `classList.add`.",
      "Passing `completed={true}` automatically updates the class and renders the checkmark.",
    ],
    commonMistakes: [
      "Mutating state objects directly instead of passing new references.",
      "Confusing React (a UI library) with Next.js (a full-stack React framework).",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What does declarative UI mean in React?",
        answer:
          "You describe the desired UI for each state rather than writing step-by-step DOM mutation instructions.",
      },
      {
        difficulty: "Intermediate",
        question: "Why does React use one-way (unidirectional) data flow?",
        answer:
          "Data flows parent → child via props, making bugs easier to trace because child components cannot silently mutate parent data.",
      },
      {
        difficulty: "Advanced",
        question: "When would you choose Next.js over plain React (Vite)?",
        answer:
          "Choose Next.js for SEO-critical pages, Server-Side Rendering (SSR), Server Components, and built-in API routes. Choose Vite + React for fast client-side SPAs and dashboards.",
      },
    ],
  },
  {
    id: "react-jsx",
    subjectId: "react",
    title: "JSX & XSS Protection",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["jsx", "syntax", "xss"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "JSX is a translator's shorthand—you write HTML-looking markup inside JavaScript, and Vite/Babel translates it into plain `jsx(...)` function calls before the browser sees it.",
    interviewPitch:
      "JSX is syntax sugar over `React.createElement` / `_jsx` calls. It lets us keep markup and rendering logic together, enforces a single root element (or Fragment), and automatically escapes embedded expressions to protect against XSS.",
    definition:
      "JSX (JavaScript XML) is a JavaScript syntax extension compiled at build time into React element objects.",
    whyItMatters:
      "Makes component trees readable and catches markup typos at compile time.",
    flowSteps: [
      "Write JSX in .jsx file",
      "Vite / Babel transpiles to _jsx()",
      "Returns plain React Element object",
      "Strings auto-escaped against XSS",
    ],
    codeExample: {
      title: "JSX Rules & Fragment",
      language: "jsx",
      code: `export function UserGreeting({ name, isAdmin }) {
  return (
    <>
      <h2 className="title">Welcome, {name}</h2>
      {isAdmin ? <span>Admin Access</span> : <span>Member</span>}
    </>
  );
}`,
    },
    codeWalkthrough: [
      "`<>...</>` (Fragment) groups siblings without adding an extra `<div>` to the DOM.",
      "`className` replaces HTML's `class` because `class` is a reserved JS keyword.",
    ],
    commonMistakes: [
      "Writing `if/else` statements inside `{ }`—only JS expressions (`?:`, `&&`, `.map()`) are allowed.",
      "Forgetting `key` props inside `.map()` lists.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "Can browsers run JSX natively?",
        answer: "No. Build tools like Babel, SWC, or Vite transpile JSX into JavaScript function calls.",
      },
      {
        difficulty: "Intermediate",
        question: "Why use className instead of class in JSX?",
        answer: "`class` is a reserved JavaScript keyword, and JSX compiles directly to JavaScript.",
      },
      {
        difficulty: "Advanced",
        question: "How does JSX defend against XSS by default?",
        answer:
          "React escapes string values inside `{expression}` before inserting them into the DOM, neutralizing `<script>` tags unless `dangerouslySetInnerHTML` is explicitly used.",
      },
    ],
  },
  {
    id: "react-vdom",
    subjectId: "react",
    title: "Virtual DOM & Reconciliation",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["virtual-dom", "reconciliation", "fiber", "keys"],
    updatedAt: "2026-12-01",
    visualizer: "vdom",
    simpleAnalogy:
      "Renovating a house by drawing a new blueprint first, comparing it to the old blueprint, and only repainting the one wall that changed—instead of tearing down and rebuilding the whole house.",
    interviewPitch:
      "The Virtual DOM is an in-memory JS representation of the DOM. On state updates, React diffs the new tree against the previous tree (reconciliation) using element types and list `key` props, then commits only the minimal changes to the real DOM.",
    definition:
      "Virtual DOM is a lightweight tree of React element objects used by React's Fiber reconciler to compute minimal real-DOM mutations.",
    whyItMatters:
      "Prevents unnecessary DOM node destruction and preserves input focus/scroll state across updates.",
    flowSteps: [
      "State updates -> New VDOM tree",
      "Fiber diffs New vs Old VDOM",
      "Matches list items by `key`",
      "Commits minimal patch to Real DOM",
    ],
    codeExample: {
      title: "Why Stable Keys Matter",
      language: "jsx",
      code: `function TaskList({ tasks }) {
  return (
    <ul>
      {tasks.map((task) => (
        // Stable unique ID prevents state mix-ups when inserting/reordering
        <li key={task.id}>{task.title}</li>
      ))}
    </ul>
  );
}`,
    },
    codeWalkthrough: [
      "Using `task.id` lets React recognize moved items instead of re-rendering every row.",
    ],
    commonMistakes: [
      "Using array `index` as `key` in lists that can be reordered, filtered, or prepended.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What is the Virtual DOM?",
        answer: "An in-memory JavaScript object tree mirroring the UI that React diffs before updating the real DOM.",
      },
      {
        difficulty: "Intermediate",
        question: "Why should you avoid array index as a React key?",
        answer:
          "If items are inserted, deleted, or reordered, indices shift and React pairs old component state with the wrong item.",
      },
      {
        difficulty: "Advanced",
        question: "What is React Fiber?",
        answer:
          "Fiber is React's reconciliation architecture that splits rendering into interruptible units of work so high-priority updates (typing, clicks) stay responsive.",
      },
    ],
  },
  {
    id: "react-props-state",
    subjectId: "react",
    title: "Props vs. State",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["props", "state", "lifting-state"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "**Props** are like your exam question paper (handed to you, read-only). **State** is your scratchpad (owned by you, you can erase and update it).",
    interviewPitch:
      "Props are read-only inputs passed from parent to child, while State is mutable data owned inside a component that triggers a re-render when updated. When two siblings need to share data, we lift state up to their nearest common parent.",
    definition:
      "Props configure a component from the outside; State tracks changing data owned by the component itself.",
    whyItMatters:
      "Knowing where state should live prevents prop-drilling messes and redundant derived state.",
    flowSteps: [
      "Parent owns shared State",
      "Passes value + handler down as Props",
      "Child triggers handler",
      "Parent updates State -> Both re-render",
    ],
    codeExample: {
      title: "Lifting State Up",
      language: "jsx",
      code: `function BookmarkBtn({ active, onToggle }) {
  return <button onClick={onToggle}>{active ? "★ Saved" : "☆ Save"}</button>;
}

export function TopicBar() {
  const [saved, setSaved] = useState(false);
  return <BookmarkBtn active={saved} onToggle={() => setSaved((s) => !s)} />;
}`,
    },
    codeWalkthrough: [
      "`TopicBar` owns `saved` state and passes `active` and `onToggle` down as props.",
    ],
    commonMistakes: [
      "Copying props into `useState` unnecessarily instead of computing values during render.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "Main difference between props and state?",
        answer: "Props are external and read-only; state is internal and updatable via setter.",
      },
      {
        difficulty: "Intermediate",
        question: "What is lifting state up?",
        answer: "Moving shared state to the closest common parent of sibling components that need to stay in sync.",
      },
      {
        difficulty: "Advanced",
        question: "How do you solve deep prop drilling?",
        answer: "Use component composition (`children`), React Context, or lightweight state stores.",
      },
    ],
  },
  {
    id: "react-use-state",
    subjectId: "react",
    title: "useState Hook",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["hooks", "useState", "immutability"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "Calling `setState` is like submitting an order slip for the *next* render—the current render's variables stay frozen until React re-renders.",
    interviewPitch:
      "`useState` preserves state across re-renders and schedules UI updates. We always update objects/arrays immutably with new references and use functional updaters `setCount(prev => prev + 1)` whenever new state depends on previous state.",
    definition:
      "`useState(initialValue)` returns `[value, setValue]` to manage local component state.",
    whyItMatters:
      "Incorrectly mutating state or ignoring functional updaters causes missed re-renders and stale-count bugs.",
    flowSteps: [
      "const [val, setVal] = useState(init)",
      "Call setVal(prev => next)",
      "React batches update",
      "Component re-renders with new val",
    ],
    codeExample: {
      title: "Functional Updater & Immutable Array Update",
      language: "jsx",
      code: `const [count, setCount] = useState(0);
const [tags, setTags] = useState(["JS"]);

const addTwo = () => {
  setCount((prev) => prev + 1);
  setCount((prev) => prev + 1); // Both read latest queued state!
};

const addTag = (tag) => {
  setTags((prev) => [...prev, tag]); // New array reference
};`,
    },
    codeWalkthrough: [
      "Passing `prev => prev + 1` ensures two updates in one click add 2, not 1.",
      "Spreading `[...prev, tag]` creates a new reference so React detects the change.",
    ],
    commonMistakes: [
      "Calling `tags.push(x); setTags(tags)`—same reference means React skips re-rendering.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What does useState return?",
        answer: "A 2-item array: `[currentState, setterFunction]`.",
      },
      {
        difficulty: "Intermediate",
        question: "When must you use the functional updater setState(prev => ...)?",
        answer: "Whenever the next state depends on the previous state, especially across batched updates or async callbacks.",
      },
      {
        difficulty: "Advanced",
        question: "What is lazy initialization in useState?",
        answer: "Passing a function `useState(() => expensiveCompute())` so it runs only once on initial mount.",
      },
    ],
  },
  {
    id: "react-use-effect",
    subjectId: "react",
    title: "useEffect & Cleanup",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["hooks", "useEffect", "side-effects", "cleanup"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "`useEffect` is like plugging in a headset when you sit down at a desk (setup) and unplugging it before you leave or switch desks (cleanup).",
    interviewPitch:
      "`useEffect` synchronizes a component with external systems (APIs, timers, DOM listeners) after render. Its dependency array controls when it re-runs, and returning a cleanup function prevents memory leaks and stale race conditions.",
    definition:
      "`useEffect(setup, deps)` runs side effects after React commits DOM changes and cleans up before re-running or unmounting.",
    whyItMatters:
      "Prevents memory leaks, duplicate event listeners, and out-of-order fetch responses.",
    flowSteps: [
      "Render & Commit DOM",
      "Run Effect Setup",
      "Deps Change / Unmount -> Run Cleanup",
      "Re-run Setup with New Deps",
    ],
    codeExample: {
      title: "Abortable Fetch with Cleanup",
      language: "jsx",
      code: `useEffect(() => {
  const controller = new AbortController();
  fetch(\`/api/topics/\${topicId}\`, { signal: controller.signal })
    .then((r) => r.json())
    .then(setData)
    .catch((e) => {
      if (e.name !== "AbortError") console.error(e);
    });

  return () => controller.abort(); // Cleanup cancels stale request
}, [topicId]);`,
    },
    codeWalkthrough: [
      "If `topicId` changes rapidly, `controller.abort()` cancels the previous in-flight request.",
    ],
    commonMistakes: [
      "Using `useEffect` to compute derived state instead of calculating it directly during render.",
      "Forgetting `clearInterval` or `removeEventListener` in the cleanup return.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What does an empty dependency array [] do in useEffect?",
        answer: "Runs the effect once after initial mount and its cleanup on unmount.",
      },
      {
        difficulty: "Intermediate",
        question: "Why is the cleanup function important?",
        answer: "It clears timers, unsubscribes listeners, and aborts stale fetches to prevent memory leaks and race conditions.",
      },
      {
        difficulty: "Advanced",
        question: "Why does React StrictMode run useEffect twice in development?",
        answer: "To verify your effect has proper cleanup and is resilient to mount → unmount → remount cycles.",
      },
    ],
  },
];
