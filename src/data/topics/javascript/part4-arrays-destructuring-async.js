import { makeJsTopic, q } from "./helper.js";

export const jsPart4ArraysDestructuringAsync = [
  makeJsTopic(
    18,
    "map-filter-reduce",
    "Map, Filter, Reduce",
    "Intermediate",
    ["map", "filter", "reduce", "arrays"],
    [
      q(
        187,
        "What is the map() method?",
        "`arr.map(callback)` creates and returns a brand-new array of the exact same length by calling `callback(item, index, array)` on every element and storing each returned transformed value without mutating the original array."
      ),
      q(
        188,
        "What is the filter() method?",
        "`arr.filter(predicate)` returns a new array containing only the elements for which `predicate(item, index, array)` returns a truthy value, leaving the original array untouched."
      ),
      q(
        189,
        "What is the reduce() method?",
        "`arr.reduce((acc, item, index, array) => ..., initialValue)` folds an array left-to-right into a single summary value (such as a sum, grouped object, flattened array, or Map) by carrying the accumulator across every iteration."
      ),
      q(
        190,
        "What is the difference between map() and forEach()?",
        "`map()` returns a brand-new transformed array and is chainable with `.filter()`/`.reduce()`, whereas `forEach()` always returns `undefined` and is meant strictly for side effects like logging or DOM updates."
      ),
      q(
        191,
        "What is the difference between filter() and find()?",
        "`filter()` scans the entire array and returns an array of ALL matching items (or `[]` if none match). `find()` stops immediately on the first match and returns that single element (or `undefined` if none match)."
      ),
      q(
        192,
        "What is the difference between find() and findIndex()?",
        "`find()` returns the actual first matching element value (or `undefined`), whereas `findIndex()` returns the zero-based numeric index of that first matching element (or `-1` if not found)."
      ),
      q(
        193,
        "What is the difference between some() and every()?",
        "`some()` returns true if AT LEAST ONE element satisfies the callback (stopping early on the first truthy match). `every()` returns true only if ALL elements satisfy the callback (stopping early on the first falsy result)."
      ),
      q(
        194,
        "What is the flat() method?",
        "`arr.flat(depth)` returns a new array with nested sub-arrays flattened recursively up to the specified `depth` (defaulting to `1`; pass `Infinity` to flatten arbitrary depth) and automatically strips empty sparse slots."
      ),
      q(
        195,
        "What is the flatMap() method?",
        "`arr.flatMap(fn)` runs `.map(fn)` followed by `.flat(1)` in a single pass. It is ideal when mapping each item to zero, one, or multiple output elements (such as expanding tags or dropping items cleanly)."
      ),
      q(
        196,
        "How does reduce() work internally?",
        "If `initialValue` is supplied, `acc` starts as `initialValue` and looping begins at index 0; if omitted, `acc` defaults to the first existing array element and looping begins at the next index (throwing a `TypeError` on empty arrays). On each existing index, `acc` updates to `callback(acc, arr[i], i, arr)`."
      ),
      q(
        197,
        "Can we implement map() using reduce()?",
        "Yes: `const mapWithReduce = (arr, fn) => arr.reduce((acc, item, i, src) => { acc.push(fn(item, i, src)); return acc; }, []);`. Notice `acc.push(...)` keeps complexity O(n), whereas `[...acc, ...]` inside reduce would be O(n^2)."
      ),
      q(
        198,
        "What is the difference between map(), filter(), and reduce()?",
        "`map()` transforms every item 1-to-1 keeping the same array length; `filter()` selects a subset of items (`<= length`) based on a condition; and `reduce()` aggregates an entire array into any single result (number, object, or new array)."
      ),
    ]
  ),

  makeJsTopic(
    19,
    "destructuring-and-spread",
    "Destructuring and Spread",
    "Beginner",
    ["destructuring", "spread", "cloning"],
    [
      q(
        199,
        "What is destructuring in JavaScript?",
        "Destructuring is concise ES6 assignment syntax that unpacks values from arrays or properties from objects directly into distinct variables in one readable statement."
      ),
      q(
        200,
        "What is array destructuring?",
        "Array destructuring unpacks values by position (`const [first, , third = 0] = nums`), letting you skip elements with empty commas, set defaults for `undefined` slots, and swap variables (`[a, b] = [b, a]`)."
      ),
      q(
        201,
        "What is object destructuring?",
        "Object destructuring extracts properties by matching key names regardless of order (`const { name: userName, role = 'user' } = user`), supporting aliasing (`key: localName`) and fallback defaults."
      ),
      q(
        202,
        "What is nested object destructuring?",
        "Nested destructuring reaches deeper levels in one expression (`const { address: { city, pin = '000000' } } = user`). Note that if `address` itself could be missing, default it safely (`address: { city } = {}`) to avoid a TypeError."
      ),
      q(
        203,
        "What is the spread operator?",
        "Spread syntax (`...iterable` or `...obj`) expands elements of an array/string into function arguments or new arrays (`[...a, ...b]`), or copies own enumerable properties into a new object literal (`{ ...a, ...b }`)."
      ),
      q(
        204,
        "What is the spread operator in objects?",
        "Object spread (`{ ...defaults, ...overrides }`) shallowly clones own enumerable properties from one or more objects into a brand-new object, with later matching keys overwriting earlier ones."
      ),
      q(
        205,
        "What is the difference between shallow copy and deep copy?",
        "A shallow copy (`{ ...obj }`, `[...arr]`, `Object.assign`) duplicates only top-level properties, so nested objects/arrays still share memory references with the original. A deep copy (`structuredClone`) recursively duplicates every nested level so mutations never leak between copies."
      ),
      q(
        206,
        "How do you clone an object?",
        "For a shallow clone, use `{ ...obj }` or `Object.assign({}, obj)`. For a true deep clone in modern browsers and Node, use native `structuredClone(obj)` (which handles nested objects, arrays, Dates, Maps, Sets, and circular references)."
      ),
      q(
        207,
        "What is the difference between spread and Object.assign()?",
        "Object spread (`{ ...a, ...b }`) always creates a brand-new plain object cleanly without triggering setters on a target object. `Object.assign(target, src)` mutates `target` in place and invokes setters on `target` if present."
      ),
    ]
  ),

  makeJsTopic(
    20,
    "rest-parameters",
    "Rest Parameters",
    "Beginner",
    ["rest-parameters", "arguments", "spread"],
    [
      q(
        208,
        "What is the rest operator?",
        "The rest syntax (`...rest`) collects multiple remaining values into a single array (or remaining object properties into a plain object) during function parameter lists or destructuring assignments."
      ),
      q(
        209,
        "What are rest parameters?",
        "A rest parameter (`function sum(first, ...others)`) gathers an indefinite number of trailing arguments passed to a function into a real Array named `others`. It must always appear as the final parameter in the function signature."
      ),
      q(
        210,
        "What is the difference between rest and spread operators?",
        "Both use `...`, but in opposite directions: **rest** packs multiple elements or arguments INTO a single array/object (on the receiving side of parameters or destructuring), whereas **spread** unpacks an array/object OUT into individual items or arguments."
      ),
      q(
        211,
        "What is the arguments object?",
        "`arguments` is an older built-in array-like object available inside regular non-arrow functions that holds all passed arguments indexed numerically (`arguments[0]`). Because it is array-like rather than a true Array, methods like `.map()` or `.reduce()` do not exist on it directly."
      ),
      q(
        212,
        "What is the difference between arguments and rest parameters?",
        "Rest parameters (`...args`) produce a genuine `Array` instance supporting `.map`/`.filter`, gather only trailing parameters after named ones, and work inside arrow functions. `arguments` is an array-like object holding all arguments, unavailable inside arrow functions."
      ),
      q(
        213,
        "Can we use rest parameters with arrow functions?",
        "Yes! Arrow functions lack the legacy `arguments` object, so using a rest parameter (`const logAll = (...args) => console.log(args)`) is the clean, standard way to accept variable numbers of arguments in arrow functions."
      ),
    ]
  ),

  makeJsTopic(
    21,
    "promises",
    "Promises",
    "Intermediate",
    ["promises", "async", "combinators"],
    [
      q(
        214,
        "What is a Promise?",
        "A Promise is an object representing the eventual completion or failure of an asynchronous operation and its resulting value. It acts as a placeholder letting you attach success and error handlers without nesting callbacks."
      ),
      q(
        215,
        "What are the different states of a Promise?",
        "A Promise has three mutually exclusive states: **pending** (initial in-progress state), **fulfilled** (resolved successfully with a value), and **rejected** (failed with an error reason). Once settled (fulfilled or rejected), a Promise is immutable and never changes state again."
      ),
      q(
        216,
        "What are resolve() and reject()?",
        "`resolve(value)` and `reject(error)` are callbacks passed into the `new Promise((resolve, reject) => { ... })` executor (or shorthand `Promise.resolve` / `Promise.reject`). Calling `resolve` fulfills the Promise; calling `reject` marks it rejected (subsequent calls are ignored)."
      ),
      q(
        217,
        "What is the then() method?",
        "`promise.then(onFulfilled, onRejected)` registers callbacks to run asynchronously in the microtask queue when the Promise settles, and returns a brand-new Promise resolving to the callback's return value so operations can chain cleanly."
      ),
      q(
        218,
        "What is the catch() method?",
        "`promise.catch(onRejected)` handles any rejection from earlier in the Promise chain (equivalent to `.then(undefined, onRejected)`) and returns a new resolved Promise unless the catch block itself re-throws."
      ),
      q(
        219,
        "What is the finally() method?",
        "`promise.finally(onFinally)` runs cleanup logic once the Promise settles—regardless of fulfillment or rejection—without receiving the value/error and forwarding the original outcome downward transparently."
      ),
      q(
        220,
        "What is Promise chaining?",
        "Promise chaining sequences multiple asynchronous steps cleanly by returning values or new Promises from `.then()` handlers (`fetchUser().then(getOrders).then(render).catch(handleErr)`), eliminating nested callback pyramids."
      ),
      q(
        221,
        "What is Promise.all()?",
        "`Promise.all(iterable)` runs Promises concurrently and resolves with an array of all results in input order once EVERY Promise fulfills—but rejects immediately ('fail-fast') if ANY single Promise rejects."
      ),
      q(
        222,
        "What is Promise.allSettled()?",
        "`Promise.allSettled(iterable)` waits until EVERY input Promise settles (whether fulfilled or rejected) and always resolves with an array of status descriptor objects (`{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }`)."
      ),
      q(
        223,
        "What is Promise.race()?",
        "`Promise.race(iterable)` settles with the exact outcome (fulfillment OR rejection) of whichever Promise settles first—commonly used to implement request timeouts against a timer rejection."
      ),
      q(
        224,
        "What is Promise.any()?",
        "`Promise.any(iterable)` resolves as soon as the FIRST Promise fulfills, ignoring earlier rejections. Only if ALL Promises reject does it reject with an `AggregateError` containing all rejection reasons."
      ),
      q(
        225,
        "What is the difference between Promise.all() and Promise.allSettled()?",
        "`Promise.all()` fails fast on the first rejection and discards the rest of the results, making it ideal when all tasks are strictly required together. `Promise.allSettled()` never short-circuits and reports the individual success or failure status of every Promise."
      ),
    ]
  ),

  makeJsTopic(
    22,
    "async-await",
    "Async/Await",
    "Intermediate",
    ["async-await", "promises", "fetch"],
    [
      q(
        226,
        "What is async/await?",
        "`async/await` is ES2017 syntactic sugar built on top of Promises that lets you write asynchronous Promise-based logic in clean, readable top-to-bottom synchronous-looking code."
      ),
      q(
        227,
        "What is the difference between async/await and Promises?",
        "`async/await` uses Promises underneath rather than replacing them. `.then()` chains are useful for quick transforms or combinators like `Promise.all`, while `async/await` makes complex multi-step control flow, loops, and `try...catch` error handling much clearer."
      ),
      q(
        228,
        "What does an async function return?",
        "An `async` function ALWAYS returns a Promise. If it returns a regular value like `42`, JavaScript automatically wraps it in a fulfilled Promise (`Promise.resolve(42)`); if it throws an error, it returns a rejected Promise."
      ),
      q(
        229,
        "What does the await keyword do?",
        "`await` pauses execution of the enclosing `async` function (without blocking the main JS thread or other events!) until the awaited Promise settles, unwrapping its resolved value or throwing its rejection reason."
      ),
      q(
        230,
        "How do you handle errors in async/await?",
        "Wrap `await` expressions inside a standard `try { ... } catch (err) { ... } finally { ... }` block (which catches both synchronous throws and awaited rejections), or attach `.catch()` when calling the async function."
      ),
      q(
        231,
        "What is the difference between sequential and parallel execution using async/await?",
        "Writing `await a(); await b();` runs `b` only after `a` finishes (sequential, slower if independent). Starting them together with `await Promise.all([a(), b()])` runs both concurrently in the time of the slowest call."
      ),
      q(
        232,
        "What is fetch() API?",
        "`fetch(url, options)` is the modern Promise-based Web/Node API for making HTTP requests (`GET`, `POST`, etc.) returning a `Response` Promise. Remember `fetch()` only rejects on network failures—not on HTTP 404/500 statuses—so always check `if (!res.ok)`."
      ),
      q(
        233,
        "What is the difference between fetch() and XMLHttpRequest?",
        "`fetch()` uses modern Promises, integrates cleanly with `async/await`, `AbortController`, and streams, and works across Workers and Node. `XMLHttpRequest` uses an older callback/event API, though it natively exposes upload progress events (`xhr.upload.onprogress`) which standard `fetch()` lacks."
      ),
    ]
  ),

  makeJsTopic(
    23,
    "event-loop",
    "Event Loop",
    "Intermediate",
    ["event-loop", "microtasks", "macrotasks"],
    [
      q(
        234,
        "What is the event loop?",
        "The Event Loop is the runtime coordinator connecting the Call Stack, Web/Node APIs, Microtask Queue, and Macrotask Queue so single-threaded JavaScript can execute non-blocking asynchronous callbacks once synchronous code finishes."
      ),
      q(
        235,
        "How does the JavaScript event loop work?",
        "First, synchronous code runs to completion until the Call Stack is empty. Next, the Event Loop drains the ENTIRE Microtask Queue completely, allows browser rendering if needed, pops ONE task from the Macrotask Queue onto the Call Stack, drains Microtasks again, and repeats continuously."
      ),
      q(
        236,
        "What is the call stack?",
        "The Call Stack is a Last-In, First-Out (LIFO) stack tracking currently executing function contexts. Calling a function pushes a frame onto the stack, and returning pops it off; unbounded recursion overflows it with a `RangeError`."
      ),
      q(
        237,
        "What is the callback queue?",
        "The Callback Queue (also called the Task or Macrotask Queue) holds completed asynchronous callbacks from `setTimeout`, `setInterval`, DOM events, and I/O tasks waiting for the Call Stack and Microtask Queue to clear."
      ),
      q(
        238,
        "What is the microtask queue?",
        "The Microtask Queue is a high-priority queue holding Promise `.then`/`.catch`/`.finally` handlers, code resuming after `await`, `queueMicrotask()`, and `MutationObserver` callbacks. It drains completely right after each turn before any macrotask runs."
      ),
      q(
        239,
        "What is the difference between microtasks and macrotasks?",
        "Microtasks (`Promise.then`, `await` continuations, `queueMicrotask`) have higher priority: the Event Loop drains ALL queued microtasks (including newly added ones) after every turn before rendering or popping ONE macrotask (`setTimeout`, `setInterval`, click, I/O)."
      ),
      q(
        240,
        "How does setTimeout() work?",
        "`setTimeout(fn, delay)` registers a timer in the host runtime (Browser Web API / Node libuv) and returns a timer ID immediately. Once at least `delay` ms elapse, `fn` enters the Macrotask Queue—so `delay` is a minimum wait time, not an exact guarantee."
      ),
      q(
        241,
        "What is the difference between setTimeout() and setInterval()?",
        "`setTimeout()` schedules a callback to run once after a minimum delay (`clearTimeout` cancels it). `setInterval()` schedules a callback repeatedly every `delay` ms (`clearInterval` stops it), though heavy callbacks can cause intervals to queue back-to-back unless chained via recursive `setTimeout`."
      ),
      q(
        242,
        "Why do Promises execute before setTimeout() callbacks?",
        "Promise reactions (`.then`, `.catch`, post-`await` code) are placed in the high-priority Microtask Queue, whereas `setTimeout()` callbacks enter the Macrotask Queue. Because the Event Loop empties the entire Microtask Queue before taking the next Macrotask, Promises always run first."
      ),
    ]
  ),
];
