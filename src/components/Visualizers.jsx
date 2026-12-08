import { ArrowRight, Play, RotateCcw, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";

function EventLoopVisualizer() {
  const STEPS = [
    {
      label: "1. Sync `console.log('Start')` runs on Call Stack",
      stack: ["console.log('Start')"],
      micro: [],
      macro: [],
      logs: ["Start"],
    },
    {
      label: "2. `setTimeout(..., 0)` goes to Macrotask Queue; `Promise.then` goes to Microtask Queue",
      stack: ["console.log('End')"],
      micro: ["Promise.then -> 'Microtask'"],
      macro: ["setTimeout -> 'Macrotask'"],
      logs: ["Start", "End"],
    },
    {
      label: "3. Call Stack empty -> Event Loop drains ALL Microtasks first!",
      stack: ["Promise.then callback"],
      micro: [],
      macro: ["setTimeout -> 'Macrotask'"],
      logs: ["Start", "End", "Microtask"],
    },
    {
      label: "4. Microtasks empty -> Event Loop picks ONE Macrotask",
      stack: ["setTimeout callback"],
      micro: [],
      macro: [],
      logs: ["Start", "End", "Microtask", "Macrotask"],
    },
  ];

  const [step, setStep] = useState(0);
  const current = STEPS[step];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-black dark:text-white">{current.label}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setStep((s) => (s + 1) % STEPS.length)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black dark:bg-white text-white dark:text-black hover:opacity-85 text-xs font-medium cursor-pointer transition-opacity"
          >
            <Play className="w-3.5 h-3.5" />
            {step === STEPS.length - 1 ? "Restart" : "Next Step"}
          </button>
          <button
            type="button"
            onClick={() => setStep(0)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-black/20 dark:border-white/25 text-black dark:text-white text-xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-lg border border-black/15 dark:border-white/20 bg-white dark:bg-black">
          <div className="font-semibold text-black/65 dark:text-white/70 uppercase mb-2">Call Stack</div>
          {current.stack.map((item) => (
            <div key={item} className="px-2.5 py-1.5 rounded border border-black/20 dark:border-white/25 bg-black/5 dark:bg-white/10 text-black dark:text-white font-mono">
              {item}
            </div>
          ))}
        </div>
        <div className="p-3 rounded-lg border border-black/15 dark:border-white/20 bg-white dark:bg-black">
          <div className="font-semibold text-black/65 dark:text-white/70 uppercase mb-2">Microtasks (VIP)</div>
          {current.micro.length === 0 ? (
            <span className="text-black/45 dark:text-white/45">Empty</span>
          ) : (
            current.micro.map((item) => (
              <div key={item} className="px-2.5 py-1.5 rounded border border-black/20 dark:border-white/25 bg-black/5 dark:bg-white/10 text-black dark:text-white font-mono">
                {item}
              </div>
            ))
          )}
        </div>
        <div className="p-3 rounded-lg border border-black/15 dark:border-white/20 bg-white dark:bg-black">
          <div className="font-semibold text-black/65 dark:text-white/70 uppercase mb-2">Macrotasks</div>
          {current.macro.length === 0 ? (
            <span className="text-black/45 dark:text-white/45">Empty</span>
          ) : (
            current.macro.map((item) => (
              <div key={item} className="px-2.5 py-1.5 rounded border border-black/20 dark:border-white/25 bg-black/5 dark:bg-white/10 text-black dark:text-white font-mono">
                {item}
              </div>
            ))
          )}
        </div>
        <div className="p-3 rounded-lg border border-black/20 dark:border-white/25 bg-black text-white">
          <div className="font-semibold text-white/65 uppercase mb-2">Console Output</div>
          <div className="space-y-1 font-mono">
            {current.logs.map((l, i) => (
              <div key={i} className="text-white">&gt; {l}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ClosuresVisualizer() {
  const [count, setCount] = useState(10);
  const [calls, setCalls] = useState(0);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="space-y-2">
        <div className="text-xs uppercase tracking-wider text-black/65 dark:text-white/70 font-semibold">
          Preserved Lexical Backpack (Heap)
        </div>
        <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/10 border border-black/20 dark:border-white/25">
          <span className="font-mono text-sm">let count =</span>
          <span className="text-2xl font-bold text-black dark:text-white font-mono">{count}</span>
        </div>
        <p className="text-xs text-black/65 dark:text-white/70">
          `createCounter(10)` already returned, yet `increment()` still updates `count` ({calls} calls).
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setCount((c) => c + 1);
            setCalls((n) => n + 1);
          }}
          className="px-4 py-2 rounded-lg bg-black dark:bg-white text-white dark:text-black hover:opacity-85 text-xs font-semibold cursor-pointer transition-opacity"
        >
          Call counter.increment()
        </button>
        <button
          type="button"
          onClick={() => {
            setCount(10);
            setCalls(0);
          }}
          className="px-3 py-2 rounded-lg border border-black/20 dark:border-white/25 text-black dark:text-white text-xs cursor-pointer"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

function VdomVisualizer() {
  const [items, setItems] = useState([
    { id: "a1", text: "Learn Virtual DOM" },
    { id: "b2", text: "Master Keys" },
  ]);

  const prependItem = () => {
    const id = Math.random().toString(36).slice(2, 5);
    setItems((prev) => [{ id, text: `New Task #${id}` }, ...prev]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-black/65 dark:text-white/70">
          Click Prepend: React matches existing rows by <code className="font-semibold text-black dark:text-white">key</code> and inserts only 1 new DOM node.
        </span>
        <button
          type="button"
          onClick={prependItem}
          className="px-3 py-1.5 rounded-lg bg-black dark:bg-white text-white dark:text-black hover:opacity-85 text-xs font-medium cursor-pointer"
        >
          Prepend Item
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="animate-fade-in-up px-3 py-1.5 rounded-lg text-xs border border-black/20 dark:border-white/25 bg-white dark:bg-black flex items-center gap-2"
          >
            <span className="font-mono font-semibold text-black dark:text-white">key="{item.id}"</span>
            <span>{item.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MiddlewareVisualizer() {
  const [hasToken, setHasToken] = useState(true);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-black/65 dark:text-white/70">
          Toggle Authorization header to see middleware short-circuit vs <code className="font-semibold text-black dark:text-white">next()</code>:
        </span>
        <button
          type="button"
          onClick={() => setHasToken((v) => !v)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors border ${
            hasToken
              ? "bg-black text-white dark:bg-white dark:text-black border-transparent"
              : "bg-white text-black dark:bg-black dark:text-white border-black/25 dark:border-white/30"
          }`}
        >
          {hasToken ? "Token: Present" : "Token: Missing"}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="px-3 py-2 rounded-lg border border-black/15 dark:border-white/20 bg-black/5 dark:bg-white/10 font-medium">1. Logger</span>
        <ArrowRight className="w-4 h-4 text-black/50 dark:text-white/50" />
        <span
          className={`px-3 py-2 rounded-lg font-medium border flex items-center gap-1.5 ${
            hasToken
              ? "bg-black/5 dark:bg-white/10 border-black/25 dark:border-white/30 text-black dark:text-white"
              : "bg-white dark:bg-black border-black/20 dark:border-white/25 text-black/60 dark:text-white/60"
          }`}
        >
          {hasToken ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
          2. Auth Guard {hasToken ? "(next())" : "(401 Stopped!)"}
        </span>
        <ArrowRight className="w-4 h-4 text-black/50 dark:text-white/50" />
        <span
          className={`px-3 py-2 rounded-lg font-medium border ${
            hasToken
              ? "bg-black text-white dark:bg-white dark:text-black border-transparent"
              : "bg-white dark:bg-black border-black/15 dark:border-white/20 text-black/40 dark:text-white/40 line-through opacity-50"
          }`}
        >
          3. Route Handler (200 OK)
        </span>
      </div>
    </div>
  );
}

function JwtVisualizer() {
  const [stage, setStage] = useState(0);
  const stages = [
    "Access Token valid (15m) -> API returns 200 OK",
    "Access Token expired -> API returns 401 Unauthorized",
    "Client calls POST /auth/refresh with HttpOnly Refresh Cookie",
    "Server rotates Refresh Token & issues brand-new Access Token -> 200 OK",
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-black dark:text-white">{stages[stage]}</span>
        <button
          type="button"
          onClick={() => setStage((s) => (s + 1) % stages.length)}
          className="px-3 py-1.5 rounded-lg bg-black dark:bg-white text-white dark:text-black hover:opacity-85 text-xs font-medium cursor-pointer"
        >
          Simulate Next Step
        </button>
      </div>
      <div className="grid grid-cols-4 gap-2 text-[11px] text-center">
        {["Valid Token", "401 Expired", "POST /refresh", "Rotated Pair"].map((label, idx) => (
          <div
            key={label}
            className={`py-2 px-2 rounded-lg border transition-all ${
              idx === stage
                ? "bg-black text-white dark:bg-white dark:text-black border-transparent font-semibold"
                : "bg-white dark:bg-black border-black/15 dark:border-white/20 text-black/60 dark:text-white/60"
            }`}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

export function TopicVisualizer({ type }) {
  if (!type) return null;

  const map = {
    "event-loop": { title: "Interactive Event Loop Simulator", Comp: EventLoopVisualizer },
    closures: { title: "Live Closure Backpack Demo", Comp: ClosuresVisualizer },
    vdom: { title: "Live Virtual DOM Key Reconciliation", Comp: VdomVisualizer },
    middleware: { title: "Interactive Express Middleware Pipeline", Comp: MiddlewareVisualizer },
    jwt: { title: "Interactive JWT + Refresh Rotation Flow", Comp: JwtVisualizer },
  };

  const entry = map[type];
  if (!entry) return null;
  const { title, Comp } = entry;

  return (
    <div className="rounded-2xl p-5 border border-black/20 dark:border-white/25 bg-white dark:bg-black text-black dark:text-white">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black dark:text-white mb-3">
        <Sparkles className="w-4 h-4" />
        <span>{title}</span>
      </div>
      <Comp />
    </div>
  );
}
