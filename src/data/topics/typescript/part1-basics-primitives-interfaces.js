import { makeTsTopic, tq } from "./helper.js";

export const tsPart1BasicsPrimitivesInterfaces = [
  makeTsTopic(
    1,
    "typescript-fundamentals-tsconfig",
    "TypeScript Fundamentals & Compiler Setup",
    "Beginner",
    ["fundamentals", "tsconfig", "strict", "any-unknown"],
    [
      tq(
        1,
        "What is TypeScript and how is it different from JavaScript?",
        "TypeScript is a statically typed superset of JavaScript developed by Microsoft that compiles down to plain JavaScript. Every valid JS file is valid TS, while TypeScript adds compile-time type checking, rich IDE autocomplete, safe refactoring, and early bug detection before code ever runs.",
        {
          headers: ["Feature", "JavaScript", "TypeScript"],
          rows: [
            ["Type Checking", "Dynamic (checked at runtime)", "Static (checked at compile time)"],
            ["Bug Detection", "Crashes or NaN during execution", "Highlighted immediately in IDE & build"],
            ["Runtime Overhead", "Zero", "Zero (types are erased during compilation)"],
            ["Best Fit", "Tiny scripts, quick prototypes", "Production apps, team codebases, APIs"],
          ],
        }
      ),
      tq(
        2,
        "Does TypeScript run directly in the browser or add runtime overhead?",
        "No! Browsers only run JavaScript. During build (`tsc`, Vite, esbuild, or SWC), all TypeScript interfaces, type aliases, and annotations are completely stripped away (**type erasure**), leaving pure JavaScript with zero runtime performance penalty."
      ),
      tq(
        3,
        "What does `\"strict\": true` inside `tsconfig.json` enable?",
        "Enabling `\"strict\": true` turns on TypeScript's core safety suite together: `noImplicitAny` (forbids silent fallback to `any`), `strictNullChecks` (`null` and `undefined` must be handled explicitly), `strictFunctionTypes` (safe callback parameter checks), `strictBindCallApply`, and `strictPropertyInitialization`.",
        `// Recommended production tsconfig.json snippet
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "skipLibCheck": true
  }
}`
      ),
      tq(
        4,
        "What is the difference between Type Annotation and Type Inference?",
        "With **Type Annotation**, you explicitly write `: number` or `: User`. With **Type Inference**, TypeScript automatically deduces the type from the assigned value (`let count = 5` infers `number`). Best practice: let TS infer obvious local variables, and explicitly annotate function parameters, public return types, and empty initial states."
      ),
      tq(
        5,
        "What is the difference between `any`, `unknown`, `never`, and `void`?",
        "These four special types sit at the extremes of TypeScript's type system—knowing them is an instant interview signal.",
        {
          headers: ["Type", "Meaning", "Can Assign Anything To It?", "Must Narrow Before Using?"],
          rows: [
            ["any", "Disables type checking completely (escape hatch)", "Yes", "No (unsafe!)"],
            ["unknown", "Type-safe top type (value could be anything)", "Yes", "Yes (must check typeof/instanceof first)"],
            ["void", "Function returns no meaningful value", "Only undefined", "N/A"],
            ["never", "Impossible value (function throws or infinite loop)", "Nothing assigns to never", "Signals unreachable code"],
          ],
        },
        `function handleValue(input: unknown) {
  // input.toUpperCase(); // Error: 'input' is of type 'unknown'
  if (typeof input === "string") {
    return input.toUpperCase(); // Safe after narrowing!
  }
  return "";
}`
      ),
      tq(
        6,
        "Why is `unknown` always preferred over `any` for API responses or `JSON.parse`?",
        "`any` infects your entire codebase because it disables type errors on downstream properties (`data.foo.bar()` compiles even if `foo` is `undefined`). `unknown` forces you to narrow or validate the data with `typeof`, type guards, or Zod before accessing properties."
      ),
      tq(
        7,
        "What is `strictNullChecks` and why does it prevent the 'billion-dollar mistake'?",
        "With `strictNullChecks` off, `null` and `undefined` silently fit inside `string` or `User`, causing runtime `Cannot read properties of null` crashes. With `strictNullChecks: true`, nullable values must be written explicitly (`User | null`), forcing you to handle `if (user)` or `user?.name`."
      ),
      tq(
        8,
        "What are `.d.ts` Declaration Files and `@types/*` packages?",
        "`.d.ts` files contain ONLY TypeScript type definitions (no runtime JS code) so TypeScript understands plain JavaScript libraries. For popular npm packages written in JS (like `express` or `lodash`), community-maintained types live under `@types/express` from DefinitelyTyped (`npm i -D @types/express`)."
      ),
      tq(
        9,
        "What does `noUncheckedIndexedAccess` do in `tsconfig.json`?",
        "By default, accessing `arr[99]` or `dict['missing']` gives type `string`, even though at runtime it could be `undefined`! Turning on `noUncheckedIndexedAccess: true` types indexed lookups as `string | undefined`, eliminating silent out-of-bounds bugs."
      ),
      tq(
        10,
        "Practice: Replace unsafe `any` usage with `unknown` and strict type checking.",
        "Task: Refactor a legacy `parseUserName(rawJson: string): any` function so it uses `unknown`, checks runtime shape safely, and returns `string`.",
        `// Practice Solution:
function parseUserName(rawJson: string): string {
  const parsed: unknown = JSON.parse(rawJson);
  if (
    typeof parsed === "object" &&
    parsed !== null &&
    "name" in parsed &&
    typeof parsed.name === "string"
  ) {
    return parsed.name;
  }
  throw new Error("Invalid user JSON payload");
}`
      ),
    ]
  ),
  makeTsTopic(
    2,
    "primitives-arrays-tuples-literals",
    "Primitive, Array, Tuple & Literal Types",
    "Beginner",
    ["primitives", "tuples", "literals", "as-const", "enums"],
    [
      tq(
        11,
        "What are TypeScript's Primitive Types and why avoid capitalized `String` or `Number`?",
        "Use lowercase `string`, `number`, `boolean`, `bigint`, `symbol`, `null`, and `undefined`. Capitalized `String` and `Number` refer to JavaScript wrapper objects (`new String('hi')`)—never use them in type annotations."
      ),
      tq(
        12,
        "What is the difference between `string[]`, `Array<string>`, and `readonly string[]`?",
        "`string[]` and `Array<string>` are identical mutable string arrays. Adding `readonly` (`readonly string[]` or `ReadonlyArray<string>`) prevents calling mutating methods like `.push()`, `.pop()`, or `.sort()`—great for React props and immutable functions.",
        `function sum(nums: readonly number[]): number {
  // nums.push(4); // Error: Property 'push' does not exist on type 'readonly number[]'
  return nums.reduce((acc, n) => acc + n, 0);
}`
      ),
      tq(
        13,
        "What is a Tuple in TypeScript and when is it useful?",
        "A Tuple is a fixed-length array where each position has a specific known type (for example `[number, string]` or React's `[state, setState]`). Always watch out for `.push()` on non-readonly tuples—mark tuples `readonly` (`readonly [number, number]`) to lock length strictly.",
        `type HttpStatus = readonly [code: number, message: string];
const ok: HttpStatus = [200, "OK"];`
      ),
      tq(
        14,
        "What are Literal Types and how does `as const` work?",
        "Literal types narrow a value to one exact string, number, or boolean (`type Method = 'GET' | 'POST'`). Adding `as const` (const assertion) turns an entire object or array deeply `readonly` and narrows every property to its exact literal type instead of `string` or `number`.",
        `const ROUTES = {
  home: "/",
  login: "/auth/login",
} as const;
// typeof ROUTES.login is literally "/auth/login", NOT string`
      ),
      tq(
        15,
        "How do `enum` vs `as const` Union Objects compare?",
        "TypeScript `enum` generates extra runtime JavaScript code (and numeric enums allow unsafe arbitrary numbers!). Modern TypeScript projects often prefer `as const` objects + union types because they have zero runtime overhead and stay pure JavaScript when stripped.",
        {
          headers: ["Feature", "TS enum", "as const Object + Union Type"],
          rows: [
            ["Runtime JS Output", "Generates IIFE lookup object", "Plain JS object, union types erased completely"],
            ["Type Safety", "Numeric enums accept any number in TS <5", "Strictly accepts only exact union values"],
            ["Tree-Shaking", "Harder in some bundlers", "Effortless"],
          ],
        },
        `const ROLES = {
  ADMIN: "admin",
  MEMBER: "member",
} as const;

type Role = (typeof ROLES)[keyof typeof ROLES]; // "admin" | "member"`
      ),
      tq(
        16,
        "When should you use `Record<K, V>` vs an Index Signature?",
        "An index signature (`{ [key: string]: number }`) works for arbitrary dynamic string/number keys. `Record<K, V>` is cleaner and ALSO supports restricted union keys (`Record<'PENDING' | 'PAID', string>`), ensuring every key in the union is present!"
      ),
      tq(
        17,
        "What is Excess Property Checking on fresh object literals?",
        "When you pass an object literal directly to a typed variable or function (`const u: User = { name: 'A', typo: 1 }`), TypeScript rejects unknown extra keys immediately to catch typos. Assigning via an intermediate variable bypasses excess property checking as long as all required properties match (structural typing)."
      ),
      tq(
        18,
        "What is the difference between optional property `age?: number` and `age: number | undefined`?",
        "`age?: number` allows omitting the `age` key completely `{}` (`exactOptionalPropertyTypes` distinguishes omitted vs explicit `undefined`). `age: number | undefined` requires the key `age` to exist in the object literal, even if its value is `undefined`."
      ),
      tq(
        19,
        "What are Template Literal Types at a basic level (`on${string}`)?",
        "Template literal types build exact string patterns by combining unions inside backtick type templates—such as `type Size = `${number}px` | `${number}rem`` or event names `on${'Click' | 'Hover'}`."
      ),
      tq(
        20,
        "Practice: Create an immutable HTTP method/status config using `as const` and `Record`.",
        "Task: Define `METHODS = ['GET', 'POST', 'DELETE'] as const`, derive `type HttpMethod` from it, and map each method to a description using `Record<HttpMethod, string>`.",
        `// Practice Solution:
const METHODS = ["GET", "POST", "DELETE"] as const;
type HttpMethod = (typeof METHODS)[number]; // "GET" | "POST" | "DELETE"

const methodDocs: Record<HttpMethod, string> = {
  GET: "Fetch resource",
  POST: "Create resource",
  DELETE: "Remove resource",
};`
      ),
    ]
  ),
  makeTsTopic(
    3,
    "interfaces-type-aliases-structural",
    "Interfaces, Type Aliases & Structural Typing",
    "Beginner",
    ["interface", "type", "structural-typing", "satisfies", "assertions"],
    [
      tq(
        21,
        "What is the difference between `interface` and `type` in TypeScript?",
        "Both describe object shapes, but `type` handles unions, tuples, primitives, and conditional types, whereas `interface` supports declaration merging and slightly faster compiler caching on deep object hierarchies.",
        {
          headers: ["Feature", "interface", "type"],
          rows: [
            ["Objects & Functions", "Yes", "Yes"],
            ["Primitives / Unions / Tuples", "No", "Yes (type ID = string | number)"],
            ["Inheritance", "extends BaseInterface", "Intersection (&)"],
            ["Declaration Merging", "Yes (multiple declarations merge)", "No (duplicate identifier error)"],
            ["When to Choose", "Object contracts, library public APIs", "Unions, utilities, component props, mapped types"],
          ],
        }
      ),
      tq(
        22,
        "What is Declaration Merging and Module Augmentation?",
        "If you declare the same `interface` twice in the same scope, TypeScript merges their fields automatically. Libraries rely on this for **Module Augmentation**—for example adding `req.user` onto Express's `Request` interface globally.",
        `// Augmenting Express Request interface cleanly
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: string };
    }
  }
}`
      ),
      tq(
        23,
        "What is Structural Typing (Duck Typing) vs Nominal Typing?",
        "TypeScript is **structurally typed**: two types are compatible if they have the same shape/members, regardless of their declared names ('if it walks like a duck and quacks like a duck'). Languages like Java/C# are nominally typed (same shape with different class names are incompatible)."
      ),
      tq(
        24,
        "What is the difference between Union (`|`) and Intersection (`&`) types?",
        "A Union (`A | B`) means a value can be EITHER `A` OR `B` (you can safely read only properties shared by both until narrowing). An Intersection (`A & B`) combines BOTH shapes together—a value must have ALL properties from `A` AND `B`."
      ),
      tq(
        25,
        "Why does intersecting conflicting property types produce `never`?",
        "If `type A = { id: string }` and `type B = { id: number }`, then `(A & B)['id']` becomes `string & number` = `never`, because no value can simultaneously be both a string and a number!"
      ),
      tq(
        26,
        "What does the `satisfies` operator do (vs `: Type` and `as Type`)?",
        "Introduced in TS 4.9, `satisfies` checks that a value matches a type WITHOUT widening away its exact inferred literal types!",
        {
          headers: ["Syntax", "Validates Shape?", "Preserves Narrow Inferred Types?", "Runtime Risk"],
          rows: [
            ["const x: Palette = {...}", "Yes", "No (widens keys/values to Palette)", "Safe"],
            ["const x = {...} as Palette", "Weak (can lie/hide missing fields)", "No", "Unsafe if cast hides errors"],
            ["const x = {...} satisfies Palette", "Yes (strictly checked)", "Yes! Keeps exact literals & methods", "Safest modern choice"],
          ],
        },
        `type ColorMap = Record<string, string | [number, number, number]>;

const theme = {
  primary: "#000000",
  accent: [255, 255, 255],
} satisfies ColorMap;

theme.primary.toUpperCase(); // Works! TS still knows primary is string
theme.accent.map((n) => n);  // Works! TS still knows accent is number[]`
      ),
      tq(
        27,
        "What are Type Assertions (`as`) and Non-Null Assertions (`!`)—and why be careful?",
        "`value as User` forces TypeScript to trust your claim without checking at runtime (`as any as Target` bypasses everything). Similarly, `user!.name` tells TS 'trust me, this isn't null'. Overusing `as` or `!` defeats TypeScript safety and causes runtime crashes—prefer real narrowing or validation."
      ),
      tq(
        28,
        "What is the difference between `object`, `{}` (empty object), and `Record<string, unknown>`?",
        "`{}` (and `Object`) actually matches ANY non-nullish value including `'hello'` and `42`! `object` matches any non-primitive (objects, arrays, functions). For a dictionary/JSON object with string keys, always use `Record<string, unknown>`."
      ),
      tq(
        29,
        "When should you prefer `interface extends` over type intersection (`&`)?",
        "On large apps, `interface Child extends Parent` caches property resolution cleanly in the TypeScript compiler and gives clear error messages when two parent fields conflict, whereas deep `&` chains recalculate intersections repeatedly."
      ),
      tq(
        30,
        "Practice: Use `satisfies` and Union/Intersection to type a theme config safely.",
        "Task: Define `BaseEntity` (`id`, `createdAt`) and `User` extending it, plus validate an env config object with `satisfies Record<string, string | number>` while preserving `env.PORT` as `number`.",
        `// Practice Solution:
interface BaseEntity {
  id: string;
  createdAt: Date;
}

interface User extends BaseEntity {
  email: string;
}

const env = {
  PORT: 3000,
  HOST: "localhost",
} satisfies Record<string, string | number>;

const nextPort: number = env.PORT + 1; // TS knows PORT is number!`
      ),
    ]
  ),
];
