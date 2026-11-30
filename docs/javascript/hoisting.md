# Hoisting

> **Subject:** JavaScript | **Difficulty:** Beginner | **Tags:** `hoisting`, `tdz`, `execution-context`

## 1. Definition

**Hoisting** is JavaScript's behavior of registering variable and function declarations in memory during the compilation/creation phase of an execution context before code executes line by line.

---

## 2. Why Do We Need It?

Understanding hoisting explains why calling a function declaration before its line in a file works, while accessing `let`/`const` before initialization throws a `ReferenceError`.

---

## 3. How Does It Work?

During the **Creation Phase** of the Execution Context:
- **Function declarations** (`function foo() {}`) are hoisted completely—both name and body.
- **`var` declarations** are hoisted and initialized to `undefined`.
- **`let` and `const` declarations** are hoisted into memory, **but remain uninitialized** in the **Temporal Dead Zone (TDZ)** until execution reaches their declaration line.
- **Function expressions and arrow functions** follow the hoisting rules of their variable (`var`, `let`, or `const`).

---

## 4. Practical Code Example

```javascript
// 1. Function declaration: works before definition
greet(); // "Hello!"
function greet() {
  console.log("Hello!");
}

// 2. var: hoisted as undefined
console.log(a); // undefined
var a = 5;

// 3. let / const: Temporal Dead Zone (TDZ)
// console.log(b); // ReferenceError: Cannot access 'b' before initialization
let b = 10;

// 4. Function expression with var
// sayHi(); // TypeError: sayHi is not a function (because sayHi is undefined)
var sayHi = function () {
  console.log("Hi!");
};
```

---

## 5. Common Mistakes

- **Relying on `var` hoisting:** Reading `var` before its assignment silently yields `undefined` instead of failing loudly.
- **Confusing `ReferenceError` with "not hoisted" for `let`/`const`:** `let` and `const` *are* hoisted (otherwise an outer variable with the same name would be read instead of throwing a TDZ error).

---

## 6. Related Concepts

- [Variables and Data Types](./variables-and-data-types.md)
- [Scope](./scope.md)

---

## 7. Interview Questions

### Beginner

**Q1: Why can you call a function declaration before it appears in the file?**

**Answer:** During the execution context's creation phase, JavaScript stores the entire function declaration in memory before running the code line by line.

### Intermediate

**Q2: What is the Temporal Dead Zone (TDZ)?**

**Answer:** The TDZ is the period between entering a scope and the line where a `let` or `const` variable is declared. Accessing the variable inside the TDZ throws a `ReferenceError`.

### Advanced

**Q3: What is the difference between a function declaration and a function expression regarding hoisting?**

**Answer:** A function declaration is hoisted with its full body and can be invoked before its definition. A function expression assigned to `var` is hoisted as `undefined` (calling it throws a `TypeError`), while one assigned to `let` or `const` is in the TDZ (calling it throws a `ReferenceError`).

---

## 8. Quick Revision

- Function declarations: fully hoisted.
- `var`: hoisted as `undefined`.
- `let` / `const`: hoisted, uninitialized (TDZ until declaration line).

---

## 9. References

- [MDN: Hoisting](https://developer.mozilla.org/en-US/docs/Glossary/Hoisting)
