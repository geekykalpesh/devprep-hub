# Scope

> **Subject:** JavaScript | **Difficulty:** Beginner | **Tags:** `scope`, `lexical-scope`, `block-scope`, `closures`

## 1. Definition

**Scope** determines where variables, functions, and objects are accessible in your code at runtime.

---

## 2. Why Do We Need It?

Without scope, every variable would be global, causing naming collisions, accidental overwrites, and memory leaks. Scope isolates variables to the smallest region of code that needs them.

---

## 3. How Does It Work?

JavaScript uses **Lexical (Static) Scoping**, meaning a function's scope is determined by where it is **written** in the source code, not where it is called.

Types of scope:
1. **Global Scope:** Accessible anywhere in the program.
2. **Module Scope:** Variables in an ES module are scoped to that file unless exported.
3. **Function Scope:** Variables declared with `var`, `let`, or `const` inside a function are accessible only inside that function.
4. **Block Scope:** Variables declared with `let` or `const` inside `{ ... }` (such as `if`, `for`, `while`) are confined to that block.

When resolving a variable, JavaScript walks up the **Scope Chain** from the innermost scope outward to the global scope.

---

## 4. Architecture / Diagram

```mermaid
flowchart BT
    Inner["Inner Block Scope (let c)"] --> Func["Function Scope (let b)"]
    Func --> Global["Global Scope (const a)"]
```

---

## 5. Practical Code Example

```javascript
const globalVar = "Global";

function outer() {
  const outerVar = "Outer";

  if (true) {
    const blockVar = "Block";
    var functionScopedVar = "Function";
    console.log(globalVar, outerVar, blockVar); // All accessible
  }

  console.log(functionScopedVar); // "Function" (var ignores block scope)
  // console.log(blockVar); // ReferenceError: blockVar is not defined
}

outer();
```

---

## 6. Common Mistakes

- **Leaking globals:** Assigning to an undeclared variable (`x = 10`) in non-strict mode creates a global property. Always use `"use strict"` or ES modules.
- **Using `var` inside `for` loops with async callbacks:** `var` shares one binding across all iterations, whereas `let` creates a fresh binding per iteration.

---

## 7. Related Concepts

- [Hoisting](./hoisting.md)
- [Closures](./closures.md)

---

## 8. Interview Questions

### Beginner

**Q1: What is block scope in JavaScript?**

**Answer:** Block scope means a variable declared with `let` or `const` inside curly braces `{ ... }` is only accessible within that block and any nested blocks inside it.

### Intermediate

**Q2: What is the Scope Chain?**

**Answer:** When JavaScript looks up a variable, it searches the current local scope first. If not found, it checks the outer lexical scope, continuing up until the global scope. If still not found, it throws a `ReferenceError`.

### Advanced

**Q3: What is the difference between Lexical Scope and Dynamic Scope?**

**Answer:** Lexical scope resolves variables based on where a function was defined in the source code. Dynamic scope resolves variables based on the call stack (where the function was invoked). JavaScript uses lexical scoping (with `this` being the notable exception determined by call site).

---

## 9. Quick Revision

- `let` and `const` are block-scoped; `var` is function-scoped.
- Inner scopes can read outer scopes, but outer scopes cannot read inner scopes.

---

## 10. References

- [MDN: Scope](https://developer.mozilla.org/en-US/docs/Glossary/Scope)
