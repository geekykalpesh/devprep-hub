import { makeJsTopic, q } from "./helper.js";

export const jsPart2LoopsArraysObjectsStrings = [
  makeJsTopic(
    6,
    "loops",
    "Loops",
    "Beginner",
    ["loops", "for-in", "for-of", "while"],
    [
      q(
        57,
        "What are loops in JavaScript?",
        "Loops repeatedly execute a block of code as long as a specified condition holds or across items in a collection. Common loops in JavaScript include for, while, do...while, for...of, and for...in."
      ),
      q(
        58,
        "What is the difference between for, while, and do-while loops?",
        "A for loop bundles initialization, condition, and increment cleanly for counted iterations. A while loop checks its condition before every pass for unknown iteration counts, whereas a do...while loop checks its condition at the end so the body always runs at least once."
      ),
      q(
        59,
        "What is the difference between break and continue?",
        "break immediately exits the innermost loop (or switch) completely. continue skips only the rest of the current iteration and jumps straight to the next loop pass."
      ),
      q(
        60,
        "What is the difference between for...in and for...of?",
        "for...in iterates over an object's enumerable string property keys (including inherited prototype keys unless filtered). for...of iterates directly over the values of any iterable such as Arrays, Strings, Maps, Sets, and NodeLists."
      ),
      q(
        61,
        "What is a nested loop?",
        "A nested loop is a loop placed inside the body of another loop, so the inner loop finishes all its passes for every single step of the outer loop. It is commonly used for 2D grids or pairing items, usually having O(n * m) or O(n^2) time complexity."
      ),
      q(
        62,
        "What is an infinite loop?",
        "An infinite loop occurs when a loop's stopping condition never becomes false (for example, `while (true)` without a break, or forgetting to increment a counter). In browsers or single-threaded Node, it permanently freezes the event loop and UI."
      ),
      q(
        63,
        "What is the difference between forEach() and for...of?",
        "for...of supports break, continue, early return from the enclosing function, and sequential await inside async functions. Array.prototype.forEach() invokes a callback per element, ignores break/continue, and does not await async callbacks."
      ),
      q(
        64,
        "When should you use for...in and for...of?",
        "Use for...of for arrays, strings, Maps, Sets, and general iterables, especially when you need break or async/await. Use for...in (with Object.hasOwn) or `for (const [k, v] of Object.entries(obj))` when inspecting plain object keys."
      ),
    ]
  ),

  makeJsTopic(
    7,
    "functions",
    "Functions",
    "Beginner",
    ["functions", "arrow-functions", "iife", "recursion"],
    [
      q(
        65,
        "What is a function in JavaScript?",
        "A function is a reusable block of code designed to perform a specific task, accept inputs (parameters), and optionally return a value. In JavaScript, functions are first-class objects that can be stored in variables, passed as arguments, and returned from other functions."
      ),
      q(
        66,
        "What are the different types of functions?",
        "Main function forms in JavaScript include Function Declarations, Function Expressions, Anonymous Functions, Arrow Functions, IIFEs, Callback Functions, Higher-Order Functions, Recursive Functions, Constructor Functions, Async Functions, and Generator Functions."
      ),
      q(
        67,
        "What is a function declaration?",
        "A function declaration defines a named function using the `function name(params) { ... }` statement syntax at top level or inside a block. Function declarations are fully hoisted, allowing them to be called before their definition line."
      ),
      q(
        68,
        "What is a function expression?",
        "A function expression creates a function as part of an expression, usually assigned to a variable (`const add = function(a, b) { return a + b; };`). Unlike declarations, it is not hoisted with its implementation and cannot be called before assignment."
      ),
      q(
        69,
        "What is the difference between function declaration and function expression?",
        "Function declarations are hoisted with their body so you can invoke them earlier in the file and must have a name. Function expressions are created when execution reaches their assignment line, follow variable TDZ/hoisting rules, and can be anonymous or passed inline."
      ),
      q(
        70,
        "What is an anonymous function?",
        "An anonymous function is a function without an identifier name, commonly written as a callback (`arr.map(function (x) { return x * 2; })`) or arrow function. Naming callbacks when practical helps stack traces show clearer debugging names."
      ),
      q(
        71,
        "What is an arrow function?",
        "An arrow function (`(a, b) => a + b`) is concise ES6 syntax with implicit return for single expressions. It does not create its own this, arguments, or prototype, instead inheriting this lexically from its surrounding scope."
      ),
      q(
        72,
        "What is the difference between arrow functions and regular functions?",
        "Regular functions bind this dynamically at call time, provide an arguments object, and can be called with new as constructors. Arrow functions capture this lexically from the enclosing scope, lack arguments and prototype, and throw a TypeError if called with new."
      ),
      q(
        73,
        "What is an immediately invoked function expression (IIFE)?",
        "An IIFE (`(() => { ... })()`) is a function executed immediately at definition time. Before ES6 let/const blocks and modules existed, developers used IIFEs to create private scope and avoid polluting the global object."
      ),
      q(
        74,
        "What are default parameters?",
        "Default parameters (`function greet(name = 'Guest')`) assign fallback values when an argument is omitted or explicitly passed as undefined. Passing null, 0, or false keeps that passed value instead of triggering the default."
      ),
      q(
        75,
        "What is recursion?",
        "Recursion is a technique where a function calls itself on a smaller subproblem until it hits a base case that stops the calls. Without a reachable base case, recursion exhausts the call stack and throws a RangeError."
      ),
      q(
        76,
        "What is function currying?",
        "Currying transforms a function taking multiple arguments (`fn(a, b, c)`) into a chain of single-argument functions (`fn(a)(b)(c)`). It relies on closures so later calls retain access to earlier arguments, aiding specialization and composition."
      ),
      q(
        77,
        "What is function composition?",
        "Function composition combines multiple small single-purpose functions into a pipeline where the output of one becomes the input of the next (`compose(f, g)(x) = f(g(x))`). It keeps data transformations modular, readable, and easy to test."
      ),
      q(
        78,
        "What is a pure function?",
        "A pure function always returns the same output for identical arguments and causes zero side effects (it never mutates inputs, globals, network state, or DOM). Pure functions are deterministic, cacheable via memoization, and central to React reducers."
      ),
      q(
        79,
        "What is an impure function?",
        "An impure function either depends on external mutable state (such as Date.now() or Math.random()) or causes side effects like mutating arguments, writing to console, mutating the DOM, or making API requests."
      ),
      q(
        80,
        "What is a first-class function?",
        "First-class functions mean functions in JavaScript are treated like any other value. You can assign a function to a variable, pass it into another function as an argument, return it from a function, and store it inside objects or arrays."
      ),
      q(
        81,
        "What is function hoisting?",
        "Function hoisting lifts function declarations during the execution context's creation phase so both the identifier and the function body exist before line-by-line execution starts. Function expressions and arrow functions stored in const/let are NOT hoisted as callable functions."
      ),
      q(
        82,
        "What is the difference between synchronous and asynchronous functions?",
        "A synchronous function executes top-to-bottom on the call stack and blocks subsequent lines until it finishes returning. An asynchronous function (such as one marked async or wrapping timers/Promises) initiates non-blocking work and returns a Promise while the rest of the script continues."
      ),
      q(
        83,
        "What is a generator function?",
        "A generator function (`function* gen() { yield 1; yield 2; }`) returns an iterator that can pause at each yield expression and resume later via `.next()`. Generators are useful for lazy infinite sequences and custom iteration protocols."
      ),
      q(
        84,
        "What is the difference between return and console.log()?",
        "return outputs a value back to the caller expression and immediately ends the function's execution. console.log() only prints debugging text to the console and leaves the function returning undefined unless return is also used."
      ),
    ]
  ),

  makeJsTopic(
    8,
    "arrays-and-array-methods",
    "Arrays and Array Methods",
    "Beginner",
    ["arrays", "array-methods", "slice", "splice"],
    [
      q(
        85,
        "What is an array in JavaScript?",
        "An array is an ordered, zero-indexed collection of values stored in a special Object whose length updates dynamically. JavaScript arrays can hold mixed types (numbers, strings, objects, other arrays) and expose rich prototype methods."
      ),
      q(
        86,
        "How do you create an array?",
        "The standard way is array literal syntax (`const nums = [1, 2, 3]`). You can also use `Array.from(iterable, mapFn)` to convert array-likes or build ranges, or `Array.of(...)` (avoiding `new Array(5)`'s sparse empty-slot quirk)."
      ),
      q(
        87,
        "What is the difference between an array and an object?",
        "Arrays store ordered lists indexed by sequential non-negative integers (`0, 1, 2`) with a `.length` property and iteration methods like `map`/`filter`. Plain objects store unordered key-value dictionaries keyed by strings or Symbols."
      ),
      q(
        88,
        "What is the difference between push() and pop()?",
        "push() appends one or more elements to the end of an array and returns the new length, while pop() removes and returns the last element (or undefined if empty). Both mutate the array in place in O(1) amortized time."
      ),
      q(
        89,
        "What is the difference between shift() and unshift()?",
        "unshift() adds elements to the beginning (index 0) and returns the new length, while shift() removes and returns the first element. Unlike push/pop, both shift every remaining item in memory, taking O(n) time."
      ),
      q(
        90,
        "What is the splice() method?",
        "splice(start, deleteCount, ...items) mutates an array in place by removing, replacing, or inserting elements at any index and returns an array of the deleted items. ES2023 also introduced `toSpliced()` as a non-mutating copy alternative."
      ),
      q(
        91,
        "What is the slice() method?",
        "slice(start, end) returns a shallow copy of a portion of an array from `start` up to (but not including) `end` without modifying the original array. Negative indices count backward from the end (`arr.slice(-2)` gets the last two elements)."
      ),
      q(
        92,
        "What is the difference between slice() and splice()?",
        "slice() is non-mutating and extracts a sub-array copy, whereas splice() mutates the original array directly by deleting or inserting items and returns the removed items."
      ),
      q(
        93,
        "What is the reverse() method?",
        "reverse() reverses the element order of an array in place and returns the mutated array reference. When immutability is needed (like React state), use `[...arr].reverse()` or ES2023's non-mutating `arr.toReversed()`."
      ),
      q(
        94,
        "What is the sort() method?",
        "sort(compareFn) sorts an array in place using a comparator and returns that mutated reference. Without a comparator callback, JavaScript converts elements to strings and sorts alphabetically by UTF-16 code units, so `[10, 2].sort()` gives `[10, 2]`."
      ),
      q(
        95,
        "How do you sort numbers in ascending and descending order?",
        "Pass a numeric comparator: `arr.sort((a, b) => a - b)` sorts ascending and `arr.sort((a, b) => b - a)` sorts descending. To avoid mutating the original array, sort a shallow copy `[...arr].sort(...)` or call `arr.toSorted(...)`."
      ),
      q(
        96,
        "What is the includes() method?",
        "includes(value, fromIndex) returns a boolean indicating whether an array contains a given value. Unlike indexOf(), includes() handles NaN accurately (`[NaN].includes(NaN)` is true)."
      ),
      q(
        97,
        "What is the indexOf() method?",
        "indexOf(value, fromIndex) searches from left to right using strict === equality and returns the first matching index, or -1 if absent. Note that indexOf(NaN) always returns -1 because NaN !== NaN."
      ),
      q(
        98,
        "What is the find() method?",
        "find(predicate) runs a test callback on each element and returns the value of the first matching element (or undefined if none match), stopping early as soon as a match is found."
      ),
      q(
        99,
        "What is the findIndex() method?",
        "findIndex(predicate) returns the zero-based index of the first element satisfying the predicate function, or -1 if no element matches. Unlike indexOf(), it accepts a callback and works cleanly on arrays of objects."
      ),
      q(
        100,
        "What is the some() method?",
        "some(predicate) returns true if at least one element in the array passes the predicate test, short-circuiting on the first truthy match. On an empty array, some() returns false."
      ),
      q(
        101,
        "What is the every() method?",
        "every(predicate) returns true only if every element in the array passes the predicate test, short-circuiting immediately to false on the first failure. On an empty array, every() returns true (vacuous truth)."
      ),
    ]
  ),

  makeJsTopic(
    9,
    "objects-and-object-methods",
    "Objects and Object Methods",
    "Beginner",
    ["objects", "freeze", "seal", "object-methods"],
    [
      q(
        102,
        "What is an object in JavaScript?",
        "An object is a dynamic collection of key-value pairs where keys are strings or Symbols and values can be any data type, including functions (methods) and nested objects. Almost every non-primitive structure in JavaScript builds on objects."
      ),
      q(
        103,
        "How do you create an object?",
        "The most common way is object literal syntax (`const user = { name: 'Asha', age: 25 }`). You can also construct objects via `new Object()`, `Object.create(proto)`, constructor functions, or ES6 `class` definitions."
      ),
      q(
        104,
        "What are object properties and methods?",
        "Properties are key-value pairs holding data on an object (`user.name`), while methods are properties whose values are functions defining actions on that object (`user.greet()`)."
      ),
      q(
        105,
        "What is the difference between dot notation and bracket notation?",
        "Dot notation (`obj.name`) is concise for static valid identifier keys. Bracket notation (`obj[keyVar]` or `obj['first-name']`) evaluates dynamic variables, strings with spaces/hyphens, or numeric keys."
      ),
      q(
        106,
        "How do you add a property to an object?",
        "You can assign directly with dot or bracket notation (`user.role = 'admin'` or `user[dynamicKey] = true`) as long as the object is not frozen or sealed. For immutable updates, create a new object with spread (`{ ...user, role: 'admin' }`)."
      ),
      q(
        107,
        "How do you delete a property from an object?",
        "Use the `delete` operator (`delete user.tempField`) to remove an own property from a mutable object. For immutable state updates, use rest destructuring (`const { tempField, ...rest } = user`) instead of mutating."
      ),
      q(
        108,
        "What is object shorthand syntax?",
        "Introduced in ES6, property shorthand lets you write `{ name, age }` instead of `{ name: name, age: age }` when the variable name matches the property key, and method shorthand `{ greet() {} }` instead of `{ greet: function() {} }`."
      ),
      q(
        109,
        "How do you merge two objects?",
        "Use object spread (`const merged = { ...obj1, ...obj2 }`) to create a new shallowly merged object where later properties overwrite matching earlier keys. Alternatively, `Object.assign({}, obj1, obj2)` merges into a target object."
      ),
      q(
        110,
        "What is Object.keys()?",
        "Object.keys(obj) returns an array of an object's own enumerable string property names in standard iteration order, ignoring inherited prototype properties and Symbol keys."
      ),
      q(
        111,
        "What is Object.values()?",
        "Object.values(obj) returns an array containing the values of an object's own enumerable string-keyed properties in the same order as Object.keys()."
      ),
      q(
        112,
        "What is Object.entries()?",
        "Object.entries(obj) returns an array of `[key, value]` pairs for an object's own enumerable properties. It pairs naturally with `new Map(Object.entries(obj))`, array `.map`/`.filter`, and `Object.fromEntries()`."
      ),
      q(
        113,
        "What is Object.assign()?",
        "Object.assign(target, ...sources) copies all own enumerable properties (including Symbols) from one or more source objects into `target`, mutating and returning `target`. Always pass `{}` as the first argument when you want a fresh shallow copy instead of mutating sources[0]."
      ),
      q(
        114,
        "What is the difference between Object.freeze() and Object.seal()?",
        "Object.freeze(obj) prevents adding, deleting, AND modifying existing properties (completely read-only at the top level). Object.seal(obj) prevents adding or deleting properties, while still allowing values of existing writable properties to be modified—and both are shallow."
      ),
      q(
        115,
        "What is the difference between Object.freeze() and const?",
        "const prevents reassigning the variable reference itself (`user = {}`), while still allowing property edits (`user.age = 30`). Object.freeze(obj) locks the object's top-level properties against mutation, though a non-const frozen variable could still be reassigned to another object."
      ),
      q(
        116,
        "How do you check whether an object has a particular property?",
        "Use `Object.hasOwn(obj, 'key')` (modern ES2022 standard) or `Object.prototype.hasOwnProperty.call(obj, 'key')` to check own properties safely—even on `Object.create(null)` objects. Use `'key' in obj` if you also want to include inherited prototype properties."
      ),
    ]
  ),

  makeJsTopic(
    10,
    "string-methods",
    "String Methods",
    "Beginner",
    ["strings", "string-methods", "immutability"],
    [
      q(
        117,
        "What is a string in JavaScript?",
        "A string is a primitive sequence of zero or more UTF-16 text characters representing textual data such as names, URLs, or JSON."
      ),
      q(
        118,
        "How do you create a string?",
        "Strings are created using single quotes (`'hi'`), double quotes (`\"hi\"`), or backtick template literals (`` `hi ${name}` ``), which support multiline text and expression interpolation."
      ),
      q(
        119,
        "Are strings mutable or immutable in JavaScript?",
        "Strings are strictly immutable—individual characters cannot be modified in place (`str[0] = 'X'` fails silently or throws a TypeError in strict mode). Every string method returns a brand-new string."
      ),
      q(
        120,
        "What is the difference between slice(), substring(), and substr()?",
        "slice(start, end) supports negative indices counting from the end cleanly and keeps start <= end. substring(start, end) treats negative numbers as 0 and swaps start and end if start > end; substr(start, length) takes a length instead of end index and is deprecated—prefer slice()."
      ),
      q(
        121,
        "What is the charAt() method?",
        "charAt(index) returns the single UTF-16 character at the given index, returning an empty string `''` if out of bounds (whereas `str.at(-1)` returns undefined when out of bounds and supports negative indices)."
      ),
      q(
        122,
        "What is the charCodeAt() method?",
        "charCodeAt(index) returns the numeric UTF-16 code unit (an integer from 0 to 65535) at the specified index, useful for ASCII math (`'A'.charCodeAt(0) === 65`). For full Unicode emojis above 65535, use `codePointAt()`."
      ),
      q(
        123,
        "What is the includes() method in strings?",
        "str.includes(searchString, position) performs a case-sensitive check returning true if `searchString` appears inside `str`, or false otherwise."
      ),
      q(
        124,
        "What is the indexOf() method in strings?",
        "str.indexOf(searchValue, fromIndex) returns the index of the first occurrence of `searchValue` inside `str`, or -1 if not found."
      ),
      q(
        125,
        "What is the split() method?",
        "str.split(separator, limit) divides a string into an array of substrings based on a delimiter string or RegExp. Note that splitting with `''` breaks emojis along UTF-16 code units, so `[...str]` is safer for Unicode strings."
      ),
      q(
        126,
        "What is the join() method?",
        "join(separator) is an Array method that concatenates all elements of an array into a single string separated by `separator` (defaulting to a comma `,` if omitted)."
      ),
      q(
        127,
        "What is the difference between trim(), trimStart(), and trimEnd()?",
        "trim() removes leading and trailing whitespace from both ends of a string without altering internal spaces. trimStart() strips whitespace only from the beginning, and trimEnd() strips whitespace only from the end."
      ),
      q(
        128,
        "What is the difference between toUpperCase() and toLowerCase()?",
        "toUpperCase() returns a new string with all letters converted to uppercase, while toLowerCase() converts all letters to lowercase—commonly used together for case-insensitive comparisons (though `localeCompare` handles accented/Turkish locales more accurately)."
      ),
    ]
  ),
];
