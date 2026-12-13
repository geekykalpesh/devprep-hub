import { makeTsTopic, tq } from "./helper.js";

export const tsPart3GenericsUtilityMapped = [
  makeTsTopic(
    7,
    "generics-deep-dive",
    "Generics Deep Dive",
    "Intermediate",
    ["generics", "constraints", "keyof", "variance"],
    [
      tq(
        61,
        "What are Generics (`<T>`) and why use them instead of `any`?",
        "Generics act as type variables so a single function, interface, or class works safely across many types while preserving the relationship between inputs and outputs. Unlike `any` (which forgets what went in), `<T>(val: T): T` remembers exact types at the call site."
      ),
      tq(
        62,
        "How do Generic Functions and Type Argument Inference work?",
        "You rarely need to write `identity<string>('hello')` manually—TypeScript infers `T = string` directly from the argument you pass.",
        `function firstElement<T>(items: readonly T[]): T | undefined {
  return items[0];
}

const firstNum = firstElement([10, 20, 30]); // inferred: number | undefined
const firstStr = firstElement(["a", "b"]);   // inferred: string | undefined`
      ),
      tq(
        63,
        "How do Generic Constraints (`<T extends ...>`) limit accepted types safely?",
        "When a generic function needs `.length` or `.id` on `T`, constrain `T` using `T extends { length: number }`. Any object, string, or array having `.length` works while keeping its full return type intact.",
        `function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

const word = longest("react", "typescript"); // string`
      ),
      tq(
        64,
        "How do `keyof T` and `<T, K extends keyof T>` build bug-free object accessors?",
        "`K extends keyof T` restricts `key` strictly to valid property names of `obj`, and returns `T[K]` (the exact type of that property!). Calling `getProperty(user, 'typo')` fails immediately at compile time.",
        `function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { id: 1, name: "Kartik", active: true };
const activeFlag = getProperty(user, "active"); // boolean`
      ),
      tq(
        65,
        "How do Generic Interfaces and Default Type Parameters work?",
        "API envelopes (`ApiResponse<T>`) commonly use generic types with defaults (`T = unknown`) so callers can supply a specific payload shape or rely on the safe default.",
        `interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  timestamp: number;
}

const userRes: ApiResponse<{ id: number; name: string }> = {
  success: true,
  data: { id: 1, name: "Kartik" },
  timestamp: Date.now(),
};`
      ),
      tq(
        66,
        "How do Multiple Type Parameters work (`<K, V>`)?",
        "Use multiple generic parameters whenever inputs carry independent types whose relationship should be preserved in the output—like transforming dictionaries or `map` functions.",
        `function pair<K, V>(key: K, value: V): [K, V] {
  return [key, value];
}

const entry = pair("role", 42); // [string, number]`
      ),
      tq(
        67,
        "When should you avoid an unnecessary Generic Parameter?",
        "Rule of thumb: a type parameter `<T>` should appear AT LEAST TWICE in your function signature (connecting parameter to another parameter or return value). If `<T>` appears only once (e.g., `function log<T>(x: T): void`), you don't need a generic—just use `unknown` or a concrete type!"
      ),
      tq(
        68,
        "What are Covariance and Contravariance in TypeScript (simplified)?",
        "**Covariance** applies to outputs/return types: if `Dog extends Animal`, then `() => Dog` safely fits `() => Animal` (narrower subtype replaces wider supertype). **Contravariance** applies to function callback parameters under `strictFunctionTypes`: `(a: Animal) => void` safely fits `(d: Dog) => void`, NOT the reverse, because a function expecting any `Animal` handles `Dog` safely whereas a `Dog`-only function breaks on a `Cat`!"
      ),
      tq(
        69,
        "What does `NoInfer<T>` (TS 5.4+) do in Generic functions?",
        "`NoInfer<T>` prevents TypeScript from widening a generic parameter using fallback arguments! For example in `createSelect<T>(options: T[], defaultOption: NoInfer<T>)`, passing an invalid typo as `defaultOption` throws an error instead of silently adding that typo into `T`."
      ),
      tq(
        70,
        "Practice: Write a generic `groupBy` utility function typed cleanly.",
        "Task: Write `groupBy<T, K extends PropertyKey>(items: readonly T[], getKey: (item: T) => K): Record<K, T[]>` (or `Partial<Record<K, T[]>>`).",
        `// Practice Solution:
function groupBy<T, K extends string | number>(
  items: readonly T[],
  getKey: (item: T) => K
): Partial<Record<K, T[]>> {
  const result: Partial<Record<K, T[]>> = {};
  for (const item of items) {
    const key = getKey(item);
    (result[key] ??= []).push(item);
  }
  return result;
}`
      ),
    ]
  ),
  makeTsTopic(
    8,
    "built-in-utility-types",
    "Built-in Utility Types",
    "Intermediate",
    ["utility-types", "partial", "pick", "omit", "record"],
    [
      tq(
        71,
        "What do `Partial<T>` and `Required<T>` do?",
        "`Partial<T>` turns every top-level property of `T` optional (`?`)—perfect for `PATCH` update DTOs (`updateUser(id, Partial<User>)`). `Required<T>` does the opposite, stripping `?` so every field becomes mandatory."
      ),
      tq(
        72,
        "What is the difference between `Pick<T, K>` and `Omit<T, K>`?",
        "`Pick<User, 'id' | 'name'>` builds a new type containing ONLY those chosen properties from `User`. `Omit<User, 'passwordHash'>` builds a new type containing all properties EXCEPT the excluded keys. Note: `Pick` strictly validates keys exist on `T`, whereas built-in `Omit` accepts any key—prefer `Pick` for sensitive API responses so newly added secrets aren't leaked accidentally!"
      ),
      tq(
        73,
        "What is `Readonly<T>` and how is it different from `as const`?",
        "`Readonly<T>` makes top-level properties of a type `readonly`, whereas nested objects inside `T` stay mutable (shallow!). `as const` applies deeply to concrete values in source code; for deeply immutable types, build a recursive `DeepReadonly<T>` mapped type."
      ),
      tq(
        74,
        "What is `Record<Keys, Type>` and when do you use it?",
        "`Record<K, V>` constructs an object type whose property keys are `K` and values are `V`. Unlike index signatures, `K` can be a union of string literals (`Record<'idle' | 'loading' | 'error', string>`), enforcing that every status has an entry."
      ),
      tq(
        75,
        "What is the difference between `Pick`/`Omit` vs `Extract`/`Exclude`?",
        "This is one of the most common TypeScript interview questions: `Pick`/`Omit` transform **Object property keys**, whereas `Extract`/`Exclude` filter **Union members**!",
        {
          headers: ["Utility", "Operates On", "Purpose", "Example"],
          rows: [
            ["Pick<T, K>", "Object Type", "Keep specific keys from an object", "Pick<User, 'id' | 'email'>"],
            ["Omit<T, K>", "Object Type", "Remove specific keys from an object", "Omit<User, 'password'>"],
            ["Extract<T, U>", "Union Type", "Keep union members assignable to U", "Extract<'a' | 1 | true, string> // 'a'"],
            ["Exclude<T, U>", "Union Type", "Remove union members assignable to U", "Exclude<'GET' | 'POST', 'POST'> // 'GET'"],
          ],
        }
      ),
      tq(
        76,
        "What does `NonNullable<T>` do?",
        "`NonNullable<T>` removes `null` and `undefined` from any union type—for instance `NonNullable<string | null | undefined>` evaluates cleanly to `string`."
      ),
      tq(
        77,
        "How do `ReturnType<T>` and `Parameters<T>` extract types from existing functions?",
        "When calling a library function whose return/argument types aren't exported directly, extract them using `ReturnType<typeof fn>` (return type) and `Parameters<typeof fn>` (tuple of parameter types).",
        `function createToken(userId: string, ttlSeconds: number) {
  return { token: userId + "_" + ttlSeconds, expiresIn: ttlSeconds };
}

type TokenPayload = ReturnType<typeof createToken>; // { token: string; expiresIn: number }
type TokenArgs = Parameters<typeof createToken>;      // [userId: string, ttlSeconds: number]`
      ),
      tq(
        78,
        "What does `Awaited<T>` do?",
        "`Awaited<T>` recursively unwraps Promises to get the resolved value type—just like `await` at runtime! For example, `Awaited<Promise<Promise<User>>>` resolves cleanly to `User`, making `Awaited<ReturnType<typeof fetchUser>>` super handy."
      ),
      tq(
        79,
        "What do `Uppercase<S>`, `Lowercase<S>`, `Capitalize<S>`, and `Uncapitalize<S>` do?",
        "These intrinsic string manipulation utility types transform string literal types at the type level—frequently paired with template literal types for generating event keys or CSS variants."
      ),
      tq(
        80,
        "Practice: Derive DTO types from a single `User` model using Utility Types.",
        "Task: Starting from `interface User { id: string; name: string; email: string; passwordHash: string; role: 'admin' | 'member'; }`, create `CreateUserDto`, `UpdateUserDto`, and `PublicUser` without repeating fields.",
        `// Practice Solution:
interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: "admin" | "member";
}

type CreateUserDto = Omit<User, "id">;
type UpdateUserDto = Partial<Omit<User, "id" | "passwordHash">>;
type PublicUser = Pick<User, "id" | "name" | "email" | "role">;`
      ),
    ]
  ),
  makeTsTopic(
    9,
    "advanced-type-manipulation",
    "Advanced Type Manipulation",
    "Advanced",
    ["mapped-types", "conditional-types", "infer", "template-literals"],
    [
      tq(
        81,
        "How do Indexed Access Types (`T['prop']` and `typeof arr[number]`) work?",
        "Just like looking up a value on a JS object with brackets, you can look up a sub-type inside a type (`User['address']['city']`) or get the union of all element types in an array (`typeof statuses[number]`)."
      ),
      tq(
        82,
        "How do Mapped Types (`[K in keyof T]`) transform object shapes?",
        "A Mapped Type loops over every key `K` in a union (`keyof T`) and builds a new object type—this is literally how TypeScript implements `Partial`, `Readonly`, and `Pick` internally! Use `-?` or `-readonly` prefixes to strip optionality or readonly modifiers.",
        `type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};

type Concrete<T> = {
  -readonly [K in keyof T]-?: T[K]; // removes both readonly and optional ?
};`
      ),
      tq(
        83,
        "How does Key Remapping (`as`) work inside Mapped Types?",
        "Using `as` inside `[K in keyof T as NewKey]`, you can rename keys (for example generating getters `getName`, `getAge`) or filter keys out by mapping unwanted keys to `never`!",
        `type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K];
};

type UserGetters = Getters<{ name: string; age: number }>;
// { getName: () => string; getAge: () => number }`
      ),
      tq(
        84,
        "How do Conditional Types (`T extends U ? X : Y`) work?",
        "Conditional types work like ternary operators at the type level: if `T` is assignable to `U`, evaluate to `X`; otherwise evaluate to `Y`. They shine inside generic helpers where output types adapt dynamically to inputs."
      ),
      tq(
        85,
        "What are Distributive Conditional Types and how do you stop distribution (`[T] extends [U]`)?",
        "When a bare type parameter `T` is checked in `T extends U ? X : Y` and `T` is a Union (`string | number`), TypeScript automatically distributes the check across EVERY union member individually and combines results! Wrapping both sides in tuples (`[T] extends [U]`) disables distribution so the union is tested as a whole.",
        `type ToArray<T> = T extends unknown ? T[] : never;
type A = ToArray<string | number>; // string[] | number[] (distributed)

type ToArrayNonDist<T> = [T] extends [unknown] ? T[] : never;
type B = ToArrayNonDist<string | number>; // (string | number)[]`
      ),
      tq(
        86,
        "How does the `infer` keyword work inside Conditional Types?",
        "`infer R` declares a temporary type variable captured from inside a pattern match on `T`—for example grabbing the return type of a function or element type of an array without needing a separate generic parameter.",
        `type MyReturnType<T> = T extends (...args: never[]) => infer R ? R : never;
type ElementType<T> = T extends readonly (infer U)[] ? U : T;

type Item = ElementType<string[]>; // string`
      ),
      tq(
        87,
        "How do Template Literal Types combine unions dynamically?",
        "Wrapping unions inside backtick type templates computes their Cartesian product—for instance generating every `" + 'top' + "`/`" + 'bottom' + "` × `" + 'left' + "`/`" + 'right' + "` variant or typed event names (`onClick`, `onChange`).",
        `type Axis = "top" | "bottom";
type Align = "left" | "right";
type Position = \`\${Axis}-\${Align}\`;
// "top-left" | "top-right" | "bottom-left" | "bottom-right"`
      ),
      tq(
        88,
        "How do Recursive Types model nested JSON or tree structures?",
        "Type aliases can reference themselves safely to model arbitrarily nested JSON objects, comments trees, or recursive deep utilities like `DeepReadonly<T>` and `DeepPartial<T>`.",
        `type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };`
      ),
      tq(
        89,
        "What is Variance Annotations (`in` / `out`) on Generics (TS 4.7+)?",
        "Optional `out T` (covariant, output-only) or `in T` (contravariant, input-only) annotations on generic interfaces document intent clearly and help the compiler skip expensive structural comparisons on huge types (`interface Producer<out T> { make(): T }`)."
      ),
      tq(
        90,
        "Practice: Implement `DeepPartial<T>` and `DeepReadonly<T>` using Mapped & Conditional types.",
        "Task: Write a recursive `DeepPartial<T>` helper that leaves functions intact while making nested object fields optional.",
        `// Practice Solution:
type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;`
      ),
    ]
  ),
];
