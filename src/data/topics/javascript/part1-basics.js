import { makeJsTopic, q } from "./helper.js";

export const jsPart1Basics = [
  makeJsTopic(
    1,
    "introduction-to-javascript",
    "Introduction to JavaScript",
    "Beginner",
    ["javascript", "introduction", "ecmascript"],
    [
      q(
        1,
        "What is JavaScript?",
        "JavaScript is the programming language that brings websites to life. While HTML gives a page its structure and CSS controls how it looks, JavaScript adds behavior—handling clicks, validating forms, updating text live, and talking to servers."
      ),
      q(
        2,
        "Why is JavaScript used in web development?",
        "Every web browser runs JavaScript built right in, with no extra setup needed. We use it to make pages respond instantly to users—like opening menus, checking form inputs, playing animations, and loading new data without refreshing the whole page.",
        `const btn = document.querySelector("#save-btn");
const statusText = document.querySelector("#status");

btn?.addEventListener("click", () => {
  if (statusText) statusText.textContent = "Saved without page reload!";
});`
      ),
      q(
        3,
        "What are the main features of JavaScript?",
        "In simple terms, JavaScript is easy to start with and very flexible: variables can hold any type of value, functions can be passed around like data, it handles background tasks like API calls smoothly without freezing the screen, and the same language runs in browsers, servers, and mobile apps.",
        `// Dynamic typing
let data = 100;
data = "Now a string";

// First-class & arrow functions
const double = (n) => n * 2;
console.log([1, 2, 3].map(double)); // [2, 4, 6]

// Asynchronous Promise
Promise.resolve("Loaded").then(console.log);`
      ),
      q(
        4,
        "What is the difference between JavaScript and ECMAScript?",
        "ECMAScript is the rulebook (official standard) that defines how the core language works—things like syntax, loops, variables, and promises. JavaScript is the actual language built from that rulebook, plus extra tools given by the environment it runs in (like `document` and `fetch` in browsers, or file tools in Node.js)."
      ),
      q(
        5,
        "What is ECMAScript 6 (ES6)?",
        "ES6 (also called ES2015) was the biggest modern upgrade to JavaScript. In an interview, you can explain it as the update that made JavaScript much cleaner for large apps by adding `let` and `const`, arrow functions, classes, template strings, destructuring, promises, and `import`/`export` modules.",
        `const user = { name: "Asha", role: "Developer" };
let count = 1;

const greet = ({ name, role }) => name + " (" + role + ")";
console.log(greet(user), count);`
      ),
      q(
        6,
        "How does JavaScript work in a browser?",
        "Every browser has a built-in JavaScript engine (like V8 in Chrome) that reads your code and runs it step by step on one main thread. For slow tasks like timers or network requests, the browser hands them to Web APIs in the background and uses the Event Loop to run their callbacks when ready, keeping the screen responsive."
      ),
      q(
        7,
        "Where can JavaScript run besides browsers?",
        "Today JavaScript runs almost everywhere: on backend servers using Node.js, Deno, or Bun; in iOS and Android mobile apps using React Native; in desktop apps like VS Code using Electron; and in cloud serverless functions."
      ),
      q(
        8,
        "Is JavaScript a compiled or interpreted language?",
        "Simply put, JavaScript works using Just-In-Time (JIT) compilation. Historically it was called interpreted because code runs directly without a manual build step, but modern engines both start running code quickly and compile heavily used parts into fast machine code behind the scenes."
      ),
      q(
        9,
        "Is JavaScript single-threaded or multithreaded?",
        "JavaScript is single-threaded, meaning its main thread does one thing at a time using one call stack. To avoid freezing the page during slow tasks like `setTimeout` or API calls, the runtime handles them in the background and queues their callbacks to run after current code finishes.",
        `console.log("1. Call stack starts");

setTimeout(() => {
  console.log("3. Runs later from task queue");
}, 0);

console.log("2. Call stack finishes");`
      ),
      q(
        10,
        "What is dynamic typing in JavaScript?",
        "Dynamic typing means you do not have to lock a variable to a fixed type like `int` or `string` ahead of time. JavaScript figures out the type at runtime from the value inside it, so the same `let` variable can hold a number now and a text string later.",
        `let value = 42;
console.log(typeof value); // "number"

value = "Hello JS";
console.log(typeof value); // "string"

value = true;
console.log(typeof value); // "boolean"`
      ),
      q(
        11,
        "What is the difference between JavaScript and Java?",
        "Even though both have 'Java' in the name, they are completely unrelated languages. Java requires declaring strict data types upfront and runs compiled code on the JVM, while JavaScript checks types dynamically at runtime and was built to power interactive web apps directly inside browsers."
      ),
      q(
        12,
        "What are the advantages and disadvantages of JavaScript?",
        "The main advantages are that it runs everywhere (frontend, backend, mobile), lets you build interactive UIs fast, and has the largest package ecosystem (`npm`). Its main disadvantages are surprising type conversions (like `'5' + 1 = '51'`) and runtime type errors that you only catch when code runs (which TypeScript helps solve)."
      ),
    ]
  ),

  makeJsTopic(
    2,
    "variables-var-let-const",
    "Variables: var, let, const",
    "Beginner",
    ["variables", "var", "let", "const"],
    [
      q(
        13,
        "What are variables in JavaScript?",
        "Variables are like labeled storage boxes in memory that hold values such as numbers, text, or objects so you can use and update them later. In JavaScript, we create them using `var` (legacy), `let` (for values that change), or `const` (default choice for values that won't be reassigned).",
        `var city = "Mumbai";
let score = 95;
const siteName = "DevPrep";

console.log(city, score, siteName);`
      ),
      q(
        14,
        "What is the difference between var, let, and const?",
        "The easiest way to explain this in an interview is across three rules: scope, redeclaration, and reassignment. `var` is function-scoped and allows both redeclaring and reassigning (causing accidental bugs). `let` is block-scoped (`{}`) and allows reassigning a new value, but not redeclaring in the same block. `const` is also block-scoped and allows neither redeclaring nor reassigning.",
        `// 1. Scope
{
  var a = 1;
  let b = 2;
  const c = 3;
}
console.log(a); // 1 (function/global scoped; b & c throw ReferenceError)

// 2. Redeclaration & Reassignment
var a = 10; // OK
let x = 5;
x = 6;      // Reassignment OK (redeclaring 'let x' fails)
const y = 9;
// y = 10;  // TypeError: Assignment to constant variable`,
        {
          headers: ["Feature", "var", "let", "const"],
          rows: [
            ["Scope", "Function scope", "Block scope", "Block scope"],
            ["Hoisting", "Hoisted (initialized to undefined)", "Hoisted (TDZ error if read early)", "Hoisted (TDZ error if read early)"],
            ["Redeclaration", "Allowed in same scope", "Not allowed", "Not allowed"],
            ["Reassignment", "Allowed", "Allowed", "Not allowed (binding is fixed)"],
            ["Must Initialize", "No", "No", "Yes"],
            ["Global Object (window)", "Yes", "No", "No"],
          ],
        }
      ),
      q(
        15,
        "What is variable declaration, initialization, and assignment?",
        "Think of it in three simple steps: Declaration creates the empty box name (`let count;`). Initialization creates the box with its first starting value right away (`let level = 1;`). Assignment means putting a value or updating the value inside an existing box (`count = 10;`).",
        `// 1. Declaration
let count;

// 2. Initialization (value given at declaration)
let level = 1;

// 3. Assignment (updating or setting value later)
count = 10;
level = 2;`
      ),
      q(
        16,
        "Can we redeclare a variable using var?",
        "Yes—`var` lets you declare the exact same variable name again in the same scope without any warning. Because the second declaration quietly overwrites the first one, modern JavaScript prefers `let` and `const` to catch accidental name reuse.",
        `var language = "HTML";
var language = "JavaScript"; // Allowed without error
console.log(language); // "JavaScript"`
      ),
      q(
        17,
        "Can we redeclare a variable using let?",
        "No—if you declare a `let` (or `const`) variable twice inside the same block or scope, JavaScript immediately stops with a `SyntaxError`. However, creating a `let` with the same name inside a separate inner `{}` block is allowed because it belongs to a new scope.",
        `let price = 100;
// let price = 200; // SyntaxError: Identifier 'price' has already been declared

{
  let price = 200; // Allowed here because it is a separate inner block
  console.log(price); // 200
}`
      ),
      q(
        18,
        "Can we reassign a const variable?",
        "No—you cannot point a `const` variable to a brand-new value using `=`; doing so throws a `TypeError`. Important interview point: if `const` holds an object or array, `const` locks only the variable reference, so you can still change properties inside the object or push items into the array.",
        `const tax = 18;
// tax = 20; // TypeError: Assignment to constant variable

const user = { name: "Asha" };
user.name = "Kiran"; // Mutation of property is allowed!
console.log(user.name); // "Kiran"`
      ),
      q(
        19,
        "What happens when we access a variable before declaration?",
        "It depends on how it was declared: a `var` variable prints `undefined` because JavaScript pre-creates it at the top of the function with `undefined`. A `let` or `const` variable throws a `ReferenceError` because it sits in the Temporal Dead Zone (TDZ) until its line is reached.",
        `console.log(a); // undefined (var is hoisted & initialized)
var a = 5;

// console.log(b); // ReferenceError: Cannot access 'b' before initialization (TDZ)
let b = 10;`
      ),
      q(
        20,
        "What is variable shadowing?",
        "Variable shadowing simply means a variable inside an inner scope (like inside a function or `{}` block) uses the exact same name as an outer variable. Inside that inner area, JavaScript uses the closer inner variable while keeping the outer variable safe and unchanged.",
        `let role = "User";

function showRole() {
  let role = "Admin"; // Shadows outer 'role' inside this function
  console.log("Inner:", role);
}

showRole();               // "Inner: Admin"
console.log("Outer:", role); // "Outer: User"`
      ),
      q(
        21,
        "What is illegal variable shadowing?",
        "Illegal shadowing happens when an outer variable is `let` or `const`, and you try to shadow it with `var` inside an inner `{}` block. Because `var` does not stay inside `{}` blocks and tries to jump up to the outer scope, both names clash and JavaScript throws a `SyntaxError`. (The reverse—`let` shadowing outer `var`—is completely legal.)",
        `let mode = "dark";
{
  // var mode = "light"; // SyntaxError: Identifier 'mode' has already been declared
}

var theme = "dark";
{
  let theme = "light"; // Legal: let can shadow outer var inside a block
}`
      ),
      q(
        22,
        "What is the difference between local and global variables?",
        "A global variable is declared outside every function and block, so any part of your code can read or change it. A local variable is declared inside a specific function or `{}` block and can only be used there, keeping your data protected from unintended changes elsewhere.",
        `const appName = "DevPrep"; // Global variable

function greet() {
  const greeting = "Welcome"; // Local variable
  console.log(greeting, "to", appName);
}

greet();
// console.log(greeting); // ReferenceError: greeting is not defined`
      ),
    ]
  ),

  makeJsTopic(
    3,
    "data-types",
    "Data Types",
    "Beginner",
    ["data-types", "primitives", "reference"],
    [
      q(
        23,
        "What are the different data types in JavaScript?",
        "JavaScript has 8 data types in total: 7 primitive types for simple single values (`string`, `number`, `bigint`, `boolean`, `undefined`, `symbol`, `null`) and 1 non-primitive type (`object`) used for collections like plain objects, arrays, and functions.",
        `const name = "Asha";    // string
const age = 25;         // number
const big = 900719n;    // bigint
const isActive = true;  // boolean
let notSet;             // undefined
const id = Symbol("id");// symbol
const empty = null;     // null
const user = { age };   // object`
      ),
      q(
        24,
        "What is the difference between primitive and non-primitive data types?",
        "The simplest way to remember: primitives hold one single fixed value and copy by value (changing a copy never affects the original). Non-primitives (objects and arrays) live in heap memory and copy by reference—two variables can point to the exact same object, so editing one updates both.",
        `// Primitive: copied by value
let a = 10;
let b = a;
b = 20;
console.log(a, b); // 10, 20

// Non-primitive: copied by reference
let obj1 = { score: 10 };
let obj2 = obj1;
obj2.score = 20;
console.log(obj1.score, obj2.score); // 20, 20`,
        {
          headers: ["Feature", "Primitive", "Non-Primitive (Reference)"],
          rows: [
            ["Examples", "string, number, boolean, null, undefined, symbol, bigint", "Object, Array, Function, Date, Map, Set"],
            ["Mutability", "Immutable (cannot change in place)", "Mutable (can edit contents in place)"],
            ["Copied By", "Value (independent copy)", "Reference (shared memory pointer)"],
            ["Compared By", "Value (10 === 10 is true)", "Reference ({} === {} is false)"],
          ],
        }
      ),
      q(
        25,
        "What are primitive data types?",
        "Primitive data types are the 7 basic, unchangeable building-block values in JavaScript (`string`, `number`, `bigint`, `boolean`, `undefined`, `symbol`, `null`). Each stores just a single simple value rather than key-value pairs.",
        `let text = "Hello";
text[0] = "J"; // Ignored because primitives are immutable
console.log(text); // "Hello"`
      ),
      q(
        26,
        "What are reference data types?",
        "Reference data types are complex values based on `Object`—such as objects, arrays, functions, Dates, and Maps. Variables hold a memory address pointing to the object rather than holding all properties directly inside the variable slot.",
        `const skills = ["JS", "React"];
const copyRef = skills;
copyRef.push("Node");
console.log(skills); // ["JS", "React", "Node"]`
      ),
      q(
        27,
        "What is the difference between null and undefined?",
        "In an interview, explain it simply: `undefined` means JavaScript has not assigned a value yet (like a newly declared `let x;`), whereas `null` means a developer intentionally emptied the value to say 'nothing is here right now'.",
        `let city;               // undefined (not assigned yet)
let selectedUser = null; // null (intentionally empty)

console.log(city, selectedUser);`,
        {
          headers: ["Feature", "undefined", "null"],
          rows: [
            ["Meaning", "Declared, not yet assigned a value", "Intentionally set to 'no value'"],
            ["Who sets it?", "JavaScript automatically", "Developer explicitly"],
            ["typeof result", "'undefined'", "'object' (legacy JS quirk)"],
            ["Strict equality", "undefined === null is false", "undefined == null is true"],
          ],
        }
      ),
      q(
        28,
        "What is NaN in JavaScript?",
        "`NaN` means 'Not-a-Number' and appears when a math operation or number conversion fails (like `Number('abc')` or `0 / 0`). Tricky rule: `NaN` is never equal to itself (`NaN === NaN` is `false`), so always use `Number.isNaN(val)` to check it.",
        `console.log(Number("abc"));        // NaN
console.log(NaN === NaN);            // false
console.log(Number.isNaN(NaN));      // true
console.log(Number.isNaN("hello"));  // false`
      ),
      q(
        29,
        "What is the typeof operator?",
        "`typeof` checks a value and tells you its type as a lowercase string like `'string'`, `'number'`, `'boolean'`, or `'function'`. Helpful tip: calling `typeof` on an undeclared variable safely returns `'undefined'` without crashing.",
        `console.log(typeof "JS");       // "string"
console.log(typeof 42);         // "number"
console.log(typeof (() => {})); // "function"
console.log(typeof undeclared); // "undefined" (no crash)`
      ),
      q(
        30,
        "What is the difference between undefined and not defined?",
        "`undefined` means the variable exists in your code, it just has no value yet. `'not defined'` means the variable was never declared anywhere in scope, so trying to read it throws a `ReferenceError`.",
        `let x;
console.log(x); // undefined (declared, no value yet)
// console.log(y); // ReferenceError: y is not defined`
      ),
      q(
        31,
        "What is the difference between Number and BigInt?",
        "`Number` handles everyday integers and decimals, but loses precision past `9007199254740991` (`Number.MAX_SAFE_INTEGER`). `BigInt` (written with `n` at the end like `123n`) handles huge whole numbers with exact precision, though it cannot store decimals or mix directly with regular Numbers in `+` or `*`.",
        `const safeMax = Number.MAX_SAFE_INTEGER;
console.log(safeMax + 1 === safeMax + 2); // true (precision lost!)

const exactBig = BigInt(safeMax);
console.log(exactBig + 1n === exactBig + 2n); // false (exact!)`
      ),
      q(
        32,
        "What is Symbol in JavaScript?",
        "`Symbol()` creates a guaranteed unique, hidden ID value every time you call it—even with the exact same label. Developers use Symbols as secret object keys that never collide with normal string keys or show up in `Object.keys()`.",
        `const id1 = Symbol("id");
const id2 = Symbol("id");
console.log(id1 === id2); // false (always unique)

const user = { name: "Dev", [id1]: 101 };
console.log(Object.keys(user)); // ["name"]`
      ),
      q(
        33,
        "What is the difference between String and String object?",
        "A normal string (`'hello'`) is a fast, lightweight primitive compared by its text. Wrapping it with `new String('hello')` creates an object wrapper instead—which fails strict equality against a primitive and two `new String('hi')` objects are never equal (`===`), so always use plain string literals.",
        `const s1 = "hi";
const s2 = new String("hi");
console.log(typeof s1, typeof s2); // "string" "object"
console.log(s1 == s2, s1 === s2);  // true false`
      ),
      q(
        34,
        "Is an array a primitive or reference data type?",
        "An array is a reference data type (under the hood it is a special kind of `Object`). Because `typeof [1, 2]` returns `'object'`, always use `Array.isArray(arr)` when checking if something is an array.",
        `const list = [1, 2, 3];
console.log(typeof list);         // "object"
console.log(Array.isArray(list)); // true`
      ),
      q(
        35,
        "Is null an object in JavaScript?",
        "No—`null` is actually a primitive value meaning 'intentionally empty'. Calling `typeof null` returns `'object'` only because of a famous 1995 bug in JavaScript's earliest version that was kept so old websites wouldn't break. Always check null with `val === null`.",
        `const data = null;
console.log(typeof data);    // "object" (historical bug)
console.log(data === null);  // true (correct check)`
      ),
      q(
        36,
        "What is the difference between mutable and immutable values?",
        "Mutable means you can edit the insides directly (like pushing to an array or updating `user.name`). Immutable means once created it cannot be altered in place (like strings and numbers)—any change produces a new value instead.",
        `// Immutable primitive
let str = "cat";
let upper = str.toUpperCase(); // returns a new string
console.log(str, upper);       // "cat" "CAT"

// Mutable array
const nums = [1, 2];
nums.push(3);
console.log(nums);             // [1, 2, 3]`
      ),
    ]
  ),

  makeJsTopic(
    4,
    "operators",
    "Operators",
    "Beginner",
    ["operators", "comparison", "logical"],
    [
      q(
        37,
        "What are operators in JavaScript?",
        "Operators are symbols or keywords (like `+`, `===`, `&&`, `??`, and `typeof`) that tell JavaScript to perform a calculation, assignment, comparison, or logical check on values and return a result."
      ),
      q(
        38,
        "What are arithmetic operators?",
        "Arithmetic operators do math: `+` (add), `-` (subtract), `*` (multiply), `/` (divide), `%` (remainder), `**` (power), `++` (add 1), and `--` (subtract 1). Watch out: `+` joins text together instead of doing math whenever one side is a string.",
        `console.log(10 % 3);  // 1 (remainder)
console.log(2 ** 3);  // 8 (2 to the power 3)
console.log(5 + "5"); // "55" (string concatenation)`
      ),
      q(
        39,
        "What are comparison operators?",
        "Comparison operators test relationships between values (`==`, `===`, `!=`, `!==`, `>`, `<`, `>=`, `<=`) and always give back `true` or `false`. In real projects, stick to strict `===` and `!==` so unexpected type conversions never trick you.",
        `console.log(10 > 5);     // true
console.log(5 !== "5");  // true (strict: number vs string)`
      ),
      q(
        40,
        "What are logical operators?",
        "JavaScript's main logical operators are `&&` (AND), `||` (OR), `!` (NOT), and `??` (nullish coalescing). In JavaScript, `&&`, `||`, and `??` actually return the deciding value itself—not always `true` or `false`—making them handy for fallbacks and conditional execution.",
        `const user = { name: "Asha" };
const display = user.name || "Guest";
console.log(display); // "Asha"`
      ),
      q(
        41,
        "What is the difference between == and ===?",
        "In one sentence: `==` checks only value after converting types automatically (so `5 == '5'` becomes `true`), whereas `===` checks BOTH value and data type with no automatic conversion. Always prefer `===` to avoid strange bugs.",
        `console.log(5 == "5");     // true (string "5" converts to 5)
console.log(5 === "5");    // false (number !== string)
console.log(0 == false);   // true
console.log(0 === false);  // false`,
        {
          headers: ["Comparison", "==", "==="],
          rows: [
            ["Checks Value?", "Yes", "Yes"],
            ["Checks Type?", "No (converts types automatically)", "Yes (strict, no conversion)"],
            ["5 and '5'", "true", "false"],
            ["null and undefined", "true", "false"],
            ["Recommended?", "Avoid (use only for == null checks)", "Yes (default choice)"],
          ],
        }
      ),
      q(
        42,
        "What is the difference between && and ||?",
        "`&&` (AND) checks left-to-right and stops at the first falsy value (or returns the last value if all are truthy). `||` (OR) stops at the first truthy value (or returns the last value if all are falsy).",
        `console.log("Hi" && "Bye"); // "Bye" (both truthy -> last one)
console.log(0 && "Bye");    // 0 (stops at falsy)
console.log("" || "Guest"); // "Guest" (picks first truthy)`
      ),
      q(
        43,
        "What is the NOT (!) operator?",
        "`!` flips a value's truthiness to the opposite boolean (`!true` is `false`, `!0` is `true`). Using double `!!value` is a common shortcut to convert any value cleanly into a strict `true` or `false`.",
        `console.log(!true);      // false
console.log(!!"Hello");  // true
console.log(!!0);        // false`
      ),
      q(
        44,
        "What is the ternary operator?",
        "The ternary operator `condition ? valueIfTrue : valueIfFalse` is a clean one-line shorthand for `if...else` that returns a value directly—very common inside React JSX.",
        `const age = 20;
const status = age >= 18 ? "Adult" : "Minor";
console.log(status); // "Adult"`
      ),
      q(
        45,
        "What is the nullish coalescing operator (??)?",
        "`a ?? b` returns fallback `b` ONLY if `a` is `null` or `undefined`. It solves the classic `||` bug where valid values like `0` or `''` wrongly triggered the fallback.",
        `const count = 0;
console.log(count || 10); // 10 (wrong if 0 is valid!)
console.log(count ?? 10); // 0  (keeps 0 safely!)`
      ),
      q(
        46,
        "What is the optional chaining operator (?.)?",
        "Optional chaining (`?.`) safely reads deeply nested properties or calls methods without crashing when an intermediate object is `null` or `undefined`—it simply stops and evaluates to `undefined` instead of throwing a `TypeError`.",
        `const user = { name: "Kiran" };
console.log(user.address?.city); // undefined (no crash!)
console.log(user.sayHi?.());     // undefined`
      ),
      q(
        47,
        "What is the difference between || and ???",
        "`||` falls back on ANY falsy value (`false`, `0`, `''`, `NaN`, `null`, `undefined`). `??` falls back ONLY on `null` or `undefined`, making `??` the safer choice for numbers like `0` or empty text inputs `''`.",
        `const qty = 0;
const title = "";

console.log(qty || 1, title || "Untitled");   // 1 "Untitled"
console.log(qty ?? 1, title ?? "Untitled");   // 0 ""`,
        {
          headers: ["Left Value", "value || 'default'", "value ?? 'default'"],
          rows: [
            ["0", "'default'", "0"],
            ["'' (empty string)", "'default'", "''"],
            ["false", "'default'", "false"],
            ["null", "'default'", "'default'"],
            ["undefined", "'default'", "'default'"],
          ],
        }
      ),
      q(
        48,
        "What is the assignment operator?",
        "`=` stores a value into a variable, and shorthand assignment operators (`+=`, `-=`, `*=`, `??=`) update the variable using its current value in one step.",
        `let points = 10;
points += 5; // 15

let nickname = null;
nickname ??= "Player1"; // sets only if null/undefined`
      ),
      q(
        49,
        "What is the difference between ++i and i++?",
        "`++i` (prefix) adds 1 FIRST and then gives you the new value. `i++` (postfix) gives you the current value FIRST and adds 1 right afterward.",
        `let a = 5;
console.log(++a); // 6 (incremented first)

let b = 5;
console.log(b++); // 5 (returns old value, then b becomes 6)
console.log(b);   // 6`
      ),
      q(
        50,
        "What is operator precedence?",
        "Operator precedence is JavaScript's order of operations—just like BODMAS in math (`*` runs before `+`, and `&&` runs before `||`). Wrapping complex expressions in `()` makes your intent obvious and bug-free.",
        `console.log(2 + 3 * 4);   // 14 (* before +)
console.log((2 + 3) * 4); // 20 (parentheses first)`
      ),
    ]
  ),

  makeJsTopic(
    5,
    "conditional-statements",
    "Conditional Statements",
    "Beginner",
    ["conditionals", "if-else", "switch"],
    [
      q(
        51,
        "What are conditional statements in JavaScript?",
        "Conditional statements let your code make decisions and run different blocks based on whether a rule is true or false—using `if`, `else if`, `else`, `switch`, or the ternary `? :` operator.",
        `const temp = 32;
if (temp > 30) {
  console.log("Hot day");
} else {
  console.log("Mild weather");
}`
      ),
      q(
        52,
        "What is the difference between if, else-if, and else?",
        "`if` checks the first condition; `else if` checks backup conditions one by one only if earlier ones failed; and `else` runs at the end as a fallback when none of the conditions matched.",
        `const marks = 78;
if (marks >= 90) {
  console.log("Grade A");
} else if (marks >= 70) {
  console.log("Grade B");
} else {
  console.log("Grade C");
}`
      ),
      q(
        53,
        "What is the difference between switch and if-else?",
        "`if-else` handles ranges and complex checks (`score > 80 && isActive`), while `switch` compares one variable cleanly against exact matching values using `===`. Just remember `break` in `switch`, otherwise code keeps falling into the next `case`.",
        `const role = "editor";
switch (role) {
  case "admin":
    console.log("Full access");
    break;
  case "editor":
    console.log("Can edit posts");
    break;
  default:
    console.log("Read only");
}`,
        {
          headers: ["Feature", "if / else-if", "switch"],
          rows: [
            ["Best For", "Ranges, multiple conditions (>, &&)", "One variable matched to fixed values"],
            ["Comparison", "Truthy/falsy expressions", "Strict === matching"],
            ["Fall-through Risk", "None", "Yes, if 'break' is forgotten"],
          ],
        }
      ),
      q(
        54,
        "What are truthy and falsy values?",
        "Every value acts either true-like or false-like inside an `if (...)`. Only 8 values in JavaScript are falsy (`false`, `0`, `-0`, `0n`, `''`, `null`, `undefined`, `NaN`)—EVERYTHING else (even `'0'`, `'false'`, `[]`, and `{}`) is truthy!",
        `if ("0") console.log("Non-empty string is truthy!");
if ([])  console.log("Empty array is truthy!");
if (0)   console.log("Never runs (0 is falsy)");`
      ),
      q(
        55,
        "What is type coercion in conditional statements?",
        "Inside `if (value)`, JavaScript automatically turns `value` into `true` or `false`. Because `0` and `''` turn into `false`, write `if (count !== undefined)` or `if (count != null)` when `0` should count as valid input.",
        `const items = 0;
if (items) console.log("Fails for 0!");
if (items !== undefined) console.log("Works for 0!");`
      ),
      q(
        56,
        "What is short-circuit evaluation?",
        "Short-circuiting means `&&` and `||` stop as soon as the answer is already decided without running the right side. For example, in `isLoggedIn && showMenu()`, `showMenu()` is skipped if `isLoggedIn` is false.",
        `const isLoggedIn = false;
isLoggedIn && console.log("Welcome!"); // Skipped cleanly

const username = "" || "Guest";        // "Guest"`
      ),
    ]
  ),
];
