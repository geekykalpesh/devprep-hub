import { Code2, Database, Sparkles, Table2 } from "lucide-react";
import { useState } from "react";
import { SAMPLE_TABLE_SCHEMAS } from "../utils/runSql";
import { CodeBlock } from "./CodeBlock";

const JS_TEMPLATES = [
  {
    id: "event-loop",
    label: "Event Loop Order",
    code: `console.log("1. Sync start");

setTimeout(() => console.log("4. Macrotask (setTimeout)"), 0);

Promise.resolve().then(() => {
  console.log("3. Microtask (Promise.then)");
});

console.log("2. Sync end");`,
  },
  {
    id: "closure",
    label: "Closure Counter",
    code: `function createCounter(initial = 0) {
  let count = initial;
  return {
    increment: () => ++count,
    decrement: () => --count,
    value: () => count,
  };
}

const counter = createCounter(10);
console.log("After +1:", counter.increment());
console.log("After +1:", counter.increment());
console.log("After -1:", counter.decrement());`,
  },
  {
    id: "groupby",
    label: "Array GroupBy",
    code: `const devs = [
  { name: "Aarav", stack: "Frontend" },
  { name: "Priya", stack: "Backend" },
  { name: "Rohan", stack: "Frontend" },
  { name: "Sneha", stack: "Fullstack" },
];

const grouped = devs.reduce((acc, dev) => {
  acc[dev.stack] = acc[dev.stack] || [];
  acc[dev.stack].push(dev.name);
  return acc;
}, {});

console.log(grouped);`,
  },
  {
    id: "promise",
    label: "Promise.all",
    code: `const fetchUser = () => Promise.resolve({ id: 1, name: "Kalpesh" });
const fetchScore = () => Promise.resolve(95);

Promise.all([fetchUser(), fetchScore()]).then(([user, score]) => {
  console.log(user.name, "scored", score + "%");
});`,
  },
];

const SQL_TEMPLATES = [
  {
    id: "tables",
    label: "Inspect Tables",
    code: `SELECT current_database(), current_schema();

SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_schema = 'public';`,
  },
  {
    id: "join",
    label: "INNER JOIN Orders",
    code: `SELECT
  o.order_id,
  c.full_name,
  o.product,
  o.total_amount
FROM orders o
INNER JOIN customers c
  ON o.customer_id = c.customer_id
WHERE o.total_amount > 100
ORDER BY o.total_amount DESC;`,
  },
  {
    id: "window",
    label: "Window Ranking",
    code: `SELECT
  full_name,
  role,
  salary,
  RANK() OVER (ORDER BY salary DESC) AS salary_rank
FROM employees;`,
  },
  {
    id: "left-join",
    label: "Dept Summary",
    code: `SELECT
  d.dept_name,
  COUNT(e.id) AS headcount,
  COALESCE(ROUND(AVG(e.salary), 0), 0) AS avg_salary
FROM departments d
LEFT JOIN employees e
  ON d.dept_id = e.dept_id
GROUP BY d.dept_id, d.dept_name
ORDER BY headcount DESC;`,
  },
];

export function Playground() {
  const [mode, setMode] = useState("javascript"); // "javascript" | "sql"
  const [activeJs, setActiveJs] = useState(JS_TEMPLATES[0]);
  const [activeSql, setActiveSql] = useState(SQL_TEMPLATES[1]);
  const [customSql, setCustomSql] = useState(null);

  const sqlTitle = customSql ? `Preview: ${customSql.table}` : activeSql.label;
  const sqlCode = customSql ? customSql.code : activeSql.code;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in-up text-black dark:text-white">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border border-black/15 dark:border-white/20 bg-black/5 dark:bg-white/10">
            <Sparkles className="w-3.5 h-3.5" />
            Interactive Sandbox
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Code Playground
          </h1>
          <p className="text-sm text-black/70 dark:text-white/75 mt-1">
            Experiment freely with JavaScript and SQL right inside your browser—zero setup required.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl border border-black/15 dark:border-white/20 bg-black/5 dark:bg-white/5">
          <button
            type="button"
            onClick={() => setMode("javascript")}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === "javascript"
                ? "bg-black text-white dark:bg-white dark:text-black"
                : "text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white"
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            JavaScript
          </button>
          <button
            type="button"
            onClick={() => setMode("sql")}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === "sql"
                ? "bg-black text-white dark:bg-white dark:text-black"
                : "text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            SQL
          </button>
        </div>
      </div>

      {mode === "javascript" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {JS_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setActiveJs(tpl)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  activeJs.id === tpl.id
                    ? "bg-black text-white dark:bg-white dark:text-black border-black dark:border-white"
                    : "bg-white dark:bg-black border-black/15 dark:border-white/20 hover:border-black dark:hover:border-white"
                }`}
              >
                {tpl.label}
              </button>
            ))}
          </div>

          <CodeBlock
            key={activeJs.id}
            title={activeJs.label}
            language="javascript"
            code={activeJs.code}
          />
          <p className="text-xs text-black/60 dark:text-white/60">
            Tip: Click <strong>Edit</strong> to tweak or write new code, then press{" "}
            <kbd className="px-1.5 py-0.5 rounded border border-current/25">Ctrl+Enter</kbd> to run.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4 min-w-0">
            <div className="flex flex-wrap gap-2">
              {SQL_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    setCustomSql(null);
                    setActiveSql(tpl);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    !customSql && activeSql.id === tpl.id
                      ? "bg-black text-white dark:bg-white dark:text-black border-black dark:border-white"
                      : "bg-white dark:bg-black border-black/15 dark:border-white/20 hover:border-black dark:hover:border-white"
                  }`}
                >
                  {tpl.label}
                </button>
              ))}
            </div>

            <CodeBlock
              key={customSql ? `custom-${customSql.table}` : activeSql.id}
              title={sqlTitle}
              language="sql"
              code={sqlCode}
            />
          </div>

          <aside className="rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black p-4 space-y-3 h-fit">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/70 dark:text-white/75">
              <Table2 className="w-4 h-4" />
              <span>Sample Tables ({SAMPLE_TABLE_SCHEMAS.length})</span>
            </div>
            <p className="text-[11px] text-black/55 dark:text-white/55">
              Click any table to preview its rows immediately.
            </p>
            <div className="space-y-2">
              {SAMPLE_TABLE_SCHEMAS.map((tbl) => (
                <button
                  key={tbl.name}
                  type="button"
                  onClick={() =>
                    setCustomSql({
                      table: tbl.name,
                      code: `SELECT * FROM ${tbl.name};`,
                    })
                  }
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                    customSql?.table === tbl.name
                      ? "border-black dark:border-white bg-black/5 dark:bg-white/10"
                      : "border-black/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10"
                  }`}
                >
                  <div className="font-bold">{tbl.name}</div>
                  <div className="text-[11px] font-mono opacity-65 break-words mt-0.5">
                    {tbl.schema.replace(`${tbl.name}(`, "").replace(/\)$/, "")}
                  </div>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
