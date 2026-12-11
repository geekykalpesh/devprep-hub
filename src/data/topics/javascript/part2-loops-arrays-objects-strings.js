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
        "Loops let you run the same block of code repeatedly instead of copy-pasting lines—either a set number of times, over every item in a list, or until a condition becomes false.",
        `for (let i = 1; i <= 3; i++) {
  console.log("Step", i);
}`
      ),
      q(
        58,
        "What is the difference between for, while, and do-while loops?",
        "Use `for` when you know how many times to repeat. Use `while` when you repeat until a condition changes (and might run 0 times). Use `do...while` when the code MUST run at least once before checking the condition.",
        `// while: checks condition first (runs 0 times here)
let a = 5;
while (a < 5) { console.log(a); a++; }

// do...while: runs body once, then checks condition
let b = 5;
do {
  console.log("Ran once:", b);
  b++;
} while (b < 5);`,
        {
          headers: ["Loop", "Condition Checked", "Runs Minimum", "Best Used When"],
          rows: [
            ["for", "Before each pass", "0 times", "Counted iterations (0..n)"],
            ["while", "Before each pass", "0 times", "Unknown steps until condition flips"],
            ["do...while", "After each pass", "1 time", "Must execute at least once (e.g. menu prompt)"],
          ],
        }
      ),
      q(
        59,
        "What is the difference between break and continue?",
        "`break` stops and exits the loop completely right away. `continue` only skips the rest of the current round and immediately jumps to the next iteration.",
        `for (let i = 1; i <= 5; i++) {
  if (i === 2) continue; // skip 2
  if (i === 4) break;    // stop loop at 4
  console.log(i);        // prints: 1, 3
}`
      ),
      q(
        60,
        "What is the difference between for...in and for...of?",
        "Easy way to remember: `for...in` loops over KEYS (best for plain objects), while `for...of` loops directly over VALUES (best for arrays, strings, Sets, and Maps).",
        `const arr = ["A", "B"];
for (const idx in arr)  console.log("Key:", idx);   // "0", "1"
for (const val of arr)  console.log("Value:", val); // "A", "B"`,
        {
          headers: ["Feature", "for...in", "for...of"],
          rows: [
            ["Iterates Over", "Enumerable property keys", "Values of iterables"],
            ["Best For", "Plain objects ({ a: 1, b: 2 })", "Arrays, Strings, Map, Set, NodeList"],
            ["Includes Prototype Keys?", "Yes (filter with Object.hasOwn)", "No"],
          ],
        }
      ),
      q(
        61,
        "What is a nested loop?",
        "A nested loop is simply one loop placed inside another loop. For every single step of the outer loop, the inner loop runs all the way through—handy for grids, tables, or comparing pairs.",
        `for (let row = 1; row <= 2; row++) {
  for (let col = 1; col <= 2; col++) {
    console.log(row, col); // (1,1), (1,2), (2,1), (2,2)
  }
}`
      ),
      q(
        62,
        "What is an infinite loop?",
        "An infinite loop happens when the exit condition never becomes false—like forgetting `i++` or writing `while (true)` with no `break`. Because JavaScript is single-threaded, an infinite loop completely freezes the browser tab.",
        `// Example with safe exit so it does NOT hang:
let tries = 0;
while (true) {
  tries++;
  if (tries === 3) break; // Always ensure an exit!
}`
      ),
      q(
        63,
        "What is the difference between forEach() and for...of?",
        "`for...of` lets you `break` early, `continue`, or `await` promises cleanly one by one. `forEach()` cannot stop early with `break`, ignores `return`, and fires `async` callbacks without awaiting them.",
        `const nums = [10, 20, 30];
for (const n of nums) {
  if (n === 20) break; // Stops immediately at 20
  console.log(n);      // prints only 10
}`
      ),
      q(
        64,
        "When should you use for...in and for...of?",
        "Use `for...of` by default for arrays, strings, Maps, Sets, and whenever you need `break` or `await`. Use `for...in` (checking `Object.hasOwn`) or `for (const [k, v] of Object.entries(obj))` when looping over an object's keys.",
        `const user = { name: "Asha", role: "Dev" };
for (const key in user) {
  if (Object.hasOwn(user, key)) console.log(key, user[key]);
}
for (const item of ["JS", "React"]) console.log(item);`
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
        "A function is a reusable block of code that takes inputs (parameters), runs a task, and optionally sends back a result (`return`). Instead of repeating code in five places, you write one function and call it whenever needed.",
        `function add(a, b) {
  return a + b;
}
console.log(add(2, 3)); // 5`
      ),
      q(
        66,
        "What are the different types of functions?",
        "The main kinds you use and talk about in interviews are Function Declarations (`function hi(){}`), Function Expressions (`const hi = function(){}`), Arrow Functions (`() => {}`), Anonymous Functions, IIFEs, Callbacks, Higher-Order Functions, Recursive Functions, Generator Functions (`function*`), and Async Functions (`async`)."
      ),
      q(
        67,
        "What is a function declaration?",
        "A function declaration is the classic `function name() { ... }` statement. Its main perk is full hoisting—you can call it higher up in the file even before its definition line.",
        `console.log(square(4)); // 16 (works before declaration!)

function square(n) {
  return n * n;
}`
      ),
      q(
        68,
        "What is a function expression?",
        "A function expression creates a function and stores it inside a variable (`const add = function(a, b) { ... }`). Unlike a declaration, it stays uncallable until JavaScript reaches that assignment line.",
        `// add(2, 3); // ReferenceError if called here!
const add = function (a, b) {
  return a + b;
};
console.log(add(2, 3)); // 5`
      ),
      q(
        69,
        "What is the difference between function declaration and function expression?",
        "The key difference in interviews is **hoisting**: Function Declarations are hoisted completely so you can call them before their line in code, whereas Function Expressions are created only when execution reaches their assignment and cannot be called earlier.",
        `sayHi(); // Works (hoisted)
function sayHi() { console.log("Hi"); }

// sayBye(); // ReferenceError (TDZ)
const sayBye = function () { console.log("Bye"); };`,
        {
          headers: ["Feature", "Function Declaration", "Function Expression"],
          rows: [
            ["Syntax", "function greet() {}", "const greet = function() {}"],
            ["Hoisted?", "Yes (callable before definition)", "No (follows var/let/const rules)"],
            ["Can be Anonymous?", "No (must have a name)", "Yes (or named)"],
          ],
        }
      ),
      q(
        70,
        "What is an anonymous function?",
        "An anonymous function is simply a function without a name, mostly passed inline as a callback—for example inside `setTimeout` or `.map()`.",
        `setTimeout(function () {
  console.log("Ran from anonymous function");
}, 100);`
      ),
      q(
        71,
        "What is an arrow function?",
        "An arrow function (`(a, b) => a + b`) is shorter ES6 function syntax with an automatic `return` for single expressions. Even more importantly, it does not make its own `this`—it borrows `this` from the code around it.",
        `const double = (n) => n * 2;
console.log(double(6)); // 12`
      ),
      q(
        72,
        "What is the difference between arrow functions and regular functions?",
        "Explain three simple differences: (1) Regular functions get their own `this` based on who calls them, while arrow functions inherit `this` from the outer scope; (2) Arrow functions have no `arguments` object (use `...args` instead); (3) Arrow functions cannot be called with `new`.",
        `const team = {
  name: "Frontend",
  show() {
    setTimeout(() => console.log(this.name), 0); // "Frontend" (inherits 'this')
  },
};
team.show();`,
        {
          headers: ["Feature", "Regular Function", "Arrow Function"],
          rows: [
            ["this Binding", "Dynamic (depends on how it's called)", "Lexical (inherits outer this)"],
            ["arguments Object", "Yes", "No (use rest ...args)"],
            ["Use with new?", "Yes (constructor)", "No (throws TypeError)"],
            ["Implicit Return", "No (needs 'return')", "Yes for single expression"],
          ],
        }
      ),
      q(
        73,
        "What is an immediately invoked function expression (IIFE)?",
        "An IIFE is a function that runs immediately the moment it is defined: `(function(){ ... })()`. Developers used it heavily before `let`/`const` and ES Modules to keep temporary variables private out of global scope.",
        `(function () {
  const secret = "hidden";
  console.log("IIFE ran with:", secret);
})();`
      ),
      q(
        74,
        "What are default parameters?",
        "Default parameters let you set a fallback value right in the function heading (`name = 'Guest'`) when the caller skips an argument or passes `undefined`. Note that passing `null` or `0` keeps that value instead of using the default.",
        `function greet(name = "Guest") {
  return "Hello, " + name;
}
console.log(greet());          // "Hello, Guest"
console.log(greet(undefined)); // "Hello, Guest"
console.log(greet(null));      // "Hello, null"`
      ),
      q(
        75,
        "What is recursion?",
        "Recursion is when a function solves a problem by calling itself with a smaller input until it hits a stopping condition called the **base case**. Without a base case, it loops until the call stack overflows.",
        `function countdown(n) {
  if (n <= 0) return; // Base case stops recursion
  console.log(n);
  countdown(n - 1);
}
countdown(3); // 3, 2, 1`
      ),
      q(
        76,
        "What is function currying?",
        "Currying splits a multi-argument function `add(a, b)` into a chain of single-argument functions `add(a)(b)`. Each outer call returns a closure remembering the earlier argument, making reusable pre-filled helper functions easy.",
        `const multiply = (a) => (b) => a * b;
const triple = multiply(3);

console.log(multiply(3)(4)); // 12
console.log(triple(5));      // 15`
      ),
      q(
        77,
        "What is function composition?",
        "Function composition chains small single-job functions together so the output of one flows directly as input into the next (`add1(double(x))`), just like an assembly line.",
        `const double = (x) => x * 2;
const addOne = (x) => x + 1;
const transform = (x) => addOne(double(x));

console.log(transform(5)); // 11`
      ),
      q(
        78,
        "What is a pure function?",
        "A pure function always gives the exact same output for the same inputs and changes nothing outside itself (no API calls, no mutating passed arrays/objects, no global edits). This predictability makes React components and unit tests reliable.",
        `function calculateTotal(price, tax) {
  return price + tax; // Deterministic, touches nothing outside
}
console.log(calculateTotal(100, 18)); // Always 118`
      ),
      q(
        79,
        "What is an impure function?",
        "An impure function either relies on changing external data (like `Math.random()` or a global variable) or causes side effects like modifying an input object, writing to the DOM, or calling an API.",
        `let count = 0;
function incrementGlobal() {
  count++; // Side effect: mutates outer variable
  return count;
}`
      ),
      q(
        80,
        "What is a first-class function?",
        "Saying functions are 'first-class' simply means JavaScript treats functions just like normal data—you can save them in variables, put them in arrays, pass them into other functions, and return them from functions.",
        `const sayHello = () => "Hello!";
function runTwice(fn) {
  return fn() + " " + fn();
}
console.log(runTwice(sayHello)); // "Hello! Hello!"`
      ),
      q(
        81,
        "What is function hoisting?",
        "Before running your script line by line, JavaScript scans for `function name(){}` declarations and moves them into memory upfront—which is why you can call declared functions above their definition line (while arrow/expression variables still wait for assignment).",
        `welcome(); // Works because function declaration is hoisted!
function welcome() {
  console.log("Welcome to JS!");
}`
      ),
      q(
        82,
        "What is the difference between synchronous and asynchronous functions?",
        "Synchronous functions run top-to-bottom right now and make the next line wait until they finish. Asynchronous functions (`async` or timer/Promise calls) start work that finishes later in the background, letting the rest of your code keep running smoothly.",
        `console.log("Sync 1");
async function getMessage() {
  return "Async resolved";
}
getMessage().then(console.log);
console.log("Sync 2"); // Runs BEFORE "Async resolved"`
      ),
      q(
        83,
        "What is a generator function?",
        "A generator function (`function*`) is a special function you can pause halfway with `yield` and resume later step-by-step using `.next()`, great for generating values lazily on demand.",
        `function* idMaker() {
  yield 1;
  yield 2;
}
const gen = idMaker();
console.log(gen.next().value); // 1
console.log(gen.next().value); // 2`
      ),
      q(
        84,
        "What is the difference between return and console.log()?",
        "`return` sends a usable value back to whoever called the function and exits the function. `console.log()` only prints text on the developer screen for debugging—if a function logs without returning, its result is `undefined`.",
        `function logOnly(a, b) { console.log(a + b); }
function giveBack(a, b) { return a + b; }

const r1 = logOnly(2, 3);  // prints 5, but r1 is undefined!
const r2 = giveBack(2, 3); // r2 is 5`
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
