# CommonJS vs ES Modules

> **Subject:** Node.js | **Difficulty:** Beginner | **Tags:** `commonjs`, `esm`, `modules`, `import`, `require`

## 1. Definition

**CommonJS (CJS)** and **ES Modules (ESM)** are the two module systems supported by Node.js for splitting code into reusable files and importing/exporting functionality.

---

## 2. Why Do We Need It?

Modules prevent global namespace pollution, organize large codebases into focused files, and explicitly declare dependencies between files.

---

## 3. Comparison: CommonJS vs. ES Modules

| Feature | CommonJS (`require`) | ES Modules (`import`) |
| :--- | :--- | :--- |
| **Syntax** | `require()` / `module.exports` | `import` / `export` |
| **Loading** | Synchronous (dynamic at runtime) | Asynchronous (statically analyzable) |
| **Tree Shaking** | Difficult | Supported out of the box |
| **Top-level `await`** | Not supported | Supported |
| **File Extension / Config** | Default `.js` or `.cjs` | `.mjs` or `"type": "module"` in `package.json` |

---

## 4. Practical Code Example

```javascript
// CommonJS (math.cjs)
function add(a, b) {
  return a + b;
}
module.exports = { add };

// Importing in CommonJS
const { add } = require("./math.cjs");
```

```javascript
// ES Modules (math.mjs)
export function add(a, b) {
  return a + b;
}

// Importing in ES Modules
import { add } from "./math.mjs";
```

---

## 5. Common Mistakes

- **Mixing `require` and `import` in the same file without care:** In ESM files (`"type": "module"`), `require`, `__dirname`, and `__filename` are not defined directly (use `import.meta.url` or `createRequire`).
- **Forgetting file extensions in ESM:** Relative imports in Node.js ESM require explicit extensions (`import './utils.js'`).

---

## 6. Related Concepts

- [What is Node.js?](./what-is-nodejs.md)

---

## 7. Interview Questions

### Beginner

**Q1: How do you enable ES Modules in a Node.js project?**

**Answer:** Either set `"type": "module"` in `package.json` or name files with the `.mjs` extension.

### Intermediate

**Q2: Why is static `import` better for bundlers than `require()`?**

**Answer:** ES Module `import`/`export` statements are statically analyzed before execution, enabling **tree shaking** (removing unused exports) by bundlers like Vite, Webpack, and Rollup.

### Advanced

**Q3: How do you get `__dirname` inside an ES Module in Node.js?**

**Answer:** In Node.js 20.11+, use `import.meta.dirname` and `import.meta.filename`. In older versions, derive it using `path.dirname(fileURLToPath(import.meta.url))`.

---

## 8. Quick Revision

- CJS = `require` / `module.exports` (synchronous).
- ESM = `import` / `export` (standard JS, static, supports top-level `await`).

---

## 9. References

- [Node.js Docs: Modules (ESM & CommonJS)](https://nodejs.org/api/esm.html)
