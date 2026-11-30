# Variables and Data Types

> **Subject:** JavaScript | **Difficulty:** Beginner | **Tags:** `variables`, `let`, `const`, `var`, `primitives`, `types`

## 1. Definition

A **variable** is a named container that stores data in memory. JavaScript is **dynamically typed**, meaning variables do not have fixed types—the value held by a variable determines its type at runtime.

---

## 2. Why Do We Need It?

Programs need to store, update, and pass around values such as user names, API responses, and counters. Choosing the right variable declaration (`const`, `let`, or `var`) prevents accidental reassignments and scoping bugs.

---

## 3. How Does It Work?

JavaScript has **7 primitive types** (immutable, compared by value) and **Object** (mutable, compared by reference):

- **Primitives:** `string`, `number`, `bigint`, `boolean`, `undefined`, `null`, `symbol`
- **Non-Primitive:** `object` (includes plain objects, arrays, functions, `Date`, `Map`, `Set`)

Variable declarations:
- `const`: Block-scoped, cannot be reassigned (preferred default).
- `let`: Block-scoped, can be reassigned.
- `var`: Function-scoped, hoisted and initialized as `undefined` (legacy; avoid in modern JS).

---

## 4. Syntax

```javascript
const appName = "DevPrep Hub"; // string
let score = 95;                // number
const isReady = true;          // boolean
let emptyValue = null;         // intentional absence of value
let notAssigned;               // undefined
const user = { name: "Kartik" }; // object
```

---

## 5. Practical Code Example

```javascript
const userProfile = {
  name: "Kalpesh",
  topicsCompleted: 4,
};

// Mutating a property on a const object is allowed
userProfile.topicsCompleted += 1;

// Primitive values are copied by value
let a = 10;
let b = a;
b = 20;
console.log(a, b); // 10, 20

// Objects are copied by reference
const ref1 = { count: 1 };
const ref2 = ref1;
ref2.count = 99;
console.log(ref1.count); // 99
```

---

## 6. Common Mistakes

- **Using `typeof null` expecting `"null"`:** `typeof null` returns `"object"` due to a historical JavaScript bug. Use `value === null` to check for `null`.
- **Thinking `const` makes objects immutable:** `const` only prevents reassigning the variable binding, not mutating object properties. Use `Object.freeze()` for shallow immutability.

---

## 7. Related Concepts

- [Scope](./scope.md)
- [Hoisting](./hoisting.md)

---

## 8. Interview Questions

### Beginner

**Q1: What is the difference between `null` and `undefined`?**

**Answer:** `undefined` means a variable has been declared but not assigned a value yet. `null` is an explicit assignment representing "no value" or an intentionally empty object reference.

### Intermediate

**Q2: What is the difference between `var`, `let`, and `const`?**

**Answer:** `var` is function-scoped and hoisted with an initial value of `undefined`. `let` and `const` are block-scoped (`{ ... }`) and live in the Temporal Dead Zone (TDZ) until their declaration is evaluated. `const` also forbids reassignment of the binding.

### Advanced

**Q3: Why does `0.1 + 0.2 === 0.3` evaluate to `false` in JavaScript?**

**Answer:** JavaScript numbers use IEEE 754 double-precision 64-bit floating-point representation. `0.1` and `0.2` cannot be represented exactly in binary floating point, producing `0.30000000000000004`. Compare floats using an epsilon tolerance (`Math.abs(a - b) < Number.EPSILON`) or work in integer cents for currency.

---

## 9. Quick Revision

- Default to `const`; use `let` only when reassignment is required; avoid `var`.
- Primitives are copied by value; objects are copied by reference.
- Always use strict equality (`===`) to avoid implicit type coercion surprises.

---

## 10. References

- [MDN: JavaScript Data Types and Data Structures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures)
