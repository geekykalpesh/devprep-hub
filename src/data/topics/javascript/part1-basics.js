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
        "JavaScript is a high-level, dynamically typed programming language mainly used to make web pages interactive and dynamic. Alongside HTML for structure and CSS for styling, JavaScript controls behavior, responds to user actions, and communicates with servers."
      ),
      q(
        2,
        "Why is JavaScript used in web development?",
        "JavaScript is used in web development because every major browser executes it natively without extra plugins. It handles button clicks, form validation, animations, dropdowns, and live API updates without reloading the entire page."
      ),
      q(
        3,
        "What are the main features of JavaScript?",
        "Key features of JavaScript include dynamic typing, first-class functions, prototype-based object orientation, event-driven asynchronous execution via the event loop, automatic garbage collection, and cross-platform support across browsers, servers, and mobile."
      ),
      q(
        4,
        "What is the difference between JavaScript and ECMAScript?",
        "ECMAScript is the official language specification maintained by TC39 and ECMA International that defines core syntax, types, and built-in objects. JavaScript is the practical language implementation of ECMAScript plus host environment APIs such as browser DOM/fetch or Node.js file and network APIs."
      ),
      q(
        5,
        "What is ECMAScript 6 (ES6)?",
        "ES6, officially called ECMAScript 2015, was a landmark update to JavaScript that modernized the language. It introduced let and const, arrow functions, classes, template literals, destructuring, spread/rest operators, promises, modules, Map, and Set."
      ),
      q(
        6,
        "How does JavaScript work in a browser?",
        "When a browser loads a page, its JavaScript engine (such as Chrome's V8 or Firefox's SpiderMonkey) parses and compiles the script and runs it on a single main thread. The browser also provides Web APIs (DOM, timers, fetch) and an event loop so async callbacks execute without freezing the UI."
      ),
      q(
        7,
        "Where can JavaScript run besides browsers?",
        "Outside web browsers, JavaScript runs on backend servers using Node.js, Deno, or Bun, in mobile apps via React Native and Ionic, in desktop applications via Electron, and in edge or serverless cloud workers."
      ),
      q(
        8,
        "Is JavaScript a compiled or interpreted language?",
        "JavaScript is traditionally described as an interpreted language, but modern JavaScript engines use Just-In-Time (JIT) compilation. The engine quickly interprets code to start fast and compiles hot, frequently executed functions into optimized machine code at runtime."
      ),
      q(
        9,
        "Is JavaScript single-threaded or multithreaded?",
        "JavaScript is single-threaded because its main execution thread processes one task at a time using a single call stack. However, it handles slow operations like network requests and timers asynchronously via runtime APIs and the event loop, and browsers/Node also support background threads via Web Workers or Worker Threads."
      ),
      q(
        10,
        "What is dynamic typing in JavaScript?",
        "Dynamic typing means variables do not have fixed types declared at compile time; instead, types belong to values at runtime. A single variable can hold a number first and later be reassigned a string or an object."
      ),
      q(
        11,
        "What is the difference between JavaScript and Java?",
        "Java and JavaScript are completely different languages despite similar names. Java is a statically typed, class-based language compiled to JVM bytecode, whereas JavaScript is dynamically typed, prototype-based, and built primarily for web runtimes and event-driven apps."
      ),
      q(
        12,
        "What are the advantages and disadvantages of JavaScript?",
        "Advantages include running everywhere (browser, server, mobile), fast feedback without a separate compile step, a huge ecosystem, and strong async support. Disadvantages include loose type coercion surprises, silent runtime type errors without TypeScript, and browser/environment differences."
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
        "Variables are named containers used to store data values in memory so a program can read, update, and reuse them. JavaScript provides three keywords to declare variables: var, let, and const."
      ),
      q(
        14,
        "What is the difference between var, let, and const?",
        "var is function-scoped, hoisted and initialized to undefined, and allows redeclaration and reassignment. let is block-scoped, stays in the Temporal Dead Zone before initialization, and allows reassignment but not redeclaration in the same scope; const is also block-scoped and cannot be reassigned or redeclared."
      ),
      q(
        15,
        "What is variable declaration, initialization, and assignment?",
        "Declaration creates the variable name in scope (let x;). Initialization gives it its starting value when declared or allocated (let x = 10;), while assignment changes or sets the variable's value using = (x = 20;)."
      ),
      q(
        16,
        "Can we redeclare a variable using var?",
        "Yes, var allows redeclaring the same variable name multiple times within the same scope without throwing an error. The later declaration simply overwrites or keeps the existing variable binding, which can cause accidental bugs."
      ),
      q(
        17,
        "Can we redeclare a variable using let?",
        "No, you cannot redeclare a let (or const) variable within the exact same block or scope—doing so throws a SyntaxError. You can, however, declare a new let variable with the same name in a separate inner block (shadowing)."
      ),
      q(
        18,
        "Can we reassign a const variable?",
        "No, reassigning a const variable throws a TypeError because its binding reference is fixed. However, if a const holds an object or array, you can still mutate its properties or elements unless you freeze it."
      ),
      q(
        19,
        "What happens when we access a variable before declaration?",
        "Accessing a var variable before its declaration returns undefined because var is hoisted and pre-initialized. Accessing a let or const variable before its declaration throws a ReferenceError because it is in the Temporal Dead Zone (TDZ)."
      ),
      q(
        20,
        "What is variable shadowing?",
        "Variable shadowing happens when an inner scope declares a variable with the exact same name as a variable in an outer scope. Inside the inner scope, the inner variable temporarily hides the outer one without modifying the outer variable's value."
      ),
      q(
        21,
        "What is illegal variable shadowing?",
        "Illegal shadowing occurs when you try to shadow a block-scoped let or const variable using var inside the same or nested block. Because var hoists up to the enclosing function or global scope, it collides with the outer let/const and throws a SyntaxError."
      ),
      q(
        22,
        "What is the difference between local and global variables?",
        "Global variables are declared outside all functions and blocks and are accessible anywhere in the module or script. Local variables are declared inside a function or block and exist only within that scope, keeping code modular and avoiding naming collisions."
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
        "JavaScript has eight data types in total: seven primitive types (string, number, bigint, boolean, undefined, symbol, and null) and one non-primitive reference type (object, which covers plain objects, arrays, functions, Dates, Maps, and Sets)."
      ),
      q(
        24,
        "What is the difference between primitive and non-primitive data types?",
        "Primitive data types store a single immutable value and are copied and compared by value. Non-primitive (reference) types store collections or complex structures in heap memory, are mutable, and are copied and compared by memory reference."
      ),
      q(
        25,
        "What are primitive data types?",
        "Primitive data types are the seven basic built-in value types in JavaScript: string, number, bigint, boolean, undefined, symbol, and null. They have no methods directly (though JavaScript temporarily wraps primitives like strings in objects when calling methods) and cannot be mutated."
      ),
      q(
        26,
        "What are reference data types?",
        "Reference data types are values derived from Object—including plain objects, arrays, functions, RegExp, Date, Map, and Set. When you assign a reference variable to another variable, both point to the same underlying object in memory."
      ),
      q(
        27,
        "What is the difference between null and undefined?",
        "undefined means a variable has been declared, a function parameter was omitted, or an object property does not exist yet—it is JavaScript's default uninitialized state. null is an explicit value assigned by developers to represent intentional emptiness or 'no object'."
      ),
      q(
        28,
        "What is NaN in JavaScript?",
        "NaN stands for 'Not-a-Number' and is a special numeric value produced when an arithmetic operation or numeric parse fails (such as Number('abc') or 0 / 0). Uniquely, typeof NaN is 'number' and NaN === NaN is false, so always check it using Number.isNaN(val)."
      ),
      q(
        29,
        "What is the typeof operator?",
        "The typeof operator returns a lowercase string indicating the type of an expression, such as 'string', 'number', 'boolean', 'undefined', 'object', or 'function'. Note that typeof does not throw if given an undeclared identifier—it safely returns 'undefined'."
      ),
      q(
        30,
        "What is the difference between undefined and not defined?",
        "undefined means a variable has been declared in scope but has not been given a value yet. 'not defined' (ReferenceError) means the variable has never been declared anywhere in the accessible scope chain."
      ),
      q(
        31,
        "What is the difference between Number and BigInt?",
        "Number uses 64-bit floating-point representation supporting decimals and safe integers only up to 2^53 - 1 (Number.MAX_SAFE_INTEGER). BigInt (written with an n suffix like 99n) represents integers of arbitrary precision without overflow, though it cannot hold decimals or mix directly with Number in math."
      ),
      q(
        32,
        "What is Symbol in JavaScript?",
        "Symbol is a primitive type introduced in ES6 whose instances are guaranteed to be completely unique and immutable. Symbols are mainly used as non-colliding object property keys and for built-in JavaScript protocols such as Symbol.iterator."
      ),
      q(
        33,
        "What is the difference between String and String object?",
        "A string primitive ('hello') has typeof 'string', compares directly by text value, and is lightweight. A String object created with new String('hello') has typeof 'object', compares by object reference instead of characters, and is almost always discouraged."
      ),
      q(
        34,
        "Is an array a primitive or reference data type?",
        "An array is a non-primitive (reference) data type in JavaScript—specifically a specialized Object indexed by integers. Because typeof [] returns 'object', use Array.isArray(val) to accurately check for arrays."
      ),
      q(
        35,
        "Is null an object in JavaScript?",
        "No, null is a primitive value representing intentional absence of an object, even though typeof null famously returns 'object'. That behavior is a historical bug from JavaScript's first implementation kept for backward compatibility; always check null with val === null."
      ),
      q(
        36,
        "What is the difference between mutable and immutable values?",
        "Mutable values (like objects and arrays) can have their contents altered in place without creating a new reference. Immutable values (all primitives such as strings, numbers, and booleans) cannot be modified—operations always produce a brand-new value."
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
        "Operators are special symbols or keywords (such as +, ===, &&, ??, and typeof) that perform mathematical, assignment, comparison, logical, or bitwise operations on one or more operands and produce a result."
      ),
      q(
        38,
        "What are arithmetic operators?",
        "Arithmetic operators perform math on numbers: + (addition), - (subtraction), * (multiplication), / (division), % (remainder/modulo), ** (exponentiation), ++ (increment), and -- (decrement). Note that + also concatenates strings if either operand is a string."
      ),
      q(
        39,
        "What are comparison operators?",
        "Comparison operators compare two values and return a boolean: == (loose equality), === (strict equality), !=, !==, >, <, >=, and <=. Always prefer strict equality === and !== to avoid hidden type-coercion bugs."
      ),
      q(
        40,
        "What are logical operators?",
        "JavaScript has four main logical operators: && (AND), || (OR), ! (NOT), and ?? (nullish coalescing). In JavaScript, &&, ||, and ?? return the actual deciding operand value via short-circuiting rather than strictly true or false."
      ),
      q(
        41,
        "What is the difference between == and ===?",
        "== (loose equality) converts operands of different types before comparing (so 5 == '5' is true), which leads to surprising edge cases. === (strict equality) checks both value and type with zero conversion, returning false immediately if types differ."
      ),
      q(
        42,
        "What is the difference between && and ||?",
        "&& (logical AND) stops and returns the first falsy operand it encounters, or the last operand if all are truthy. || (logical OR) stops and returns the first truthy operand it encounters, or the last operand if all are falsy."
      ),
      q(
        43,
        "What is the NOT (!) operator?",
        "The unary logical NOT operator (!) converts its operand to a boolean and returns the opposite boolean value (true becomes false, 0 becomes true). Using double NOT (!!) converts any truthy or falsy value directly into a strict boolean."
      ),
      q(
        44,
        "What is the ternary operator?",
        "The ternary (conditional) operator `condition ? exprIfTrue : exprIfFalse` is a concise three-part expression that evaluates condition and returns one of two values. Unlike an if...else statement, it is an expression and can be assigned directly or used inside JSX."
      ),
      q(
        45,
        "What is the nullish coalescing operator (??)?",
        "The nullish coalescing operator (a ?? b) returns b only when a is null or undefined (nullish). Unlike ||, it preserves valid falsy values such as 0, '', false, and NaN without falling back."
      ),
      q(
        46,
        "What is the optional chaining operator (?.)?",
        "Optional chaining (obj?.prop, obj?.[key], or fn?.()) safely accesses nested properties or calls methods, immediately short-circuiting to undefined if the target before ?. is null or undefined instead of throwing a TypeError."
      ),
      q(
        47,
        "What is the difference between || and ???",
        "|| checks truthiness, so 0 || 10 or '' || 'default' falls back to the right-hand side and accidentally overwrites 0 or empty strings. ?? checks nullishness only (null or undefined), so 0 ?? 10 returns 0."
      ),
      q(
        48,
        "What is the assignment operator?",
        "The basic assignment operator (=) stores the right-hand value into a variable or property, and compound variants (+=, -=, *=, &&=, ||=, ??=) combine an operation with assignment in one concise step."
      ),
      q(
        49,
        "What is the difference between ++i and i++?",
        "Prefix increment (++i) increments i first and evaluates to the new incremented value. Postfix increment (i++) returns the original value first and then increments i afterward."
      ),
      q(
        50,
        "What is operator precedence?",
        "Operator precedence defines the order in which operators are evaluated inside an expression when parentheses are absent (for example, * runs before +, and && runs before ||). Using parentheses clarifies complex expressions and avoids bugs."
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
        "Conditional statements (if, else if, else, switch, and the ternary operator) control program flow by executing different blocks of code depending on whether conditions evaluate to truthy or false."
      ),
      q(
        52,
        "What is the difference between if, else-if, and else?",
        "if tests the primary condition; else if tests additional fallback conditions only if previous ones were falsy; and else runs as a final default block when every preceding condition was falsy."
      ),
      q(
        53,
        "What is the difference between switch and if-else?",
        "if-else handles arbitrary boolean conditions, ranges, and multiple variables, whereas switch compares one expression against discrete values using strict === equality. Without a break keyword in switch cases, execution falls through into subsequent cases."
      ),
      q(
        54,
        "What are truthy and falsy values?",
        "JavaScript has exactly eight falsy values that coerce to false in boolean contexts: false, 0, -0, 0n, '', null, undefined, and NaN. Every other value—including '0', 'false', empty array [], and empty object {}—is truthy."
      ),
      q(
        55,
        "What is type coercion in conditional statements?",
        "Inside an if (...) condition, JavaScript automatically coerces any expression to a boolean using ToBoolean rules. Because 0 and '' coerce to false, check `value !== undefined` or `value != null` explicitly when 0 or '' are valid inputs."
      ),
      q(
        56,
        "What is short-circuit evaluation?",
        "Short-circuit evaluation means && and || stop evaluating as soon as the outcome is guaranteed. In `isLoggedIn && showProfile()`, showProfile() never runs if isLoggedIn is falsy; in `port || 3000`, 3000 is ignored if port is truthy."
      ),
    ]
  ),
];
