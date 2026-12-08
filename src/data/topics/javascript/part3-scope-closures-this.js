import { makeJsTopic, q } from "./helper.js";

export const jsPart3ScopeClosuresThis = [
  makeJsTopic(
    11,
    "scope-and-lexical-scope",
    "Scope and Lexical Scope",
    "Intermediate",
    ["scope", "lexical-scope", "scope-chain"],
    [
      q(
        129,
        "What is scope in JavaScript?",
        "Scope determines the accessibility and lifetime of variables, functions, and objects during runtime. It controls where a variable can be read or modified and prevents naming collisions across unrelated parts of a program."
      ),
      q(
        130,
        "What are the different types of scope?",
        "JavaScript has Global Scope, Function (Local) Scope, Block Scope (introduced by let and const inside `{}`), and Module Scope (per-file top-level isolation inside ES Modules)."
      ),
      q(
        131,
        "What is global scope?",
        "Variables declared outside any function, block, or ES module live in the global scope and are accessible throughout the entire script. In browsers, top-level var declarations attach to `window`, whereas let/const and ES modules keep top-level bindings clean."
      ),
      q(
        132,
        "What is function scope?",
        "Variables declared inside a function (with var, let, or const) belong strictly to that function and cannot be accessed from outside it. Notice that `var` ignores `{}` blocks like `if` or `for` and stays scoped to the nearest enclosing function."
      ),
      q(
        133,
        "What is block scope?",
        "Block scope restricts variables declared with `let` and `const` (and strict-mode functions/classes) strictly inside the nearest `{ ... }` block (such as `if`, `for`, or `while`). Once the block finishes executing, those variables are no longer accessible outside it."
      ),
      q(
        134,
        "What is lexical scope?",
        "Lexical (static) scope means a function's variable visibility is determined by where it is physically written in the source code, not by where or how it is called at runtime. An inner function always has access to variables in its enclosing outer scopes."
      ),
      q(
        135,
        "What is scope chaining?",
        "Scope chaining is the linked hierarchy of nested lexical environments connecting an inner execution context to its outer parent scopes up to global scope. JavaScript walks up this chain one level at a time whenever resolving a variable."
      ),
      q(
        136,
        "What is the difference between block scope and function scope?",
        "Function scope confines variables (`var`, `let`, `const`) to an entire function body. Block scope confines variables (`let`, `const`) to any curly-brace block (`if`, `for`, `{}`), preventing accidental loop or conditional variable leakage."
      ),
      q(
        137,
        "What is the difference between global and local variables?",
        "Global variables live for the entire program lifetime and can be accessed anywhere, increasing risk of accidental overwrites. Local variables exist inside a specific function or block only while needed, making code safer and easier to garbage-collect."
      ),
      q(
        138,
        "What is variable shadowing?",
        "Variable shadowing occurs when a variable declared in an inner scope uses the exact same identifier as one in an outer scope. Inside that inner scope, references resolve to the inner variable while leaving the outer variable untouched."
      ),
      q(
        139,
        "How does JavaScript find a variable in the scope chain?",
        "The engine checks the current local scope first; if not found, it walks outward through each enclosing outer Lexical Environment step by step until reaching global scope. If the identifier still cannot be found, reading it throws a ReferenceError."
      ),
    ]
  ),

  makeJsTopic(
    12,
    "hoisting",
    "Hoisting",
    "Beginner",
    ["hoisting", "tdz", "var", "let", "const"],
    [
      q(
        140,
        "What is hoisting?",
        "Hoisting is JavaScript's behavior during an execution context's Creation Phase where variable and function declarations are registered in memory before any code runs line by line. Only declarations are hoisted—runtime assignments happen in place during execution."
      ),
      q(
        141,
        "How does hoisting work with var?",
        "var declarations are hoisted to the top of their enclosing function (or global scope) and immediately initialized with `undefined`. Reading a var variable before its assignment line therefore returns `undefined` instead of throwing an error."
      ),
      q(
        142,
        "How does hoisting work with let and const?",
        "let and const declarations are hoisted to the top of their block scope, but they remain completely uninitialized in the Temporal Dead Zone (TDZ) until execution reaches their declaration line. Accessing them earlier throws a ReferenceError."
      ),
      q(
        143,
        "Are function declarations hoisted?",
        "Yes, function declarations are fully hoisted along with their function body during the creation phase. This allows calling a declared function earlier in the same scope before its definition line."
      ),
      q(
        144,
        "Are function expressions hoisted?",
        "No, function expressions follow the hoisting rule of the variable holding them (`var`, `let`, or `const`). Calling `fn()` early throws `TypeError: fn is not a function` when declared with `var` (since `fn` is `undefined`), or `ReferenceError` when declared with `let`/`const`."
      ),
      q(
        145,
        "What is the temporal dead zone (TDZ)?",
        "The Temporal Dead Zone is the period between entering a block scope and executing the actual `let`, `const`, or `class` initialization statement. Reading or writing the variable while it sits in the TDZ throws a ReferenceError."
      ),
      q(
        146,
        "What happens when we access a variable before declaration?",
        "If declared with `var`, it evaluates to `undefined`. If declared with `let` or `const`, it throws `ReferenceError: Cannot access '...' before initialization` because of the TDZ; if never declared at all, it throws `ReferenceError: ... is not defined`."
      ),
      q(
        147,
        "How does hoisting work with arrow functions?",
        "Arrow functions are function expressions assigned to variables (`const sum = () => ...`), so they are never hoisted as callable functions. Accessing a `const`/`let` arrow function before its declaration throws a ReferenceError."
      ),
      q(
        148,
        "What is the difference between variable hoisting and function hoisting?",
        "Variable hoisting with `var` only sets aside the name initialized to `undefined` (or leaves `let`/`const` uninitialized in TDZ). Function declaration hoisting registers both the function name and its complete executable body upfront, and function declarations take precedence over `var` names during creation."
      ),
    ]
  ),

  makeJsTopic(
    13,
    "closures",
    "Closures",
    "Intermediate",
    ["closures", "lexical-scope", "memory"],
    [
      q(
        149,
        "What is a closure?",
        "A closure is a function bundled together with references to its surrounding lexical environment. It allows an inner function to remember and continue accessing variables from its outer function even after the outer function has finished returning."
      ),
      q(
        150,
        "How do closures work internally?",
        "When an inner function is created, JavaScript attaches an internal `[[Environment]]` reference pointing to the outer function's Lexical Environment. If the inner function outlives the outer call (for example, returned or passed to a timer), the engine keeps referenced outer variables alive on the heap instead of discarding them when the stack frame pops."
      ),
      q(
        151,
        "What are the practical uses of closures?",
        "Practical uses include data privacy/encapsulation, function factories (`makeMultiplier`), memoization caches, debouncing and throttling helpers, once-only wrappers, module patterns, and state capture inside event handlers or React hooks."
      ),
      q(
        152,
        "How can closures be used to create private variables?",
        "By declaring variables inside an outer factory function and returning only public methods that read or update them, external code cannot touch those inner variables directly—achieving genuine privacy without exposing properties on the returned object."
      ),
      q(
        153,
        "What is a closure-based counter?",
        "A closure-based counter defines `let count = 0` inside a `createCounter()` function and returns `{ increment, getCount }` methods. Each call updates the private `count` preserved in the closure without exposing `count` globally."
      ),
      q(
        154,
        "What is the relationship between closures and lexical scope?",
        "Lexical scope is the rule that inner functions see outer variables based on source code placement; closure is the runtime mechanism that preserves that outer lexical scope in memory so the inner function can keep using it after the outer function returns."
      ),
      q(
        155,
        "What happens when a closure accesses an updated variable?",
        "Closures store live references to outer variables, not frozen value copies. Therefore, whenever the outer variable updates later, calling the closure reads the latest updated value—which also explains the classic `for (var i...)` `setTimeout` bug."
      ),
      q(
        156,
        "Can closures cause memory leaks?",
        "Yes, if a long-lived closure (such as an uncleaned `setInterval`, `window` listener, or global cache) retains references to large objects or detached DOM elements that are no longer needed. Removing unused listeners/timers frees those closure references cleanly."
      ),
      q(
        157,
        "What is the difference between closure and scope?",
        "Scope defines visibility rules for variables within blocks and functions. A closure is the combination of a function and its preserved outer lexical scope allowing variables to survive after the parent execution context ends."
      ),
    ]
  ),

  makeJsTopic(
    14,
    "this-keyword",
    "this Keyword",
    "Intermediate",
    ["this", "arrow-functions", "methods"],
    [
      q(
        158,
        "What is the this keyword?",
        "`this` is a dynamic context binding inside functions and classes that refers to the execution object on which the code is operating. For regular functions, `this` is determined at call time (how the function is invoked), not where it is defined."
      ),
      q(
        159,
        "How does this behave in a regular function?",
        "In a standalone regular function call (`fn()`), `this` defaults to the global object (`window`) in non-strict mode and `undefined` in strict mode or ES Modules. When called via a method (`obj.fn()`), `call`/`apply`/`bind`, or `new`, `this` follows that explicit/receiver binding."
      ),
      q(
        160,
        "How does this behave in an arrow function?",
        "Arrow functions do not create their own `this` binding at all. Instead, they inherit `this` lexically from the enclosing scope where they were created, and `call()`, `apply()`, or `bind()` cannot override an arrow function's `this`."
      ),
      q(
        161,
        "How does this behave inside an object method?",
        "When invoked as `obj.method()`, `this` points to `obj` (the object before the dot). However, if you detach the method (`const fn = obj.method; fn()`), it loses its implicit receiver and falls back to `undefined` (strict) or global."
      ),
      q(
        162,
        "What is the value of this in the global context?",
        "In classic browser scripts, top-level global `this` refers to `window` (and `globalThis`). Inside ES Modules (`type='module'`) and strict-mode functions, top-level or standalone `this` is `undefined` (and in Node CommonJS files, top-level `this` is `module.exports`)."
      ),
      q(
        163,
        "How does this behave inside a constructor function?",
        "When invoked with `new Person('Asha')`, JavaScript creates a brand-new empty object linked to `Person.prototype` and binds `this` inside `Person` to that new instance (returning `this` automatically unless the constructor returns another object)."
      ),
      q(
        164,
        "How does this behave inside a class?",
        "Inside a class constructor and prototype methods (which automatically run in strict mode), `this` points to the class instance—unless a method is passed unbound as a callback (`btn.onclick = instance.handle`), in which case `this` becomes `undefined` unless bound or written as a class-field arrow function."
      ),
      q(
        165,
        "Why does this behave differently in arrow and regular functions?",
        "Regular functions determine `this` dynamically based on the call site so methods work on any receiver object. Arrow functions intentionally skip dynamic `this` binding and inherit enclosing `this` lexically, solving lost-`this` bugs inside nested callbacks (`setTimeout`, `.map`)."
      ),
    ]
  ),

  makeJsTopic(
    15,
    "call-apply-bind",
    "Call, Apply, Bind",
    "Intermediate",
    ["call", "apply", "bind", "this"],
    [
      q(
        166,
        "What are call(), apply(), and bind()?",
        "They are built-in methods on `Function.prototype` that let you explicitly control what object `this` refers to when executing a function, along with passing arguments to it."
      ),
      q(
        167,
        "What is the difference between call(), apply(), and bind()?",
        "`call(ctx, a, b)` invokes the function immediately passing arguments individually; `apply(ctx, [a, b])` invokes it immediately passing arguments as an array; `bind(ctx, a)` does NOT run immediately—it returns a new function permanently bound to `ctx` and optional preset args."
      ),
      q(
        168,
        "What is function borrowing?",
        "Function borrowing means using a method belonging to one object or prototype on another unrelated object that lacks that method by setting `this` explicitly via `call()` or `apply()`."
      ),
      q(
        169,
        "How can call() be used to borrow a method?",
        "For example, an object `user2` without a `greet` method can run `user1.greet.call(user2, 'Hello')`, or an array-like object can borrow array slicing via `Array.prototype.slice.call(arrayLike)`."
      ),
      q(
        170,
        "How can apply() pass arguments to a function?",
        "`apply()` takes the desired `this` context as its first argument and an array (or array-like) of arguments as its second argument (`fn.apply(ctx, [1, 2, 3])`), spreading them into individual parameters—largely superseded today by spread syntax `fn(...args)`."
      ),
      q(
        171,
        "How does bind() permanently bind a function's this value?",
        "`bind(ctx)` creates and returns a new exotic bound wrapper function storing `ctx` internally; subsequent calls (even with `.call()` or detached callbacks) always forward `ctx` as `this`, except when invoked with `new`, which takes precedence."
      ),
    ]
  ),

  makeJsTopic(
    16,
    "callback-functions",
    "Callback Functions",
    "Beginner",
    ["callbacks", "async", "promises"],
    [
      q(
        172,
        "What are callback functions?",
        "A callback function is a function passed as an argument to another function so that the receiving function can invoke ('call back') it immediately or later after finishing some work."
      ),
      q(
        173,
        "Why are callback functions used in JavaScript?",
        "Callbacks allow customizing generic operations (like `arr.map` or `sort`) and let single-threaded JavaScript react asynchronously when events click, timers expire, or network responses arrive without blocking."
      ),
      q(
        174,
        "What is a synchronous callback?",
        "A synchronous callback executes immediately before the outer higher-order function finishes returning—examples include callbacks passed to `Array.prototype.map()`, `.filter()`, `.forEach()`, and `.sort()`."
      ),
      q(
        175,
        "What is an asynchronous callback?",
        "An asynchronous callback is deferred to execute later via the event loop after an async operation completes—such as `setTimeout(cb, 1000)`, DOM `addEventListener('click', cb)`, or older Node file-read callbacks."
      ),
      q(
        176,
        "What is callback hell?",
        "Callback hell (the Pyramid of Doom) occurs when multiple dependent asynchronous operations are deeply nested inside one another's callbacks, making code hard to read, debug, and handle errors uniformly."
      ),
      q(
        177,
        "How can you avoid callback hell?",
        "Avoid callback hell by converting callback APIs into Promises, flattening chains with `.then()` or `async/await` with `try...catch`, splitting steps into named functions, and running independent tasks via `Promise.all()`."
      ),
      q(
        178,
        "What is the difference between a callback and a Promise?",
        "Callbacks hand control to third-party code (Inversion of Control) with no guarantee against calling twice or swallowing errors. A Promise returns a standardized object with guaranteed one-time settlement, clean `.then`/`.catch` chaining, and seamless `async/await` integration."
      ),
      q(
        179,
        "What is an error-first callback?",
        "The Node.js error-first callback convention passes `(err, result)` where the first parameter is `null`/`undefined` on success and an `Error` instance on failure—ensuring callers always check errors before reading `result`."
      ),
    ]
  ),

  makeJsTopic(
    17,
    "higher-order-functions",
    "Higher-Order Functions",
    "Intermediate",
    ["higher-order-functions", "first-class", "callbacks"],
    [
      q(
        180,
        "What are higher-order functions?",
        "A Higher-Order Function (HOF) is a function that takes one or more functions as arguments, returns a function as its result, or does both."
      ),
      q(
        181,
        "How do higher-order functions work?",
        "Because functions are first-class objects in JavaScript, a HOF receives a function reference (or builds a new inner function using closures) and delegates specific behavior to it while handling shared looping, timing, logging, or caching around it."
      ),
      q(
        182,
        "What is the difference between a higher-order function and a callback?",
        "The higher-order function is the outer function that accepts or returns a function (`arr.map`, `debounce`). The callback is the inner function passed as an argument to be invoked inside the higher-order function (`x => x * 2`)."
      ),
      q(
        183,
        "What are practical examples of higher-order functions?",
        "Built-in examples include `map`, `filter`, `reduce`, `sort`, and `addEventListener`. Custom examples include `debounce(fn, delay)`, `throttle(fn, limit)`, `memoize(fn)`, `once(fn)`, Express route middlewares, and React Higher-Order Components."
      ),
      q(
        184,
        "Why are functions called first-class citizens in JavaScript?",
        "Functions are first-class citizens because JavaScript treats them like ordinary values: they can be stored in variables, kept inside arrays/objects, passed into functions, and returned from functions."
      ),
      q(
        185,
        "How can you return a function from another function?",
        "Simply return a function declaration, expression, or arrow function from the outer function (`const multiplyBy = (k) => (n) => n * k;`). The returned function forms a closure remembering `k`."
      ),
      q(
        186,
        "How can you pass a function as an argument?",
        "Pass the function identifier itself without parentheses (`button.addEventListener('click', handleClick)`) or pass an inline arrow/function expression (`nums.filter((n) => n > 5)`)."
      ),
    ]
  ),
];
