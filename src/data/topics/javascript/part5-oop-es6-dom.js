import { makeJsTopic, q } from "./helper.js";

export const jsPart5OopEs6Dom = [
  makeJsTopic(
    24,
    "execution-context",
    "Execution Context",
    "Intermediate",
    ["execution-context", "call-stack", "phases"],
    [
      q(
        243,
        "What is an execution context?",
        "An Execution Context is the abstract runtime environment created by the JavaScript engine whenever code is evaluated and executed. It tracks the active Lexical Environment (variables/functions), outer scope chain, and the value of `this`."
      ),
      q(
        244,
        "What are the different types of execution contexts?",
        "There are three types: the Global Execution Context (created once when the script starts), Function Execution Contexts (created freshly on every function invocation), and the Eval Execution Context (inside `eval()`)."
      ),
      q(
        245,
        "What is the global execution context?",
        "The Global Execution Context (GEC) is the base context pushed onto the Call Stack when a script begins. It sets up the global object (`window` in browsers, `global` in Node, exposed universally as `globalThis`) and top-level `this`."
      ),
      q(
        246,
        "What is the function execution context?",
        "A Function Execution Context (FEC) is created every single time a function is invoked (not when defined). It allocates space for parameters, `arguments`, local variables, inner functions, and its own `this` binding, then pops off the stack upon returning."
      ),
      q(
        247,
        "What happens during the creation phase of an execution context?",
        "During the Creation (Memory Allocation) Phase before any line runs: the engine builds the Lexical/Variable Environments, registers `var` declarations initialized to `undefined`, puts `let`/`const` into the uninitialized TDZ, hoists function declarations completely, and resolves `this`."
      ),
      q(
        248,
        "What happens during the execution phase?",
        "During the Execution Phase, the JavaScript engine executes statements line by line, assigns runtime values to variables, evaluates expressions, and invokes functions (pushing nested FECs onto the Call Stack)."
      ),
      q(
        249,
        "What is the relationship between execution context and call stack?",
        "The Call Stack (Execution Context Stack) stores active execution contexts in Last-In, First-Out order: the GEC sits at the bottom, each function call pushes its FEC on top, and returning pops that top FEC off to resume the caller below it."
      ),
      q(
        250,
        "How does JavaScript manage execution contexts?",
        "JavaScript executes strictly the top context on the single Call Stack, popping frames cleanly on return (though closures keep referenced outer environments alive on the heap) and throwing a Stack Overflow `RangeError` if nested calls exceed stack capacity."
      ),
    ]
  ),

  makeJsTopic(
    25,
    "prototypes-and-inheritance",
    "Prototypes and Inheritance",
    "Intermediate",
    ["prototypes", "inheritance", "prototype-chain"],
    [
      q(
        251,
        "What is a prototype?",
        "A prototype is an internal delegate object linked via `[[Prototype]]` to another object so objects can share methods and properties without duplicating them in every instance."
      ),
      q(
        252,
        "What is prototypal inheritance?",
        "Prototypal inheritance is JavaScript's object-to-object inheritance model where an object inherits properties and methods directly from its linked prototype object rather than copying blueprints at compile time like classical Java classes."
      ),
      q(
        253,
        "What is the prototype chain?",
        "The prototype chain is the linked sequence of `[[Prototype]]` parent references ending at `Object.prototype` and finally `null` (`obj -> Sub.prototype -> Base.prototype -> Object.prototype -> null`)."
      ),
      q(
        254,
        "What is the difference between proto and prototype?",
        "`.prototype` is a property on constructor functions/classes pointing to the object that instances constructed via `new Fn()` will inherit from. `__proto__` (standardized via `Object.getPrototypeOf(obj)`) is the internal `[[Prototype]]` link on any object pointing to its parent prototype."
      ),
      q(
        255,
        "How does inheritance work in JavaScript?",
        "In ES6, `class Dog extends Animal` sets both `Dog.prototype`'s `[[Prototype]]` to `Animal.prototype` (for instance methods) and `Dog`'s `[[Prototype]]` to `Animal` (for static methods), wired cleanly via `super()`."
      ),
      q(
        256,
        "What is the difference between class-based and prototype-based inheritance?",
        "Classical languages (Java, C++) define static classes first and copy/instantiate fixed blueprints. Prototype-based languages (JavaScript) create dynamic objects linked live to other objects, so adding a method to `Prototype` immediately becomes visible across existing instances."
      ),
      q(
        257,
        "What are getters and setters?",
        "Getters (`get fullName()`) and setters (`set fullName(v)`) are accessor methods invoked automatically like plain property reads or writes (`user.fullName`), enabling computed properties and validation without changing caller syntax."
      ),
      q(
        258,
        "What is Object.create()?",
        "`Object.create(proto)` creates a brand-new empty object whose internal `[[Prototype]]` is set directly to `proto`. Calling `Object.create(null)` produces a pure dictionary with zero inherited `Object.prototype` keys."
      ),
      q(
        259,
        "What is the instanceof operator?",
        "`obj instanceof Constructor` walks up `obj`'s prototype chain and returns true if `Constructor.prototype` appears anywhere along it. Note that across different iframes or realms with separate globals, `Array.isArray(x)` is safer than `x instanceof Array`."
      ),
      q(
        260,
        "How does JavaScript look up properties through the prototype chain?",
        "When reading `obj.prop`, JavaScript checks `obj` itself first; if missing, it walks up `Object.getPrototypeOf(obj)` repeatedly until it finds the property or hits `null` (returning `undefined`). Writing `obj.prop = val`, however, always creates or updates on `obj` itself (unless a setter exists on the prototype)."
      ),
    ]
  ),

  makeJsTopic(
    26,
    "classes",
    "Classes",
    "Intermediate",
    ["classes", "oop", "inheritance"],
    [
      q(
        261,
        "What are classes in JavaScript?",
        "ES6 classes provide clean, declarative syntax for creating constructor blueprints, shared prototype methods, static utilities, private fields, and inheritance—all powered under the hood by prototypes."
      ),
      q(
        262,
        "What is a constructor?",
        "The `constructor(...)` method inside a class executes automatically when calling `new ClassName(...)` to initialize instance properties on `this` (`this.name = name`)."
      ),
      q(
        263,
        "What is the super keyword?",
        "In a subclass constructor, `super(...args)` calls the parent class constructor and MUST run before referencing `this`. Inside subclass methods, `super.method()` calls the overridden method from the parent class."
      ),
      q(
        264,
        "What is the extends keyword?",
        "`class Child extends Parent` creates an inheritance relationship where `Child` inherits all instance and static methods from `Parent`."
      ),
      q(
        265,
        "What are static methods?",
        "Static methods (`static compare(a, b)`) belong directly to the class constructor (`User.compare(...)`) rather than instances (`user.compare` is undefined), making them ideal for factories and class-level helpers."
      ),
      q(
        266,
        "What is the difference between class and constructor function?",
        "Classes are mostly syntactic sugar over constructor functions + prototypes, with stricter safety guarantees: class bodies run strictly in strict mode automatically, calling a class without `new` throws a `TypeError`, class methods are non-enumerable, and classes sit in the TDZ rather than hoisting like declarations."
      ),
      q(
        267,
        "What is encapsulation in JavaScript?",
        "Encapsulation bundles data and behavior together while hiding internal state from outside tampering—achieved in modern JS classes using hard-private `#balance` fields (throws `SyntaxError` if accessed outside the class) or via closures."
      ),
      q(
        268,
        "What are the four pillars of OOP?",
        "The four pillars of Object-Oriented Programming are **Encapsulation** (hiding internal state behind public methods), **Abstraction** (exposing clean simple interfaces while hiding complex internals), **Inheritance** (reusing parent behavior via `extends`/prototypes), and **Polymorphism** (allowing subclasses to override shared method names with specialized behavior)."
      ),
    ]
  ),

  makeJsTopic(
    27,
    "es6-plus-features",
    "ES6+ Features",
    "Intermediate",
    ["es6", "modules", "map", "set"],
    [
      q(
        269,
        "What are the important features introduced in ES6?",
        "Key ES6 (ES2015) features include `let`/`const`, arrow functions, classes, template literals, destructuring, spread/rest operators, default parameters, Promises, ES Modules (`import`/`export`), `Map`, `Set`, `Symbol`, and iterators/generators."
      ),
      q(
        270,
        "What are template literals?",
        "Template literals use backticks (`` `Hello ${name}` ``) to support embedded `${expression}` interpolation, clean multi-line strings without `\\n` escapes, and tagged template parsing."
      ),
      q(
        271,
        "What are JavaScript modules?",
        "Modules split JavaScript programs into separate isolated files running in strict mode by default, explicitly sharing variables, functions, or classes via `export` and `import` instead of polluting global `window` scope."
      ),
      q(
        272,
        "What is the difference between named and default exports?",
        "A file can have any number of **named exports** (`export const add = ...`), which must be imported inside curly braces matching exact names (`import { add }`). A file can have at most ONE **default export** (`export default Button`), imported without braces under any local name (`import MyBtn`)."
      ),
      q(
        273,
        "What are import and export statements?",
        "`export` exposes bindings from a module (`export function fn(){}` or `export default x`), while `import` loads static live read-only bindings from another module (`import Def, { named as alias } from './mod.js'`), enabling bundler tree shaking."
      ),
      q(
        274,
        "What are Sets in JavaScript?",
        "`Set` is a built-in collection storing unique values of any type in insertion order with O(1) average lookup (`has`, `add`, `delete`, `size`), making `[...new Set(arr)]` the cleanest primitive deduplicator."
      ),
      q(
        275,
        "What are Maps in JavaScript?",
        "`Map` is an ordered key-value collection (`set`, `get`, `has`, `delete`, `size`) that permits ANY type—including objects and functions—as keys, has no prototype key collisions, and optimizes frequent insertions and deletions."
      ),
      q(
        276,
        "What is the difference between Map and Object?",
        "Plain Objects accept only string or Symbol keys, inherit `Object.prototype` keys (`toString`), and require `Object.keys(obj).length` to count entries. `Map` accepts any key type, tracks `.size` directly in O(1), preserves guaranteed insertion order cleanly, and is directly iterable with `for...of`."
      ),
      q(
        277,
        "What is WeakMap?",
        "`WeakMap` is a key-value map accepting strictly objects (or non-registered Symbols) as keys using weak references—if an object key has no other references left in the app, the Garbage Collector frees its entry automatically without memory leaks."
      ),
      q(
        278,
        "What is WeakSet?",
        "`WeakSet` stores unique object references weakly so once a tracked object is no longer reachable elsewhere, garbage collection removes it automatically. Neither `WeakMap` nor `WeakSet` supports `.size` or iteration because GC timing is non-deterministic."
      ),
      q(
        279,
        "What is Symbol.iterator?",
        "`Symbol.iterator` is a well-known Symbol method returning an iterator object (`{ next() { return { value, done }; } }`). Any object implementing `[Symbol.iterator]` becomes an iterable compatible with `for...of`, spread `[...x]`, and array destructuring."
      ),
    ]
  ),

  makeJsTopic(
    28,
    "dom-and-events",
    "DOM and Events",
    "Intermediate",
    ["dom", "events", "delegation", "bubbling"],
    [
      q(
        280,
        "What is the DOM?",
        "The Document Object Model (DOM) is the live tree of node objects constructed in browser memory from HTML markup, exposed via `document` so JavaScript can read, modify, style, and attach event listeners to page elements."
      ),
      q(
        281,
        "How does JavaScript interact with the DOM?",
        "JavaScript selects nodes (`getElementById`, `querySelector`), reads or updates content (`textContent`, `classList`, `style`), creates/removes elements (`createElement`, `DocumentFragment`, `remove`), and responds to user interactions via `addEventListener`."
      ),
      q(
        282,
        "What is the difference between DOM and BOM?",
        "The **DOM** (`document`) represents specifically the parsed HTML document tree on the page. The **BOM** (Browser Object Model: `window`, `navigator`, `location`, `history`, `screen`) exposes browser tab features outside the document markup itself."
      ),
      q(
        283,
        "What is the difference between getElementById() and querySelector()?",
        "`getElementById('header')` is available only on `document`, takes a raw ID without `#`, and performs a direct fast ID lookup. `querySelector('#header .btn')` accepts any full CSS selector string, works on both `document` and scoped elements, and returns the first matching element."
      ),
      q(
        284,
        "What is the difference between querySelector() and querySelectorAll()?",
        "`querySelector()` returns ONLY the first matching `Element` (or `null` if absent). `querySelectorAll()` returns a static `NodeList` containing ALL matching elements (or an empty `NodeList` with `.length === 0`, never `null`)."
      ),
      q(
        285,
        "What is addEventListener()?",
        "`element.addEventListener(type, listener, options)` registers an event handler without overwriting prior handlers on the same event, and supports options like `{ once: true }`, `{ capture: true }`, `{ passive: true }`, and `{ signal: controller.signal }`."
      ),
      q(
        286,
        "What is event bubbling?",
        "Event bubbling is the bottom-up propagation phase (default in JS) where an event fires first on the innermost target element and then travels upward through its parent ancestors all the way to `window`."
      ),
      q(
        287,
        "What is event capturing?",
        "Event capturing (trickling) is the top-down propagation phase occurring BEFORE the target phase—traveling from `window` down through ancestors toward the target, enabled by passing `{ capture: true }` to `addEventListener`."
      ),
      q(
        288,
        "What is event delegation?",
        "Event delegation places a single event listener on a shared parent container (like `<ul>`) instead of attaching listeners to hundreds of children, using bubbling and `e.target.closest(selector)` so even dynamically added child elements work automatically."
      ),
      q(
        289,
        "What is preventDefault() and stopPropagation()?",
        "`event.preventDefault()` cancels the browser's built-in default action (like reloading on form submit or opening a link) without stopping bubbling. `event.stopPropagation()` halts the event from propagating to further ancestor/descendant listeners without canceling browser defaults."
      ),
      q(
        290,
        "What is the difference between target and currentTarget?",
        "`event.target` is the deepest origin element that triggered the event (for example, an icon inside a button). `event.currentTarget` is the element to which the executing `addEventListener` handler is actually attached."
      ),
    ]
  ),

  makeJsTopic(
    29,
    "error-handling-debouncing-and-throttling",
    "Error Handling, Debouncing and Throttling",
    "Intermediate",
    ["error-handling", "try-catch", "debouncing", "throttling"],
    [
      q(
        291,
        "What is error handling in JavaScript?",
        "Error handling catches and recovers from runtime exceptions and async rejections gracefully using `try...catch...finally`, Promise `.catch()`, HTTP `res.ok` checks, and custom Error classes so failures inform users cleanly instead of crashing the app."
      ),
      q(
        292,
        "What is the difference between try, catch, and finally?",
        "`try` wraps risky synchronous or `await`ed statements; `catch (err)` executes only if an exception is thrown inside `try`; and `finally` executes unconditionally afterward—even if `try` or `catch` returned early—making it ideal for cleanup like stopping loading spinners."
      ),
      q(
        293,
        "What is the throw keyword?",
        "`throw` raises a user-defined exception immediately, halting the current function and unwinding the call stack to the nearest `catch`. Best practice is throwing `new Error('msg')` (or a custom `Error` subclass) rather than raw strings so `.stack` and `.name` remain intact."
      ),
      q(
        294,
        "What is debouncing and how does it work?",
        "Debouncing delays executing a function until `delay` milliseconds pass WITHOUT another call—every new call cancels the previous timer via `clearTimeout` and schedules a fresh `setTimeout` inside a closure, ideal for search-as-you-type inputs and auto-saving."
      ),
      q(
        295,
        "What is throttling and what is the difference between debouncing and throttling?",
        "Throttling guarantees a function executes AT MOST once every `limit` ms while continuous activity keeps firing (ideal for `scroll`, `resize`, or mouse movement). Debouncing waits until activity stops completely for N ms, whereas throttling enforces a steady cadence during ongoing bursts."
      ),
    ]
  ),

  makeJsTopic(
    30,
    "javascript-output-based-questions",
    "JavaScript Output-Based Questions",
    "Advanced",
    ["output-based", "hoisting", "event-loop", "this"],
    [
      q(
        296,
        "Predict the output of a hoisting-based code snippet.",
        "For `console.log(a); var a = 1; console.log(b); let b = 2;`, line 1 prints `undefined` because `var a` is hoisted and initialized to `undefined`. Then `console.log(b)` throws `ReferenceError: Cannot access 'b' before initialization` because `let b` sits in the Temporal Dead Zone before `let b = 2`."
      ),
      q(
        297,
        "Predict the output of a Promise, setTimeout(), and async/await code snippet.",
        "For `console.log(1); setTimeout(() => console.log(2), 0); Promise.resolve().then(() => console.log(3)); console.log(4);`, output is `1`, `4`, `3`, `2`. Synchronous lines run first (`1`, `4`), then the high-priority Microtask Queue drains (`3`), and finally the Macrotask Queue runs `setTimeout` (`2`)."
      ),
      q(
        298,
        "Explain the output of a closure and loop-based code snippet.",
        "In `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);`, all three callbacks share one function-scoped `i` which already reached `3` before timers run, logging `3, 3, 3`. Changing `var` to `let` creates a fresh block-scoped binding per iteration, logging `0, 1, 2`."
      ),
      q(
        299,
        "What will be the output of code involving ==, ===, and type coercion?",
        "Classic results: `5 == '5'` is `true` (string coerced to number) while `5 === '5'` is `false`; `1 + '2' + 3` yields `'123'` while `1 + 2 + '3'` yields `'33'`; and `[] == false` is `true` (`Number([])` -> `0`) even though `Boolean([])` in an `if ([])` check is `true`."
      ),
      q(
        300,
        "What will be the output of code involving this, arrow functions, and object methods?",
        "For `const obj = { name: 'Dev', regular() { return this.name; }, arrow: () => this?.name };`: `obj.regular()` returns `'Dev'` (receiver before dot), extracted `const fn = obj.regular; fn()` returns `undefined` or throws `TypeError` (lost receiver in strict mode), and `obj.arrow()` returns `undefined` because arrow functions inherit outer lexical `this`, not `obj`."
      ),
    ]
  ),
];
