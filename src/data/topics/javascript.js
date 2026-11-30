export const javascriptTopics = [
  {
    id: "js-introduction",
    subjectId: "javascript",
    title: "Introduction to JavaScript (What is JS & How It Works?)",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["javascript", "introduction", "basics", "v8-engine", "execution"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "Think of a webpage like a house: HTML is the bricks and walls (structure), CSS is the paint and decorations (styling), and JavaScript is the electricity, plumbing, and smart door locks (behavior and interactivity). Without JS, your website is just a static picture—with JS, buttons click, data loads, and the page comes to life.",
    interviewPitch:
      "JavaScript is a high-level, single-threaded, dynamically typed, garbage-collected language with first-class functions and a prototype-based object model. Originally built for web browsers, modern JS runs everywhere—from frontends to backends (Node.js) and mobile apps. It executes synchronous code line-by-line on a single Call Stack, while delegating I/O and timers to the browser or runtime via the Event Loop.",
    definition:
      "JavaScript is the standard programming language of the web, responsible for adding dynamic behavior, user interactivity, state management, and network communication to applications.",
    whyItMatters:
      "JavaScript is the only programming language that runs natively across all modern web browsers without plugins, making it foundational for any web or full-stack software engineer.",
    flowSteps: [
      "JavaScript code loaded by the browser or Node.js runtime",
      "Parser checks syntax and builds an Abstract Syntax Tree (AST)",
      "Engine (like Google V8) uses JIT compilation to generate machine code",
      "Call Stack executes synchronous instructions line-by-line",
      "Event Loop and Web APIs handle asynchronous tasks (clicks, timers, fetches)",
    ],
    codeExample: {
      title: "Core JavaScript Fundamentals in Action",
      language: "javascript",
      code: `// 1. Variables and Dynamic Typing
let user = "Kartik"; // String
let score = 95;      // Number
let isEnrolled = true; // Boolean

// 2. First-Class Functions (Functions can be passed and returned)
function calculateBonus(baseScore, multiplier = 1.1) {
  return Math.round(baseScore * multiplier);
}

// 3. Objects & Arrays
const student = {
  name: user,
  finalScore: calculateBonus(score),
  skills: ["JavaScript", "HTML", "CSS"],
  greet() {
    return \`Hello, I am \${this.name} and my score is \${this.finalScore}!\`;
  },
};

console.log(student.greet());
// Output: Hello, I am Kartik and my score is 105!`,
    },
    codeWalkthrough: [
      "Dynamic Typing: Variables are not locked to a specific type at declaration; their type is determined at runtime by the assigned value.",
      "First-Class Functions: Functions can take default parameters, return computed values, and be stored inside objects as methods.",
      "Template Literals: Strings wrapped in backticks (\` \`) allow embedding dynamic expressions directly with \${expression}.",
    ],
    commonMistakes: [
      "Confusing Java and JavaScript—they are two completely different languages with different syntax, runtimes, and use cases (like Car vs. Carpet).",
      "Assuming JavaScript is purely interpreted and slow—modern engines (V8, SpiderMonkey) compile JavaScript directly to machine code using Just-In-Time (JIT) compilation.",
      "Blocking the main thread with heavy synchronous loops (e.g. while(true)), which freezes the entire browser tab because JS is single-threaded.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What is JavaScript and what makes it unique?",
        answer:
          "JavaScript is a high-level, dynamically typed language created to add interactivity to web pages. It is unique because it is the only programming language natively supported by all web browsers, and it utilizes an event-driven, single-threaded execution model.",
      },
      {
        difficulty: "Beginner",
        question: "What does it mean that JavaScript is 'single-threaded'?",
        answer:
          "It means JavaScript has only one Call Stack and can execute only one instruction at any single moment. Long-running asynchronous operations (like network requests and timers) are offloaded to browser Web APIs, preventing the main thread from blocking.",
      },
      {
        difficulty: "Intermediate",
        question: "How does the V8 JavaScript engine execute JavaScript code?",
        answer:
          "V8 parses the source code into an Abstract Syntax Tree (AST), an interpreter (Ignition) produces bytecode, and a JIT optimizing compiler (TurboFan) compiles hot code into native machine code for maximum execution speed.",
      },
    ],
  },
  {
    id: "js-variables-types",
    subjectId: "javascript",
    title: "Variables and Data Types",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["variables", "let", "const", "primitives"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "Think of `const` as a locked name tag glued to a box—you cannot move the tag to a different box, though if the box holds an object, you can still rearrange items inside that box.",
    interviewPitch:
      "JavaScript is dynamically typed with 7 primitive types copied by value and objects copied by reference. We default to `const` for predictable bindings, use `let` when reassignment is needed, and avoid `var` because it is function-scoped and hoisted as `undefined`.",
    definition:
      "A variable is a named binding that holds a value in memory. JavaScript has 7 immutable primitives (string, number, bigint, boolean, undefined, null, symbol) and mutable Objects (objects, arrays, functions).",
    whyItMatters:
      "Understanding value vs. reference semantics prevents accidental state mutations, and choosing `const`/`let` eliminates classic `var` scoping bugs.",
    flowSteps: [
      "Declare with const (default) or let",
      "Primitives copy by value",
      "Objects copy by memory reference",
      "Compare strictly with ===",
    ],
    codeExample: {
      title: "Value vs. Reference & const Behavior",
      language: "javascript",
      code: `const profile = { name: "Kalpesh", completed: 4 };
profile.completed += 1; // Allowed: mutating property inside const object

let a = 10;
let b = a;
b = 20;
console.log(a, b); // 10, 20 (copied by value)

const ref1 = { count: 1 };
const ref2 = ref1;
ref2.count = 99;
console.log(ref1.count); // 99 (shared reference)`,
    },
    codeWalkthrough: [
      "`const profile` locks the variable binding to that object, not its internal properties.",
      "Primitives (`a` and `b`) hold independent copies in memory.",
      "`ref1` and `ref2` point to the exact same object in heap memory.",
    ],
    commonMistakes: [
      "Expecting `typeof null` to return `'null'`—it returns `'object'` due to a legacy JS quirk. Always check `val === null`.",
      "Assuming `const` makes an object deeply immutable. Use `Object.freeze()` or immutable updates instead.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What is the difference between null and undefined?",
        answer:
          "`undefined` means a variable was declared but not assigned a value yet. `null` is an intentional assignment meaning 'no value / empty'.",
      },
      {
        difficulty: "Intermediate",
        question: "How do var, let, and const differ?",
        answer:
          "`var` is function-scoped and hoisted as `undefined`. `let` and `const` are block-scoped and stay in the Temporal Dead Zone (TDZ) until their declaration line runs. `const` also forbids reassignment.",
      },
      {
        difficulty: "Advanced",
        question: "Why is 0.1 + 0.2 === 0.3 false in JavaScript?",
        answer:
          "JavaScript uses IEEE 754 64-bit binary floating-point numbers, where 0.1 and 0.2 cannot be represented exactly, yielding 0.30000000000000004. Use integer cents for money or `Number.EPSILON` for comparisons.",
      },
    ],
  },
  {
    id: "js-scope",
    subjectId: "javascript",
    title: "Scope & Scope Chain",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["scope", "lexical-scope", "block-scope"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "Scope is like tinted one-way glass windows in a building: people inside an inner room can look out to the hallway and street, but people on the street cannot see inside the room.",
    interviewPitch:
      "JavaScript uses Lexical Scoping, meaning variable visibility is decided by where functions and blocks are written in source code—not where they are called. When resolving a variable, JS walks outward along the Scope Chain until it finds it or throws a ReferenceError.",
    definition:
      "Scope defines the accessibility of variables across Global, Module, Function, and Block (`{ ... }`) boundaries.",
    whyItMatters:
      "Scope prevents naming collisions, keeps helper variables private, and forms the foundation for closures.",
    flowSteps: [
      "Check Local / Block Scope",
      "Walk up Outer Function Scope",
      "Check Module / Global Scope",
      "Not found -> ReferenceError",
    ],
    codeExample: {
      title: "Block Scope vs. Function Scope",
      language: "javascript",
      code: `const globalLabel = "DevPrep";

function outer() {
  const outerLabel = "JS";
  if (true) {
    const blockOnly = "Hidden outside if";
    var leakedToFunction = "Visible in outer()";
    console.log(globalLabel, outerLabel, blockOnly);
  }
  console.log(leakedToFunction); // Works
  // console.log(blockOnly); // ReferenceError
}
outer();`,
    },
    codeWalkthrough: [
      "`blockOnly` uses `const`, so it is trapped inside the `if` block.",
      "`leakedToFunction` uses `var`, which ignores `{ }` block boundaries and attaches to `outer()`.",
    ],
    commonMistakes: [
      "Forgetting `let`/`const` and accidentally creating an implicit global variable in non-strict mode.",
      "Using `var` inside `for` loops with `setTimeout`, causing every callback to share the final loop value.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What is block scope?",
        answer:
          "Variables declared with `let` or `const` inside `{ ... }` (like `if` or `for`) are only accessible inside that block.",
      },
      {
        difficulty: "Intermediate",
        question: "What is the Scope Chain?",
        answer:
          "The ordered chain of outer lexical environments JavaScript searches from innermost to outermost when resolving a variable name.",
      },
      {
        difficulty: "Advanced",
        question: "How does Lexical Scope differ from Dynamic Scope?",
        answer:
          "Lexical scope is determined at write/compile time by code structure; dynamic scope is determined at runtime by the call stack. JS uses lexical scope (except `this`, which is call-site bound).",
      },
    ],
  },
  {
    id: "js-hoisting",
    subjectId: "javascript",
    title: "Hoisting & Temporal Dead Zone",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["hoisting", "tdz", "execution-context"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "Before a play starts, the stage manager lists every actor's name on the backstage board (creation phase). Function declarations arrive in full costume ready to perform, `var` arrives holding an empty `undefined` sign, and `let`/`const` are locked in the green room (TDZ) until their cue line.",
    interviewPitch:
      "Hoisting happens during the creation phase of an execution context when JS registers declarations in memory before executing line by line. Function declarations are fully hoisted, `var` is initialized to `undefined`, and `let`/`const` remain uninitialized in the Temporal Dead Zone until their declaration line.",
    definition:
      "Hoisting is JavaScript's pre-execution memory registration of variable and function declarations.",
    whyItMatters:
      "Explains why calling a function declaration above its definition works, while reading `let`/`const` early throws a `ReferenceError`.",
    flowSteps: [
      "Creation Phase: Allocate Memory",
      "function foo() -> Ready",
      "var x -> undefined",
      "let/const y -> TDZ until line runs",
    ],
    codeExample: {
      title: "Hoisting Behavior Comparison",
      language: "javascript",
      code: `greet(); // "Hello!" (function declaration is fully hoisted)
function greet() {
  console.log("Hello!");
}

console.log(legacy); // undefined (var hoisted & initialized)
var legacy = 42;

// console.log(modern); // ReferenceError: Cannot access before initialization (TDZ)
let modern = 99;`,
    },
    codeWalkthrough: [
      "`greet()` succeeds because its entire body was registered in the creation phase.",
      "`legacy` prints `undefined` instead of throwing, which can hide bugs.",
      "`modern` throws immediately inside the TDZ, catching bugs early.",
    ],
    commonMistakes: [
      "Thinking `let` and `const` are NOT hoisted—they are hoisted, just uninitialized in the TDZ.",
      "Calling a `var` function expression before assignment (`TypeError: fn is not a function`).",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "Why can you call a function declaration before it is written?",
        answer:
          "JavaScript stores the full function declaration in memory during the execution context's creation phase before running code.",
      },
      {
        difficulty: "Intermediate",
        question: "What is the Temporal Dead Zone (TDZ)?",
        answer:
          "The zone between entering a block scope and the line where a `let`/`const` variable is initialized. Reading it there throws a `ReferenceError`.",
      },
      {
        difficulty: "Advanced",
        question: "What error do you get calling a `var` function expression vs a `const` function expression before its line?",
        answer:
          "`var` gives a `TypeError` (because it is `undefined`), while `const` gives a `ReferenceError` (because it is in the TDZ).",
      },
    ],
  },
  {
    id: "js-closures",
    subjectId: "javascript",
    title: "Closures",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["closures", "lexical-environment", "private-state"],
    updatedAt: "2026-12-01",
    visualizer: "closures",
    simpleAnalogy:
      "A closure is a **backpack** that an inner function carries around. Even after the outer function finishes and leaves, the inner function still has its backpack full of the outer variables it used.",
    interviewPitch:
      "A closure is a function bundled with its lexical environment, allowing an inner function to remember and update variables from an outer function even after the outer function has returned. We use closures for private state, debouncing, memoization, and React hooks.",
    definition:
      "A closure is created whenever a function retains live references to variables from its surrounding lexical scope after that outer scope has finished executing.",
    whyItMatters:
      "Closures power data encapsulation, factory functions, event handlers, debouncing, and stale-state behavior in React hooks.",
    flowSteps: [
      "Outer function creates local variable",
      "Inner function references that variable",
      "Outer returns inner function",
      "Lexical environment stays alive in heap",
    ],
    codeExample: {
      title: "Private Counter Factory with Closure",
      language: "javascript",
      code: `function createCounter(start = 0) {
  let count = start; // Private inside closure backpack

  return {
    increment: () => ++count,
    getValue: () => count,
  };
}

const counter = createCounter(10);
console.log(counter.increment()); // 11
console.log(counter.increment()); // 12`,
    },
    codeWalkthrough: [
      "`createCounter(10)` finishes running, yet `count` is NOT garbage-collected.",
      "Both `increment` and `getValue` share a live reference to `count`.",
    ],
    commonMistakes: [
      "Assuming closures copy a static snapshot—they capture a **live reference** to the variable.",
      "Forgetting dependencies in `useEffect`, causing a callback closure to read stale state.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What is a closure in JavaScript?",
        answer:
          "A function that remembers and accesses variables from its outer lexical scope even after the outer function has returned.",
      },
      {
        difficulty: "Intermediate",
        question: "Name three real-world uses of closures.",
        answer:
          "1) Data privacy/encapsulation, 2) Debouncing and throttling (`timerId` preserved across calls), 3) Memoization caches and function factories.",
      },
      {
        difficulty: "Advanced",
        question: "How do closures cause stale state in React useEffect?",
        answer:
          "Each render creates a new closure. If `useEffect` omits a state variable from its dependency array, the effect keeps reading the old render's closed-over value.",
      },
    ],
  },
  {
    id: "js-promises",
    subjectId: "javascript",
    title: "Promises & Async/Await",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["promises", "async-await", "microtasks"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "Ordering coffee gives you a **buzzer (Promise)** instead of freezing the line. The buzzer starts `pending`, and later turns `fulfilled` (coffee ready) or `rejected` (machine broke).",
    interviewPitch:
      "A Promise represents the eventual result of an async operation in one of three states: pending, fulfilled, or rejected. `async/await` is clean syntax over Promises whose `.then()` callbacks run in the high-priority Microtask Queue.",
    definition:
      "A Promise is an object representing an asynchronous value that settles once into either `fulfilled` or `rejected`.",
    whyItMatters:
      "Replaces deeply nested callbacks ('callback hell') with composable chains, `Promise.all` parallelism, and `try/catch` error handling.",
    flowSteps: [
      "new Promise() -> Pending",
      "resolve(val) -> Fulfilled",
      "reject(err) -> Rejected",
      ".then/.catch queued as Microtask",
    ],
    codeExample: {
      title: "Parallel Fetching with async/await & Promise.all",
      language: "javascript",
      code: `async function loadDashboard(userId) {
  try {
    // Run independent requests in parallel instead of sequentially
    const [userRes, statsRes] = await Promise.all([
      fetch(\`/api/users/\${userId}\`),
      fetch(\`/api/stats/\${userId}\`),
    ]);
    return {
      user: await userRes.json(),
      stats: await statsRes.json(),
    };
  } catch (error) {
    console.error("Failed to load:", error);
    throw error;
  }
}`,
    },
    codeWalkthrough: [
      "`Promise.all` starts both `fetch` calls simultaneously, cutting total wait time.",
      "`try/catch` catches any rejection from either request cleanly.",
    ],
    commonMistakes: [
      "Using sequential `await` inside a `for` loop when requests are independent.",
      "Forgetting `return` inside `.then()`, passing `undefined` to the next link.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What are the three states of a Promise?",
        answer: "`pending`, `fulfilled`, and `rejected`.",
      },
      {
        difficulty: "Intermediate",
        question: "Promise.all vs Promise.allSettled?",
        answer:
          "`Promise.all` fails fast as soon as any promise rejects. `Promise.allSettled` waits for every promise to finish and returns each status/value/reason.",
      },
      {
        difficulty: "Advanced",
        question: "Does the executor function inside new Promise(fn) run synchronously or asynchronously?",
        answer:
          "The executor runs **synchronously** when `new Promise()` is called; only `.then()`/`.catch()`/`.finally()` callbacks run asynchronously as microtasks.",
      },
    ],
  },
  {
    id: "js-event-loop",
    subjectId: "javascript",
    title: "Event Loop (Browser)",
    difficulty: "Intermediate",
    readTime: "6 min",
    tags: ["event-loop", "call-stack", "microtasks", "macrotasks"],
    updatedAt: "2026-12-01",
    visualizer: "event-loop",
    simpleAnalogy:
      "Think of a single chef (**Call Stack**) with two trays: a **VIP Express Tray (Microtasks / Promises)** that must be completely emptied first, and a **Regular Order Tray (Macrotasks / setTimeout)** where the chef takes one ticket at a time.",
    interviewPitch:
      "JavaScript runs on one Call Stack, while the browser handles async I/O and timers in Web APIs. Whenever the Call Stack empties, the Event Loop drains the entire Microtask Queue (Promises) first, then takes one task from the Macrotask Queue (timers/events) and repeats.",
    definition:
      "The Event Loop is the scheduling loop that coordinates the Call Stack, Microtask Queue, and Task Queue so single-threaded JS stays non-blocking.",
    whyItMatters:
      "Explains exact execution order of `Promise.then` vs `setTimeout`, and why heavy synchronous loops freeze the UI.",
    flowSteps: [
      "1. Run Sync Code on Call Stack",
      "2. Drain ALL Microtasks (Promises)",
      "3. Pick ONE Macrotask (setTimeout)",
      "4. Repaint UI if needed & Repeat",
    ],
    codeExample: {
      title: "Execution Order Puzzle",
      language: "javascript",
      code: `console.log("1. Sync Start");

setTimeout(() => console.log("2. setTimeout (Macrotask)"), 0);

Promise.resolve().then(() => console.log("3. Promise (Microtask)"));

console.log("4. Sync End");
// Output: 1 -> 4 -> 3 -> 2`,
    },
    codeWalkthrough: [
      "`1` and `4` run synchronously on the Call Stack first.",
      "Once empty, the Event Loop drains the Microtask Queue (`3`) before touching `setTimeout` (`2`).",
    ],
    commonMistakes: [
      "Thinking `setTimeout(fn, 0)` runs immediately—it waits for sync code and all microtasks.",
      "Creating infinite microtask recursion (`Promise.resolve().then(loop)`), which starves rendering.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "Why can single-threaded JS handle async network requests without freezing?",
        answer:
          "The browser runtime executes network/timer work off the JS thread via Web APIs and queues callbacks for the Event Loop when ready.",
      },
      {
        difficulty: "Intermediate",
        question: "Which runs first: setTimeout(fn, 0) or Promise.resolve().then(fn)?",
        answer:
          "`Promise.resolve().then(fn)` runs first because the entire Microtask Queue is drained before the next Macrotask runs.",
      },
      {
        difficulty: "Advanced",
        question: "Why does a long synchronous while loop freeze CSS animations and clicks?",
        answer:
          "Browser rendering and event dispatch happen between tasks when the Call Stack and Microtask Queue are empty. A blocking loop prevents the Event Loop from reaching the render step.",
      },
    ],
  },
];
