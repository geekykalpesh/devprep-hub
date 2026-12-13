import { makeTsTopic, tq } from "./helper.js";

export const tsPart4AsyncReactCompiler = [
  makeTsTopic(
    10,
    "async-typescript-apis-patterns",
    "Async TypeScript, APIs & Type-Safe Patterns",
    "Intermediate",
    ["async", "fetch", "zod", "result-pattern", "branded-types"],
    [
      tq(
        91,
        "How do you type `async` functions, `Promise<T>`, and `Promise.all`?",
        "Every `async` function automatically returns `Promise<T>`. `Promise.all([p1, p2])` preserves tuple types (`Promise<[User, Order[]]>`), while `Promise.allSettled` returns `{ status: 'fulfilled'; value: T } | { status: 'rejected'; reason: unknown }` discriminated unions!",
        `async function loadDashboard(userId: string): Promise<[User, Order[]]> {
  return Promise.all([fetchUser(userId), fetchOrders(userId)]);
}`
      ),
      tq(
        92,
        "Why doesn't TypeScript validate API JSON responses at runtime—and how does Zod solve it?",
        "Remember: TypeScript types vanish after compilation (`fetchJson<User>()` merely trusts the server without checking!). Pair TypeScript with a runtime schema validator like **Zod** so one schema provides BOTH runtime validation AND inferred static TS types via `z.infer<typeof UserSchema>`.",
        `import { z } from "zod";

const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
});

type User = z.infer<typeof UserSchema>;

async function fetchValidUser(url: string): Promise<User> {
  const res = await fetch(url);
  const raw: unknown = await res.json();
  return UserSchema.parse(raw); // Validates at runtime AND returns typed User!
}`
      ),
      tq(
        93,
        "What is the Result Pattern (`Ok | Err`) vs throwing exceptions?",
        "Throwing errors in TypeScript is invisible in a function's return signature (`(): User` hides what errors might throw). Returning a Discriminated Union `Result<T, E>` forces callers to handle failure cases cleanly at compile time.",
        `type Result<T, E = string> =
  | { ok: true; value: T }
  | { ok: false; error: E };

function divide(a: number, b: number): Result<number> {
  if (b === 0) return { ok: false, error: "Division by zero" };
  return { ok: true, value: a / b };
}`
      ),
      tq(
        94,
        "What are Branded (Nominal) Types and when do they prevent real bugs?",
        "Because TypeScript is structurally typed, `userId: string` and `orderId: string` are interchangeable—so passing `orderId` into `getUser(userId)` compiles silently! Add a phantom `__brand` tag so two string IDs become incompatible at compile time with zero runtime overhead.",
        `type Brand<T, Name extends string> = T & { readonly __brand: Name };
type UserId = Brand<string, "UserId">;
type OrderId = Brand<string, "OrderId">;

function findUser(id: UserId) {
  return id;
}

const uid = "usr_1" as UserId;
const oid = "ord_9" as OrderId;
findUser(uid); // OK
// findUser(oid); // Compile Error: OrderId is not assignable to UserId!`
      ),
      tq(
        95,
        "How do you type `fetch()` errors and timeouts cleanly with `AbortController`?",
        "Check `if (!res.ok)` explicitly (remember `fetch` only rejects on network failure, NOT HTTP 404/500!) and narrow caught errors with `err instanceof DOMException && err.name === 'AbortError'`."
      ),
      tq(
        96,
        "How do you type an Event Map / Pub-Sub `EventEmitter` safely?",
        "Map each event name to its exact payload type and use a generic method `<K extends keyof Events>(event: K, payload: Events[K])` so typos or mismatched payloads fail immediately."
      ),
      tq(
        97,
        "How do you type Environment Variables safely in TypeScript?",
        "Instead of scattering `process.env.JWT_SECRET!` everywhere, parse and validate `process.env` once at startup (e.g., with Zod) into a strongly typed immutable `env` module."
      ),
      tq(
        98,
        "What is `AbortSignal` / `Disposable` (`using`) resource cleanup in TS 5.2+?",
        "TypeScript 5.2 added the ECMAScript `using` declaration (`Symbol.dispose` / `Symbol.asyncDispose`), guaranteeing deterministic cleanup of database clients, file handles, or locks when leaving scope—just like `try/finally` automatically."
      ),
      tq(
        99,
        "What is the difference between `Promise.race` and `Promise.any` return types?",
        "`Promise.race([p1, p2])` returns `Promise<A | B>` (the union of all input promise types, resolving or rejecting on the first settled promise). `Promise.any([p1, p2])` ignores rejections until ALL fail (throwing `AggregateError`), returning the first fulfilled union type `Promise<A | B>`."
      ),
      tq(
        100,
        "Practice: Write a reusable generic `apiGet<T>(url)` returning a typed `Result<T>`.",
        "Task: Wrap `fetch` in `apiGet<T>` returning `{ ok: true; data: T } | { ok: false; status: number; message: string }` without any `any` casts in the return path.",
        `// Practice Solution:
type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; message: string };

async function apiGet<T>(url: string, parse: (raw: unknown) => T): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      return { ok: false, status: res.status, message: res.statusText };
    }
    const json: unknown = await res.json();
    return { ok: true, data: parse(json) };
  } catch (err: unknown) {
    return {
      ok: false,
      status: 0,
      message: err instanceof Error ? err.message : "Network error",
    };
  }
}`
      ),
    ]
  ),
  makeTsTopic(
    11,
    "typescript-react-nodejs",
    "TypeScript with React & Node.js",
    "Intermediate",
    ["react", "nodejs", "express", "hooks", "props"],
    [
      tq(
        101,
        "How do you type React Component Props and `children` properly?",
        "Define an explicit `interface ButtonProps` extending `React.ComponentPropsWithoutRef<'button'>` when wrapping native HTML elements, and use `React.ReactNode` for `children` (never `React.FC` if you want cleaner generic components and explicit `children`).",
        `interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  children: React.ReactNode;
}

export function Card({ title, children, ...rest }: CardProps) {
  return (
    <div {...rest}>
      <h3>{title}</h3>
      {children}
    </div>
  );
}`
      ),
      tq(
        102,
        "How do you type `useState` and `useRef` cleanly in React?",
        "Let `useState(0)` infer primitives automatically; provide explicit generics when initial state is empty (`useState<User | null>(null)` or `useState<string[]>([])`). For DOM `useRef`, initialize with `null` (`useRef<HTMLInputElement>(null)` -> immutable `RefObject`, safely accessed via `inputRef.current?.focus()`), whereas mutable non-DOM refs (`useRef<number | null>(null)`) omit `null` or type as `number | null` directly."
      ),
      tq(
        103,
        "How do you type `useReducer` with Discriminated Union Actions?",
        "Pair a `State` type with a Discriminated Union `Action` type so every `dispatch({ type: ... })` call checks its payload automatically.",
        `type CounterState = { count: number };
type CounterAction =
  | { type: "increment" }
  | { type: "set"; value: number };

function reducer(state: CounterState, action: CounterAction): CounterState {
  switch (action.type) {
    case "increment": return { count: state.count + 1 };
    case "set": return { count: action.value };
  }
}`
      ),
      tq(
        104,
        "How do you type React Event Handlers (`ChangeEvent`, `FormEvent`, `MouseEvent`)?",
        "Inline callbacks infer event types automatically (`onChange={(e) => setVal(e.target.value)}`). When extracting handlers into standalone functions, annotate using `React.ChangeEvent<HTMLInputElement>`, `React.FormEvent<HTMLFormElement>`, or `React.MouseEvent<HTMLButtonElement>`."
      ),
      tq(
        105,
        "How do you write a Generic React Component?",
        "Add `<T,>` (notice the trailing comma in `.tsx` files so JSX doesn't mistake `<T>` for an HTML tag!) on the function declaration.",
        `interface ListProps<T> {
  items: readonly T[];
  renderItem: (item: T) => React.ReactNode;
}

export function List<T,>({ items, renderItem }: ListProps<T>) {
  return <ul>{items.map((item, i) => <li key={i}>{renderItem(item)}</li>)}</ul>;
}`
      ),
      tq(
        106,
        "How do you type React Context cleanly without `| null` boilerplate in every consumer?",
        "Create the context with `createContext<AuthContextValue | null>(null)` and export a custom `useAuth()` hook that throws an explicit error if `ctx === null`—narrowing the return value to non-null `AuthContextValue` for every caller!"
      ),
      tq(
        107,
        "How do you type Express Route Handlers (`Request`, `Response`, `NextFunction`)?",
        "Use `Request<Params, ResBody, ReqBody, Query>` from `'express'` so `req.params`, `req.body`, and `req.query` are strongly typed (always validate `req.body` at runtime too!).",
        `import type { Request, Response } from "express";

interface UpdateParams { id: string }
interface UpdateBody { name: string }

app.patch("/users/:id", (req: Request<UpdateParams, unknown, UpdateBody>, res: Response) => {
  res.json({ id: req.params.id, name: req.body.name });
});`
      ),
      tq(
        108,
        "How do you type a custom React Hook returning a tuple cleanly?",
        "Return `as const` at the end of the hook (`return [value, toggle] as const`) so TypeScript infers a fixed tuple `[boolean, () => void]` instead of `(boolean | (() => void))[]`!"
      ),
      tq(
        109,
        "What is `JSX.Element` vs `React.ReactNode` vs `React.ReactElement`?",
        "`React.ReactNode` is the broadest valid renderable type (elements, strings, numbers, arrays, fragments, booleans, `null`, `undefined`—always use `React.ReactNode` for `children` props!). `React.ReactElement` (`JSX.Element`) strictly represents a JSX component instance object (excludes primitives like strings or `null`)."
      ),
      tq(
        110,
        "Practice: Create a typed `useAuth()` Context hook returning guaranteed non-null user actions.",
        "Task: Write `AuthContext` and `useAuth()` throwing cleanly when used outside `<AuthProvider>`.",
        `// Practice Solution:
import { createContext, useContext } from "react";

interface AuthContextValue {
  userId: string | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}`
      ),
    ]
  ),
  makeTsTopic(
    12,
    "compiler-internals-interview-challenges",
    "Compiler Internals, Modules & Interview Challenges",
    "Advanced",
    ["modules", "compiler", "verbatimModuleSyntax", "interview-challenges"],
    [
      tq(
        111,
        "What does `verbatimModuleSyntax` and `import type` do?",
        "With `verbatimModuleSyntax: true`, TypeScript enforces that type-only imports MUST use `import type { User }` (or inline `{ type User }`). This ensures bundlers and Node strip type imports cleanly without leaving empty side-effect `import` statements or crashing on ESM/CJS boundaries.",
        `import type { User, Order } from "./types";
import { createOrder, type OrderInput } from "./orders";`
      ),
      tq(
        112,
        "What is the difference between `moduleResolution: 'bundler'` vs `'nodenext'`?",
        "Use `\"bundler\"` when Vite, Webpack, Next.js, or esbuild bundles your frontend/app (allows extensionless imports and `package.json` `exports`). Use `\"nodenext\"` for pure Node.js backend libraries targeting native Node ESM (enforces `.js` extensions on relative imports and checks `package.json` `" + 'type": "module"' + "` rules strictly)."
      ),
      tq(
        113,
        "How do Monorepos use TypeScript Project References (`composite: true`)?",
        "In monorepos (`packages/shared`, `apps/api`, `apps/web`), setting `\"composite\": true` and `\"references\": [{ \"path\": \"../shared\" }]` lets `tsc -b` build packages incrementally using `.tsbuildinfo` caches instead of recompiling the whole monorepo from scratch."
      ),
      tq(
        114,
        "What hurts TypeScript compiler (`tsc`) performance in large repos and how do you fix it?",
        "Common culprits: deep recursive conditional types, chaining dozens of `&` intersections instead of `interface extends`, missing `skipLibCheck: true`, not excluding `dist`/`node_modules`, and giant mega-unions (`1000+` literals). Diagnose hotspots with `tsc --generateTrace`."
      ),
      tq(
        115,
        "Challenge: Why does `Object.keys(user)` return `string[]` instead of `(keyof User)[]`?",
        "Because TypeScript is structurally typed! An object passed as `user: User` might actually hold EXTRA properties at runtime (via intermediate variable aliasing), so `Object.keys(user)` can legitimately yield keys not listed in `User`! Either handle `string[]` safely or write a narrowed helper only when you control the exact object creation."
      ),
      tq(
        116,
        "Challenge: Implement `StrictOmit<T, K extends keyof T>` cleanly.",
        "Built-in `Omit<T, K>` uses `K extends keyof any`, so typos like `Omit<User, 'emial'>` compile silently without error! Fix it in one line by constraining `K extends keyof T`.",
        `type StrictOmit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;

interface User { id: string; email: string; }
type SafeUser = StrictOmit<User, "id">;
// StrictOmit<User, "typo">; // Compile Error caught immediately!`
      ),
      tq(
        117,
        "Challenge: Implement `PickByType<T, ValueType>` to extract only properties matching a type.",
        "Build a mapped type filtering keys whose value `T[K] extends ValueType`, remapping non-matching keys to `never`!",
        `type PickByType<T, ValueType> = {
  [K in keyof T as T[K] extends ValueType ? K : never]: T[K];
};

interface Metrics {
  service: string;
  uptime: number;
  requests: number;
  healthy: boolean;
}

type NumericMetrics = PickByType<Metrics, number>; // { uptime: number; requests: number }`
      ),
      tq(
        118,
        "Challenge: Explain the difference between `{ a?: number }` and `{ a: number | undefined }`.",
        "`{ a?: number }` allows completely omitting key `a` (`{}` is valid). `{ a: number | undefined }` demands key `a` be explicitly written in the object (`{}` fails!). Note that with `exactOptionalPropertyTypes: true`, `{ a: undefined }` is ALSO blocked on `{ a?: number }` unless `| undefined` is explicitly added."
      ),
      tq(
        119,
        "Challenge: Why are Interface Methods bivariant while Function Properties are contravariant?",
        "In TypeScript, writing `handle(arg: Dog): void` (method shorthand) permits bivariant parameter checking (historically needed so `Array<Dog>` fits `Array<Animal>` for `.push`). Writing `handle: (arg: Dog) => void` (property syntax) enforces strict contravariance under `strictFunctionTypes`—always prefer property syntax on callback interfaces for maximum safety!"
      ),
      tq(
        120,
        "Challenge: Review & fix an unsafe TypeScript API handler snippet.",
        "Original buggy pattern: `app.post('/pay', (req: any, res) => { const amt: number = req.body.amount as number; ... })`. Fix: avoid `any` and `as` casts by validating `unknown` input at runtime (or with Zod), checking `res` status, and returning narrowed typed JSON.",
        `// Fixed safe handler pattern:
function parseAmount(body: unknown): number {
  if (typeof body === "object" && body !== null && "amount" in body && typeof body.amount === "number" && body.amount > 0) {
    return body.amount;
  }
  throw new Error("Invalid positive numeric amount");
}

app.post("/pay", (req: Request, res: Response) => {
  try {
    const amount = parseAmount(req.body);
    res.json({ ok: true, charged: amount });
  } catch (err: unknown) {
    res.status(400).json({ ok: false, error: err instanceof Error ? err.message : "Bad request" });
  }
});`
      ),
    ]
  ),
];
