import { makeTsTopic, tq } from "./helper.js";

export const tsPart2FunctionsNarrowingOop = [
  makeTsTopic(
    4,
    "functions-overloads-errors",
    "Functions, Overloads & Error Handling",
    "Beginner",
    ["functions", "overloads", "void", "never", "error-handling"],
    [
      tq(
        31,
        "How do you type Function Parameters, Optional/Default Parameters, and Return Types?",
        "Annotate parameter types explicitly; use `?` for optional parameters (`title?: string`, must come after required parameters) or give defaults (`limit = 10`, TS infers `number`). Annotating return types catches accidental `return` mistakes inside function bodies.",
        `function fetchItems(category: string, limit = 10, cursor?: string): string {
  return \`\${category}:\${limit}:\${cursor ?? "start"}\`;
}`
      ),
      tq(
        32,
        "Why does a callback returning a value still fit `() => void`?",
        "In TypeScript, `void` on a **callback type** (`type Handler = () => void`) means 'the caller ignores whatever you return', NOT 'you are forbidden from returning anything'. That's why `[1, 2].forEach((n) => arr.push(n))` (where `.push()` returns a `number`) compiles cleanly!"
      ),
      tq(
        33,
        "How do you type Function Type Aliases and Callbacks?",
        "Define reusable function signatures using `type Formatter = (value: number) => string` or inline callback parameters.",
        `type EventCallback = (eventName: string, timestamp: number) => void;

function subscribe(cb: EventCallback) {
  cb("init", Date.now());
}`
      ),
      tq(
        34,
        "What are Function Overloads in TypeScript and when should you use them?",
        "Function Overloads list multiple call signatures above a single compatible implementation signature so callers get distinct return types based on arguments. Prefer simpler union parameters when the return type stays identical; use overloads when input type determines output type.",
        `function formatInput(val: string): string;
function formatInput(val: number): string;
function formatInput(val: string | number): string {
  return typeof val === "number" ? val.toFixed(2) : val.trim();
}`
      ),
      tq(
        35,
        "How do Rest Parameters (`...args`) work with TypeScript types?",
        "Type rest parameters as arrays or tuples (`...nums: number[]` or `...pair: [string, number]`) so TypeScript checks every passed argument cleanly.",
        `function sumAll(...nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0);
}`
      ),
      tq(
        36,
        "How do you type the `this` parameter in standalone or callback functions?",
        "In strict mode, if a function relies on dynamic `this` (for example DOM event listeners), add a fake first parameter `this: HTMLButtonElement`—TypeScript erases it in emitted JS while checking call-site `this` safety!",
        `function handleClick(this: HTMLButtonElement, event: MouseEvent) {
  this.disabled = true;
}`
      ),
      tq(
        37,
        "When should a function return `never`?",
        "Use `: never` when a function NEVER returns normally—either because it always throws an Error or runs an infinite event loop. `never` also enables unreachable-code and exhaustive switch assertions."
      ),
      tq(
        38,
        "How should you handle `try / catch` errors safely in strict TypeScript (`catch (err: unknown)`)?",
        "Since JavaScript can `throw` anything (not just `Error` objects!), modern TS sets `useUnknownInCatchVariables` so `err` defaults to `unknown`. Always check `if (err instanceof Error)` before reading `err.message`.",
        `function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === "string") return err;
  return "Unknown error occurred";
}`
      ),
      tq(
        39,
        "What is the difference between a function overload and a generic function?",
        "Overloads work best when there are 2–4 distinct input->output combinations with different behavior. Generics (`<T>(x: T) => T`) work better when the relationship between input and output scales across infinite types without duplicating signatures."
      ),
      tq(
        40,
        "Practice: Write an overloaded `wrapInArray` or `parseDate` function and safe error handler.",
        "Task: Write `toDate(input: string): Date` and `toDate(input: number): Date` with safe runtime error validation returning `{ ok: true; date: Date } | { ok: false; error: string }`.",
        `// Practice Solution:
function toDate(input: string): Date;
function toDate(input: number): Date;
function toDate(input: string | number): Date {
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid date input");
  }
  return date;
}`
      ),
    ]
  ),
  makeTsTopic(
    5,
    "type-narrowing-type-guards",
    "Type Narrowing & Type Guards",
    "Intermediate",
    ["narrowing", "type-guards", "discriminated-unions", "never"],
    [
      tq(
        41,
        "What is Type Narrowing (Control Flow Analysis)?",
        "Type Narrowing is TypeScript's compiler following your `if`, `else`, `switch`, and early `return` branches to refine a wide union type (`string | number | null`) down into a specific type inside each branch."
      ),
      tq(
        42,
        "What are the built-in narrowing operators (`typeof`, `instanceof`, `in`)?",
        "`typeof x === 'string'` narrows primitives (remember `typeof null === 'object'` in JS!). `err instanceof Error` narrows class instances. `'role' in user` checks whether a property exists to distinguish two object shapes cleanly.",
        `type Admin = { name: string; permissions: string[] };
type Guest = { name: string };

function printInfo(user: Admin | Guest) {
  if ("permissions" in user) {
    console.log("Admin perms:", user.permissions.join(", "));
  } else {
    console.log("Guest:", user.name);
  }
}`
      ),
      tq(
        43,
        "What is the #1 Pitfall of Truthiness Narrowing (`if (value)`)?",
        "`if (value)` filters out `null` and `undefined`, BUT it ALSO filters out falsy valid values like `0`, `\"\"`, and `false`! When `0` or empty strings are valid inputs, check `value != null` (or `value !== undefined`) instead."
      ),
      tq(
        44,
        "What is a Discriminated Union (Tagged Union) and why is it essential in TypeScript?",
        "A Discriminated Union gives every member of a union a common literal tag property (e.g., `status: 'loading' | 'success' | 'error'`). Switching on `state.status` automatically unlocks each branch's exact fields with zero unsafe `as` casts!",
        `type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };

function renderState(state: AsyncState<string[]>) {
  switch (state.status) {
    case "idle": return "Ready";
    case "loading": return "Fetching...";
    case "success": return "Loaded " + state.data.length + " items";
    case "error": return "Failed: " + state.message;
  }
}`
      ),
      tq(
        45,
        "How does Exhaustiveness Checking with `never` prevent future switch bugs?",
        "Add a `default:` branch calling `assertNever(state)` expecting `never`. If a teammate later adds a new union variant (like `status: 'retrying'`) and forgets to handle it in `switch`, TypeScript immediately throws a compile-time error!",
        `function assertNever(value: never): never {
  throw new Error("Unhandled case: " + JSON.stringify(value));
}`
      ),
      tq(
        46,
        "What is a Custom Type Predicate (`arg is Type`)?",
        "When narrowing logic is complex or reused across files (such as `.filter()`!), write a helper returning `val is User`. Once the function returns `true`, TypeScript treats `val` as `User` in the caller—including narrowing `.filter(isDefined)` array types!",
        `function isDefined<T>(val: T | null | undefined): val is T {
  return val !== null && val !== undefined;
}

const cleanIds: number[] = [1, null, 2, undefined].filter(isDefined);`
      ),
      tq(
        47,
        "What is an Assertion Function (`asserts val is Type`)?",
        "Instead of returning a boolean, an Assertion Function throws an Error if validation fails and narrows the remaining code AFTER the call automatically using `asserts val is string`.",
        `function assertString(val: unknown, name: string): asserts val is string {
  if (typeof val !== "string") {
    throw new TypeError(name + " must be a string");
  }
}

function greet(raw: unknown) {
  assertString(raw, "name");
  return "Hello " + raw.toUpperCase(); // raw is now narrowed to string!
}`
      ),
      tq(
        48,
        "Why doesn't `array.filter((x) => x !== null)` always narrow in older TS, and what changed in TS 5.5+?",
        "Prior to TypeScript 5.5, `.filter((x) => x !== null)` kept `(string | null)[]` unless you passed a custom type predicate `isDefined`. TypeScript 5.5 introduced **Inferred Type Predicates**, so simple inline checks like `x !== null` now infer `x is NonNullable<T>` automatically!"
      ),
      tq(
        49,
        "How does Equality Narrowing (`===` / `!==` / `!= null`) work?",
        "If `a: string | number` and `b: string | boolean`, checking `if (a === b)` narrows BOTH `a` and `b` to `string` because `string` is the only type they share. Likewise `x != null` removes BOTH `null` and `undefined` cleanly."
      ),
      tq(
        50,
        "Practice: Model Payment methods with a Discriminated Union and exhaustive handler.",
        "Task: Create a `PaymentMethod` union (`card` with `last4`, `upi` with `vpa`, `cod` with `fee`), and write `describePayment(pm)` with an exhaustive `never` check.",
        `// Practice Solution:
type PaymentMethod =
  | { type: "card"; last4: string }
  | { type: "upi"; vpa: string }
  | { type: "cod"; fee: number };

function describePayment(pm: PaymentMethod): string {
  switch (pm.type) {
    case "card": return "Card ending " + pm.last4;
    case "upi": return "UPI " + pm.vpa;
    case "cod": return "Cash on Delivery (fee " + pm.fee + ")";
    default: {
      const _exhaustive: never = pm;
      return _exhaustive;
    }
  }
}`
      ),
    ]
  ),
  makeTsTopic(
    6,
    "classes-oop-access-modifiers",
    "Classes, OOP & Access Modifiers",
    "Intermediate",
    ["classes", "oop", "access-modifiers", "abstract", "implements"],
    [
      tq(
        51,
        "How do TypeScript `private` vs JavaScript `#private` fields differ?",
        "TypeScript `private` is enforced ONLY at compile time and becomes a normal accessible property in emitted JS. JavaScript `#private` fields enforce true hard encapsulation at runtime too.",
        {
          headers: ["Feature", "TS private", "JS #private"],
          rows: [
            ["Checked At", "Compile time only (erased in JS)", "Compile time AND JavaScript runtime"],
            ["Accessible via obj['prop']?", "Possible at runtime / with bracket escape", "Throws SyntaxError outside class"],
            ["Parameter Shorthand?", "Yes (constructor(private id: string))", "No"],
          ],
        }
      ),
      tq(
        52,
        "What are `public`, `protected`, `private`, and `readonly` access modifiers?",
        "`public` (default) is accessible everywhere. `protected` is accessible inside the class AND its subclasses (`extends`). `private` is accessible only inside that exact class. `readonly` prevents reassignment after constructor initialization."
      ),
      tq(
        53,
        "How do Constructor Parameter Properties cut class boilerplate?",
        "Prefixing a constructor parameter with `public`, `private`, `protected`, or `readonly` declares AND initializes the class property automatically in one line—super common in NestJS / service classes.",
        `class UserService {
  constructor(
    private readonly dbUrl: string,
    public readonly env: string
  ) {}

  getInfo() {
    return this.env + " connected";
  }
}`
      ),
      tq(
        54,
        "What is the difference between `implements` and `extends` on a Class?",
        "`extends` inherits actual runtime code, methods, and fields from ONE parent class. `implements` checks at compile time that a class satisfies one or more `interface` contracts without inheriting any runtime code."
      ),
      tq(
        55,
        "When should you use an `abstract` Class vs an `interface`?",
        "Use an `interface` for a pure shape contract with zero runtime JavaScript output (works great for DI and mocks). Use an `abstract class` when subclasses share common implemented helper methods alongside `abstract` methods each subclass must implement.",
        {
          headers: ["Feature", "interface", "abstract class"],
          rows: [
            ["Runtime JS Code?", "None (100% erased)", "Compiled into JS constructor/prototype"],
            ["Shared Method Implementations?", "No", "Yes"],
            ["Multiple Inheritance?", "Yes (implements A, B)", "Single parent only (extends Base)"],
          ],
        }
      ),
      tq(
        56,
        "What does `override` (and `noImplicitOverride`) do in subclasses?",
        "Adding `override methodName()` guarantees the parent class actually has that method! If someone renames or removes the method in the parent class later, TypeScript immediately catches the broken override."
      ),
      tq(
        57,
        "How do Generic Classes work (`class Stack<T>`)?",
        "Attach `<T>` after the class name so every property and method on an instance stays locked to that chosen element type.",
        `class Stack<T> {
  private items: T[] = [];
  push(item: T) { this.items.push(item); }
  pop(): T | undefined { return this.items.pop(); }
}

const numStack = new Stack<number>();
numStack.push(42);`
      ),
      tq(
        58,
        "What is `strictPropertyInitialization` and how do you fix 'Property has no initializer' errors?",
        "In strict mode, TypeScript ensures every non-optional class field is initialized directly or inside `constructor`. Fix errors properly by initializing in constructor, marking optional (`prop?: string`), or using definite assignment (`prop!: string`) ONLY when a framework injects it externally."
      ),
      tq(
        59,
        "How do Static Members and Getters/Setters work in TypeScript classes?",
        "`static` members belong to the class itself rather than instances (`Config.VERSION`). `get` and `set` intercept property reads and writes with validation while checking setter types cleanly (TS 4.3+ allows different `get`/`set` types if needed)."
      ),
      tq(
        60,
        "Practice: Implement an `abstract` `Repository<T>` class and a concrete `UserRepo`.",
        "Task: Create `abstract class Repository<T extends { id: string }>` with shared `findById` logic and an abstract `save(entity: T)` method.",
        `// Practice Solution:
abstract class Repository<T extends { id: string }> {
  protected store = new Map<string, T>();

  findById(id: string): T | undefined {
    return this.store.get(id);
  }

  abstract save(entity: T): void;
}

interface Account { id: string; email: string; }

class AccountRepo extends Repository<Account> {
  override save(entity: Account) {
    this.store.set(entity.id, entity);
  }
}`
      ),
    ]
  ),
];
