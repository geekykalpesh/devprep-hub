import { makeSqlTopic } from "./helper.js";

const MOD = "11. SQL Performance";

export const sqlModule11Performance = [
  makeSqlTopic({
    num: 118,
    slug: "query-execution",
    module: MOD,
    title: "Query Execution",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["performance", "planner", "executor", "architecture"],
    simpleAnalogy:
      "When you order food (`SQL`), the Waiter (`Parser`) checks your grammar, the Chef (`Planner/Optimizer`) checks the pantry (`pg_statistic`) to pick the fastest recipe, and the Kitchen (`Executor`) cooks and hands back the plates!",
    interviewPitch:
      "Every PostgreSQL query passes through four stages: **Parser** (syntax → parse tree), **Analyzer/Rewriter** (resolves tables/views/rules), **Planner/Optimizer** (estimates cost of alternative scan/join plans using `pg_statistic` histograms and chooses the lowest-cost plan tree), and **Executor** (streams rows bottom-up via volcano-style pull operators).",
    definition:
      "Query Execution is the internal pipeline PostgreSQL uses to parse SQL text, generate an optimal cost-based physical execution plan, and evaluate operators to stream result tuples.",
    whyItMatters:
      "Understanding cost-based planning explains why stale `ANALYZE` statistics or non-sargable predicates cause sudden query slowdowns.",
    flowSteps: [
      "1. Parser: SQL string -> syntax tree",
      "2. Analyzer & Rewriter: resolve OIDs, expand Views",
      "3. Planner/Optimizer: use `pg_statistic` to pick lowest cost (I/O + CPU)",
      "4. Executor: volcano model pulls tuples bottom-up from scans -> joins -> sorts -> client",
    ],
    code: `-- Logical SQL order vs Physical Planner Pipeline
-- Written:   SELECT ... FROM ... WHERE ... GROUP BY ... ORDER BY ... LIMIT
-- Logical:   FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT
-- Physical:  Planner chooses Seq/Index Scan, Hash/Merge/NestedLoop Join, Sort/HashAgg!

SELECT tablename, attname, most_common_vals, null_frac
FROM pg_stats
WHERE tablename = 'employees'
LIMIT 5;`,
    expectedOutput: ` tablename |  attname   |    most_common_vals     | null_frac
-----------+------------+-------------------------+-----------
 employees | department | {Engineering,Product}   |         0`,
    codeWalkthrough: [
      "`pg_stats` exposes the exact column histograms, distinct counts (`n_distinct`), and most common values (MCVs) used by the cost optimizer.",
      "If stats are outdated after a huge bulk insert, the planner may guess '1 row' instead of '1 million rows' and pick a disastrous Nested Loop Join!",
    ],
    practicalUseCases: [
      "Diagnosing sudden query plan regressions (`ANALYZE table_name` refreshes `pg_stats`).",
      "Understanding why PostgreSQL skips an index when a query returns >10–20% of a table.",
    ],
    commonMistakes: [
      "Thinking an index is always faster—for returning >15–20% of a small/medium table, Sequential Scan is actually faster than random index I/O!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "List the 4 main backend stages a PostgreSQL query goes through from SQL string to returned rows.",
        solution: `-- 1. Parser\n-- 2. Analyzer & Rewriter\n-- 3. Cost-Based Planner / Optimizer\n-- 4. Executor`,
      },
      {
        difficulty: "Intermediate",
        question: "Query `pg_stats` for table `orders` to inspect `null_frac` and `n_distinct` on `status` and `customer_id`.",
        solution: `SELECT attname, null_frac, n_distinct, most_common_vals\nFROM pg_stats\nWHERE tablename = 'orders' AND attname IN ('status', 'customer_id');`,
      },
      {
        difficulty: "Advanced",
        question: "Increase the statistics sampling target (`SET STATISTICS 500`) on a skewed column `orders(status)` and run `ANALYZE orders`.",
        solution: `ALTER TABLE orders ALTER COLUMN status SET STATISTICS 500;\nANALYZE orders;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "How does PostgreSQL's Cost-Based Optimizer decide between a Sequential Scan and an Index Scan?",
        answer:
          "It estimates total arbitrary cost units (disk sequential page reads `seq_page_cost=1.0`, random page reads `random_page_cost=4.0`, CPU tuple/operator costs) using table size and `pg_stats` selectivity histograms, picking whichever plan has the lowest estimated cost.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why would PostgreSQL choose a `Sequential Scan` on `WHERE status = 'active'` even when an index exists on `status`?",
        answer:
          "If `pg_stats` shows 85% of rows have `status = 'active'`, hopping back and forth between index leaf pages and random heap pages costs way more than streaming the table sequentially once!",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between SQL's **logical** execution order and **physical** execution order?",
        answer:
          "Logical order (`FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`) dictates query *semantics* (what aliases/results are valid). Physical order is whatever tree of operators the Planner picks to achieve that exact result fastest (e.g., pushing `LIMIT` down into an Index Scan!).",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write the command to refresh planner statistics for table `orders`.",
        answer: "ANALYZE orders;",
      },
    ],
  }),

  makeSqlTopic({
    num: 119,
    slug: "explain",
    module: MOD,
    title: "EXPLAIN",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["performance", "explain", "query-plan"],
    simpleAnalogy:
      "`EXPLAIN` asks PostgreSQL's GPS to show you the route blueprint *before* driving—showing whether it plans a highway (`Index Scan`) or back-alley crawl (`Seq Scan`) without actually running the query!",
    interviewPitch:
      "`EXPLAIN` displays the query planner's estimated execution plan tree without running the query. Each node shows `(cost=startup..total rows=estimated_rows width=avg_bytes)`. Remember: `EXPLAIN` only shows **estimates**—to see real timings and row counts, use `EXPLAIN ANALYZE`!",
    definition:
      "`EXPLAIN` is a diagnostic command returning the planner's chosen physical execution plan and cost/row estimates without executing the statement.",
    whyItMatters:
      "Lets you inspect potentially destructive `UPDATE`/`DELETE` plans or multi-minute queries safely before running them.",
    flowSteps: [
      "Prefix any SELECT/INSERT/UPDATE/DELETE with `EXPLAIN`",
      "Read plan tree bottom-up (innermost indented nodes run first)",
      "Inspect `cost=startup..total`, `rows=N`, `width=bytes`",
      "Check whether Index Scan, Seq Scan, Sort, or Hash Join is chosen",
    ],
    code: `EXPLAIN
SELECT e.full_name, d.dept_name
FROM employees e
JOIN departments d ON e.dept_id = d.dept_id
WHERE e.salary > 80000;`,
    expectedOutput: `                            QUERY PLAN
------------------------------------------------------------------
 Hash Join  (cost=1.09..2.28 rows=2 width=40)
   Hash Cond: (e.dept_id = d.dept_id)
   ->  Seq Scan on employees e  (cost=0.00..1.04 rows=2 width=24)
         Filter: (salary > 80000)
   ->  Hash  (cost=1.04..1.04 rows=4 width=24)
         ->  Seq Scan on departments d  (cost=0.00..1.04 rows=4 width=24)`,
    codeWalkthrough: [
      "`cost=0.00..1.04`: `0.00` is startup cost (time before 1st row emits; e.g., `Sort` has high startup cost), `1.04` is total cost to emit all rows.",
      "`EXPLAIN` does NOT execute the query—so it is safe to run on `EXPLAIN DELETE FROM orders`!",
    ],
    practicalUseCases: [
      "Previewing whether a query plans to use a newly created index.",
      "Checking join strategies on huge queries safely without waiting for execution.",
    ],
    commonMistakes: [
      "Reading `EXPLAIN` output top-down instead of inside-out (most deeply indented child nodes execute first and feed parent nodes!).",
      "Treating `EXPLAIN` cost numbers as milliseconds (they are arbitrary cost units relative to sequential page reads).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Run `EXPLAIN` on a filtered query against `employees` (`WHERE salary > 85000`).",
        solution: `EXPLAIN SELECT emp_id, full_name FROM employees WHERE salary > 85000;`,
      },
      {
        difficulty: "Intermediate",
        question: "Run `EXPLAIN (FORMAT JSON)` on a query to inspect machine-readable plan output (great for visualizers like Dalibo / `explain.depesz.com`).",
        solution: `EXPLAIN (FORMAT JSON) SELECT * FROM employees WHERE department = 'Engineering';`,
      },
      {
        difficulty: "Advanced",
        question: "Explain what `cost=12.50..450.00` on a `Sort` node tells you about `LIMIT 1` performance.",
        solution: `-- Startup cost (12.50) means Sort must read/sort input before emitting the 1st row, unless an Index already returns rows pre-sorted (giving startup cost ~0.00)!`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Does `EXPLAIN SELECT ...` or `EXPLAIN DELETE ...` actually execute the statement or modify data?",
        answer: "No! Plain `EXPLAIN` only invokes the Planner and prints the estimated plan without running the query.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What do the two numbers in `cost=10.50..250.00` mean?",
        answer: "`10.50` is the startup cost before the first row can be returned; `250.00` is the estimated total cost to return all rows (in planner cost units, not milliseconds).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "In an `EXPLAIN` tree, how do you know which node executes first?",
        answer: "Read inside-out / bottom-up: the most deeply indented child nodes execute first and stream rows upward to their parent operators.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the key limitation of `EXPLAIN` compared to `EXPLAIN ANALYZE`?",
        answer: "`EXPLAIN` shows only *estimated* row counts and costs—it won't reveal misestimated row counts (`rows=1` estimated vs `actual rows=500000`) or real execution milliseconds.",
      },
    ],
  }),

  makeSqlTopic({
    num: 120,
    slug: "explain-analyze",
    module: MOD,
    title: "EXPLAIN ANALYZE",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["performance", "explain-analyze", "buffers", "profiling"],
    simpleAnalogy:
      "`EXPLAIN` is guessing your drive time on Google Maps; `EXPLAIN (ANALYZE, BUFFERS)` actually drives the route with a stopwatch and fuel gauge, telling you exact milliseconds, real row counts, and disk vs. RAM hits!",
    interviewPitch:
      "`EXPLAIN (ANALYZE, BUFFERS)` **actually executes** the query and prints real execution times (`actual time=...`), actual row counts, loops, and buffer cache hits (`shared hit` vs `read`). Watch out: because it *executes* the query, wrap write statements inside `BEGIN; EXPLAIN ANALYZE DELETE ...; ROLLBACK;`!",
    definition:
      "`EXPLAIN ANALYZE` runs the statement and annotates the query plan with actual runtime timings, actual row counts, loop counts, and optionally I/O buffer statistics (`BUFFERS`).",
    whyItMatters:
      "The ultimate tool for debugging slow PostgreSQL queries—exposing stale stats, disk spills, nested-loop bottlenecks, and missing indexes.",
    flowSteps: [
      "Run `EXPLAIN (ANALYZE, BUFFERS) SELECT ...`",
      "Compare `rows=` (estimated) vs `actual rows=` (if off by >10x, run `ANALYZE`!)",
      "Check `loops=N` (total time = `actual time * loops`!)",
      "Inspect `Buffers: shared hit=X read=Y` (hit = RAM, read = slow disk!) and `Sort Method: external merge Disk`",
    ],
    code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT e.full_name, e.salary
FROM employees e
WHERE e.department = 'Engineering'
ORDER BY e.salary DESC;

-- SAFE pattern for testing UPDATE/DELETE without persisting changes!
BEGIN;
  EXPLAIN (ANALYZE, BUFFERS) DELETE FROM orders WHERE status = 'cancelled';
ROLLBACK;`,
    expectedOutput: `                                                   QUERY PLAN
----------------------------------------------------------------------------------------------------------------
 Sort  (cost=1.06..1.07 rows=2 width=20) (actual time=0.042..0.043 rows=2 loops=1)
   Sort Key: salary DESC
   Sort Method: quicksort  Memory: 25kB
   Buffers: shared hit=1
   ->  Seq Scan on employees e  (cost=0.00..1.04 rows=2 width=20) (actual time=0.018..0.020 rows=2 loops=1)
         Filter: ((department)::text = 'Engineering'::text)
         Rows Removed by Filter: 1
         Buffers: shared hit=1
 Planning Time: 0.145 ms
 Execution Time: 0.082 ms`,
    codeWalkthrough: [
      "Always include `BUFFERS`: `shared hit` = fast RAM cache; `shared read` = fetched from OS/disk; `temp read/written` = spilled to disk because `work_mem` was too small!",
      "Look closely at `Rows Removed by Filter`: if a scan reads 1,000,000 rows and `Rows Removed by Filter: 999,990`, you are missing an index!",
      "For `loops=5000`, `actual time` is per-loop average—multiply by `loops` for true node time!",
    ],
    practicalUseCases: [
      "Pinpointing exact bottleneck nodes in slow API endpoints.",
      "Tuning `work_mem` when seeing `Sort Method: external merge Disk`.",
    ],
    commonMistakes: [
      "Running `EXPLAIN ANALYZE DELETE FROM orders;` in production WITHOUT wrapping in `BEGIN; ... ROLLBACK;` (it actually deletes the rows!).",
      "Forgetting `BUFFERS` (timings vary with warm/cold cache, while buffer page reads are deterministic!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Run `EXPLAIN (ANALYZE, BUFFERS)` on a query counting orders per `status`.",
        solution: `EXPLAIN (ANALYZE, BUFFERS)\nSELECT status, COUNT(*) FROM orders GROUP BY status;`,
      },
      {
        difficulty: "Intermediate",
        question: "Safely profile a `DELETE` statement on `orders` using `EXPLAIN (ANALYZE, BUFFERS)` without permanently deleting any rows.",
        solution: `BEGIN;\nEXPLAIN (ANALYZE, BUFFERS) DELETE FROM orders WHERE status = 'test';\nROLLBACK;`,
      },
      {
        difficulty: "Advanced",
        question: "In `EXPLAIN (ANALYZE, BUFFERS)`, what do these three symptoms tell you: (1) `est rows=1` vs `actual rows=200000`, (2) `Sort Method: external merge Disk: 45MB`, (3) `Rows Removed by Filter: 500000`?",
        solution: `-- (1) Stale planner stats -> run ANALYZE table;\n-- (2) Sort spilled to disk -> increase work_mem for session/query;\n-- (3) Missing index on filtered column -> add appropriate index!`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Scenario",
        question: "Why must you wrap `EXPLAIN ANALYZE UPDATE ...` or `DELETE ...` inside `BEGIN; ... ROLLBACK;`?",
        answer: "Because unlike `EXPLAIN`, `EXPLAIN ANALYZE` *actually executes* the DML statement against the table!",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "What does `Buffers: shared hit=1200 read=450` mean in `EXPLAIN (ANALYZE, BUFFERS)`?",
        answer:
          "`shared hit=1200` means 1,200 8KB pages were found directly in PostgreSQL's shared buffers RAM cache; `read=450` means 450 pages had to be read from the OS/disk.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You see `Sort Method: external merge Disk: 84000kB` in an `EXPLAIN ANALYZE` output. What does it mean and how do you fix it?",
        answer:
          "The sort exceeded `work_mem` (default 4MB) and spilled 84MB to temporary disk files. Increase `work_mem` (e.g., `SET LOCAL work_mem = '128MB'`) or add an index matching the `ORDER BY`!",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What does `Rows Removed by Filter: 950000` on an `Index Scan` or `Seq Scan` indicate?",
        answer:
          "PostgreSQL scanned ~950,000 rows only to throw them away in the `Filter` step—meaning the index (if any) didn't cover the selective `WHERE` condition; a better composite or partial index is needed.",
      },
    ],
  }),

  makeSqlTopic({
    num: 121,
    slug: "sequential-scan-vs-index-scan",
    module: MOD,
    title: "Sequential Scan vs Index Scan",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["performance", "seq-scan", "index-scan", "bitmap-scan"],
    simpleAnalogy:
      "If you need 2 specific pages out of a 1,000-page book, checking the Index (`Index Scan`) is fastest. If you need 700 out of 1,000 pages, flipping back and forth via the Index is slower than simply reading the book straight through (`Seq Scan`)!",
    interviewPitch:
      "PostgreSQL chooses among four main scan modes: **Sequential Scan** (reads every table page linearly—fastest for small tables or queries matching >15–25% of rows), **Index Scan** (walks B-tree + fetches heap rows—fastest for selective queries & pre-sorted `ORDER BY ... LIMIT`), **Bitmap Index Scan** (collects matching row pointers, sorts them by physical disk page, then reads heap sequentially—great for moderate selectivity / ORed indexes), and **Index-Only Scan** (zero heap access!).",
    definition:
      "Scan strategies are physical access methods PostgreSQL's executor uses to read table rows: full linear reads (`Seq Scan`) vs. index-guided lookups (`Index Scan`, `Bitmap Index Scan`, `Index-Only Scan`).",
    whyItMatters:
      "Stops developers from panicking when seeing `Seq Scan` on small tables, while teaching how to convert bad `Seq Scan`s on large tables into `Index-Only Scan`s.",
    flowSteps: [
      "Small table or high selectivity (>20% rows) -> Seq Scan wins!",
      "Low selectivity (<5% rows) or `ORDER BY ... LIMIT` -> Index Scan wins!",
      "Medium selectivity (2%–20%) or combining 2 indexes (AND/OR) -> Bitmap Index + Bitmap Heap Scan!",
      "All selected cols in index + clean Visibility Map -> Index-Only Scan!",
    ],
    code: `-- Force/observe scan types in psql testing (NEVER leave enable_seqscan off in prod!)
EXPLAIN (ANALYZE, BUFFERS)
SELECT emp_id, full_name FROM employees WHERE email = 'aarav@corp.com';

-- Tip: Index-Only Scan requires VACUUM to keep Visibility Map up to date!
VACUUM ANALYZE employees;`,
    expectedOutput: `Index Scan using employees_email_key on employees  (cost=0.15..8.17 rows=1 width=24) (actual time=0.015..0.016 rows=1 loops=1)
  Index Cond: (email = 'aarav@corp.com'::text)
  Buffers: shared hit=2`,
    codeWalkthrough: [
      "Look at `Index Cond` vs `Filter`: `Index Cond` narrows directly inside the B-tree; `Filter` inspects rows *after* reading them.",
      "In an `Index-Only Scan`, look for `Heap Fetches: 0`—if `Heap Fetches` is high, run `VACUUM` so the Visibility Map marks pages all-visible!",
    ],
    practicalUseCases: [
      "Verifying high-QPS lookups hit `Index Scan` or `Index-Only Scan` (`Heap Fetches: 0`).",
      "Combining multiple single-column filters (`WHERE status = 'paid' OR priority = 1`) automatically via BitmapOr.",
    ],
    commonMistakes: [
      "Thinking every `Seq Scan` is a bug (on a 200-row config table, `Seq Scan` is 1 single page read and faster than an Index Scan which takes 2–3 page reads!).",
      "Setting `enable_seqscan = off` in production config (breaks queries without indexes!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Explain why `SELECT * FROM countries;` (195 rows) ALWAYS uses a `Seq Scan` even if `id` is indexed.",
        solution: `-- Every row is needed and the whole table fits in 1–2 8KB pages, so reading sequentially is far cheaper than walking an index!`,
      },
      {
        difficulty: "Intermediate",
        question: "Run `EXPLAIN (ANALYZE, BUFFERS)` on `SELECT email FROM users WHERE email = 'a@b.com'` and check whether it becomes an `Index-Only Scan` after `VACUUM users;`.",
        solution: `VACUUM users;\nEXPLAIN (ANALYZE, BUFFERS) SELECT email FROM users WHERE email = 'a@b.com';`,
      },
      {
        difficulty: "Advanced",
        question: "When does PostgreSQL choose a `Bitmap Index Scan` + `Bitmap Heap Scan` instead of a plain `Index Scan`?",
        solution: `-- When a query matches moderate rows (e.g. 5–15% of table) scattered across heap pages, or combines two separate indexes (BitmapAnd / BitmapOr). Sorting page IDs in a bitmap avoids random disk I/O and reads each heap page at most once!`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "When is a `Sequential Scan` actually faster than an `Index Scan`?",
        answer:
          "1) When the table is very small (fits in a few 8KB pages), or 2) when the query returns a large fraction (>15–25%) of the table, where sequential I/O beats random index+heap hopping.",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "How does a `Bitmap Index Scan` work in PostgreSQL?",
        answer:
          "It scans one or more indexes first, builds an in-memory bitmap of matching physical `(page, offset)` locations (or page-level lossy bitmap if `work_mem` is tight), and then reads the matching heap pages in sequential disk order.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Your `EXPLAIN ANALYZE` shows `Index-Only Scan` with `Heap Fetches: 45000`! What causes `Heap Fetches` and how do you bring it down to `0`?",
        answer:
          "PostgreSQL's index does not store MVCC visibility (`xmin`/`xmax`). If pages were recently modified and not yet `VACUUM`ed, the Visibility Map isn't marked all-visible, forcing heap checks. Running `VACUUM` updates the Visibility Map so `Heap Fetches` drops to `0`.",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "In `EXPLAIN`, what is the difference between `Index Cond:` and `Filter:`?",
        answer: "`Index Cond:` is evaluated directly inside the B-tree to jump straight to matching entries; `Filter:` is evaluated afterwards on each retrieved row.",
      },
    ],
  }),

  makeSqlTopic({
    num: 122,
    slug: "query-optimization",
    module: MOD,
    title: "Query Optimization",
    difficulty: "Intermediate",
    readTime: "6 min",
    tags: ["performance", "optimization", "sargable", "n-plus-one"],
    simpleAnalogy:
      "Query optimization is packing light and taking the express lane: don't ask for `SELECT *`, don't wrap indexed columns in math/functions (`non-sargable`), don't run 100 queries in a loop (`N+1`), and swap deep `OFFSET` for cursor pagination!",
    interviewPitch:
      "SQL query optimization combines writing **sargable** predicates (so indexes remain usable), eliminating **N+1 query loops**, selecting only required columns, replacing `NOT IN` / `OR` across columns carefully, using `EXISTS` / CTEs / Window Functions instead of correlated subqueries, and using keyset pagination for deep feeds.",
    definition:
      "Query Optimization is the practice of rewriting SQL queries and database access patterns to minimize CPU, memory, lock duration, and disk I/O.",
    whyItMatters:
      "A single poorly written query (`N+1` or non-sargable `WHERE`) can saturate DB CPU at even modest user traffic.",
    flowSteps: [
      "1. Make predicates SARGable: keep indexed columns bare (`created_at >= '2026-01-01'`)",
      "2. Eliminate N+1 loops: batch with `JOIN` or `WHERE id = ANY($1)`",
      "3. Replace deep `OFFSET` with keyset pagination (`WHERE id > last_id LIMIT 20`)",
      "4. Select only needed columns (avoid `SELECT *`) and verify with `EXPLAIN (ANALYZE, BUFFERS)`",
    ],
    code: `-- BAD (Non-Sargable: function on indexed column prevents B-tree use!)
SELECT * FROM orders WHERE EXTRACT(YEAR FROM order_date) = 2026;

-- GOOD (Sargable range + explicit columns!)
SELECT order_id, customer_id, total
FROM orders
WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01';`,
    expectedOutput: ` order_id | customer_id | total
----------+-------------+--------
      101 |           1 | 450.00`,
    codeWalkthrough: [
      "`SARGable` = **S**earch **ARG**ument-**able**: `col >= val` lets the B-tree binary-search directly; `func(col) = val` forces evaluating `func()` on every row!",
      "Similarly, `WHERE price * 1.18 > 500` disables an index on `price`—move the math to the right side: `WHERE price > 500 / 1.18`!",
    ],
    practicalUseCases: [
      "Fixing slow dashboard endpoints by eliminating N+1 queries and correlated subqueries.",
      "Converting `OFFSET 100000` infinite scroll endpoints into instant keyset pagination.",
    ],
    commonMistakes: [
      "Running `SELECT * FROM orders WHERE customer_id = ?` inside a `for (const c of customers)` backend loop (N+1 queries!).",
      "Using `SELECT DISTINCT` to patch duplicate rows instead of fixing the join or using `EXISTS`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Rewrite `SELECT * FROM users WHERE LOWER(email) = 'alice@corp.com';` or design the matching index so it becomes fast and indexable.",
        solution: `CREATE UNIQUE INDEX CONCURRENTLY idx_users_lower_email ON users (LOWER(email));\nSELECT id, email FROM users WHERE LOWER(email) = 'alice@corp.com';`,
      },
      {
        difficulty: "Intermediate",
        question: "Rewrite `SELECT * FROM invoices WHERE amount + 50 > 500` into a sargable predicate that uses an index on `amount`.",
        solution: `SELECT invoice_id, amount FROM invoices WHERE amount > 450;`,
      },
      {
        difficulty: "Advanced",
        question: "Eliminate the correlated subquery in `SELECT p.id, (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) FROM posts p;` using a `LEFT JOIN` or CTE.",
        solution: `SELECT p.id, COALESCE(c.cnt, 0) AS comment_count\nFROM posts p\nLEFT JOIN (\n  SELECT post_id, COUNT(*) AS cnt FROM comments GROUP BY post_id\n) c ON p.id = c.post_id;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "What does **SARGable** mean in SQL optimization, and give two non-sargable examples?",
        answer:
          "SARGable means 'Search ARGument-able'—written so the database can use an index range lookup. Non-sargable examples: `WHERE DATE(created_at) = '2026-12-07'` and `WHERE name LIKE '%abc'`.",
      },
      {
        difficulty: "Beginner",
        category: "Scenario",
        question: "What is the **N+1 query problem**, and how do you fix it?",
        answer:
          "Fetching N parent rows in 1 query (`SELECT * FROM posts LIMIT 20`) and then looping in app code to run 20 separate queries (`SELECT * FROM users WHERE id = ?`). Fix by joining (`JOIN users`), batching (`WHERE id = ANY($1)`), or using DataLoader.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How do you optimize `SELECT * FROM events WHERE user_id = 5 OR status = 'failed'` if each column has its own index?",
        answer:
          "PostgreSQL can combine them with `BitmapOr`, or for complex `OR`s across joined tables, rewrite as two fast indexed branches combined with `UNION` / `UNION ALL`.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Rewrite `WHERE salary * 12 >= 1200000` to be sargable on `salary`.",
        answer: "SELECT emp_id, full_name, salary FROM employees WHERE salary >= 100000;",
      },
    ],
  }),

  makeSqlTopic({
    num: 123,
    slug: "index-optimization",
    module: MOD,
    title: "Index Optimization",
    difficulty: "Advanced",
    readTime: "5 min",
    tags: ["performance", "indexes", "bloat", "unused-indexes"],
    simpleAnalogy:
      "Indexes are like tools on a pegboard: having the *right* composite/partial index makes work fly, while hoarding 25 unused or duplicate indexes slows down every write and clutters RAM!",
    interviewPitch:
      "Index optimization balances read speed against write overhead and memory (`shared_buffers`): inspect `pg_stat_user_indexes` to drop unused/redundant indexes (`idx_scan = 0`), merge overlapping single-column indexes into ordered composite indexes, leverage `INCLUDE` for Index-Only Scans, and `REINDEX CONCURRENTLY` to cure index bloat.",
    definition:
      "Index Optimization is the ongoing tuning of index selection, column order, covering columns, partial predicates, and bloat cleanup to keep working-set indexes inside RAM.",
    whyItMatters:
      "If hot B-tree indexes exceed available RAM, every lookup turns into slow disk I/O and write throughput collapses.",
    flowSteps: [
      "Audit unused indexes via `pg_stat_user_indexes` (`idx_scan = 0`)",
      "Remove redundant prefix indexes (drop `(a)` if `(a, b)` already exists)",
      "Add partial/covering `INCLUDE` indexes for hot queries",
      "Rebuild bloated indexes safely with `REINDEX INDEX CONCURRENTLY`",
    ],
    code: `-- Find unused indexes wasting write I/O and disk/RAM!
SELECT
  schemaname,
  relname AS table_name,
  indexrelname AS index_name,
  idx_scan,
  pg_size_pretty(pg_relation_size(indexrelid)) AS index_size
FROM pg_stat_user_indexes
WHERE idx_scan = 0
  AND indexrelid NOT IN (SELECT conindid FROM pg_constraint WHERE conindid <> 0)
ORDER BY pg_relation_size(indexrelid) DESC;`,
    expectedOutput: ` schemaname | table_name |     index_name     | idx_scan | index_size
------------+------------+--------------------+----------+------------
 public     | orders     | idx_orders_old_col |        0 | 128 MB`,
    codeWalkthrough: [
      "Always exclude indexes backing `UNIQUE` or `PRIMARY KEY` constraints (`pg_constraint`) before dropping an `idx_scan = 0` index—even unused unique indexes still enforce uniqueness!",
      "Check `idx_scan` over at least a full monthly billing/reporting cycle before dropping an index (some indexes only run during monthly cron reports!).",
    ],
    practicalUseCases: [
      "Cutting write amplification and freeing gigabytes of RAM by removing redundant/unused indexes.",
      "Eliminating B-tree bloat on heavy-update tables with `REINDEX INDEX CONCURRENTLY`.",
    ],
    commonMistakes: [
      "Dropping a `UNIQUE` constraint index just because `idx_scan = 0` (breaks uniqueness enforcement!).",
      "Running `REINDEX TABLE` without `CONCURRENTLY` in production (locks table writes!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "List all indexes on `orders` along with their size using `pg_stat_user_indexes`.",
        solution: `SELECT indexrelname, idx_scan, pg_size_pretty(pg_relation_size(indexrelid)) AS size\nFROM pg_stat_user_indexes\nWHERE relname = 'orders';`,
      },
      {
        difficulty: "Intermediate",
        question: "Rebuild a bloated index `idx_orders_customer_id` online without blocking reads or writes (PostgreSQL 12+).",
        solution: `REINDEX INDEX CONCURRENTLY idx_orders_customer_id;`,
      },
      {
        difficulty: "Advanced",
        question: "Given existing indexes `(org_id)`, `(org_id, status)`, and `(status)`, identify which one is redundant and can usually be dropped safely.",
        solution: `-- (org_id) is a redundant prefix of (org_id, status) and can usually be dropped!\n-- Keep (status) only if queries filter by status WITHOUT org_id.`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You spot an index in `pg_stat_user_indexes` with `idx_scan = 0` over the past 3 months. Before dropping it, what two checks must you verify?",
        answer:
          "1) Confirm it doesn't back a `UNIQUE` or `PRIMARY KEY` constraint (and isn't needed on a read-replica!). 2) Confirm no rare quarterly/annual job depends on it.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "How does `CREATE INDEX (a, b) INCLUDE (c)` differ from `CREATE INDEX (a, b, c)`?",
        answer:
          "`INCLUDE (c)` stores `c` ONLY in the leaf pages as payload for Index-Only Scans, without sorting/searching by `c` in upper B-tree branch pages—making the tree smaller and allowing non-B-tree-sortable types (or keeping `UNIQUE (a, b) INCLUDE (c)` unique strictly on `(a, b)`!).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why does keeping hot indexes smaller than `shared_buffers` / OS RAM dramatically improve latency?",
        answer:
          "Because every B-tree traversal stays in RAM (`shared hit`) instead of hitting random disk I/O—keeping queries under ~1ms instead of 10–50ms.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write the PostgreSQL command to rebuild all indexes on table `orders` without blocking concurrent writes.",
        answer: "REINDEX TABLE CONCURRENTLY orders;",
      },
    ],
  }),

  makeSqlTopic({
    num: 124,
    slug: "partitioning",
    module: MOD,
    title: "Partitioning",
    difficulty: "Advanced",
    readTime: "6 min",
    tags: ["partitioning", "range", "list", "hash", "performance"],
    simpleAnalogy:
      "Table Partitioning splits one gigantic 500-million-row filing cabinet into smaller monthly drawers (`events_2026_11`, `events_2026_12`). When you query December, PostgreSQL skips the other 11 drawers completely (**Partition Pruning**) and deleting old months takes 1 millisecond via `DROP TABLE`!",
    interviewPitch:
      "PostgreSQL Declarative Partitioning (`PARTITION BY RANGE | LIST | HASH`) splits a large logical parent table into smaller physical child partitions. It shines not primarily for small point-lookup speed (B-trees already scale well), but for **fast bulk retention (`DROP TABLE`/`DETACH PARTITION CONCURRENTLY`)**, keeping hot monthly indexes in RAM, and Partition Pruning.",
    definition:
      "Table Partitioning divides one large logical table into smaller physical sub-tables (partitions) based on a partition key (`RANGE`, `LIST`, or `HASH`) transparently to queries.",
    whyItMatters:
      "Makes managing multi-billion-row time-series/audit tables practical—eliminating multi-hour `DELETE` bloat when expiring old data.",
    flowSteps: [
      "Create parent: `CREATE TABLE events (...) PARTITION BY RANGE (created_at);`",
      "Note: Primary/Unique keys MUST include the partition key (`created_at`)",
      "Attach child partitions (`FOR VALUES FROM ('2026-12-01') TO ('2027-01-01')`)",
      "Queries filtering on `created_at` trigger Partition Pruning automatically!",
      "Drop expired partitions instantly via `ALTER TABLE events DETACH PARTITION ... CONCURRENTLY`",
    ],
    code: `CREATE TABLE audit_events (
  id BIGINT GENERATED ALWAYS AS IDENTITY,
  created_at TIMESTAMPTZ NOT NULL,
  action TEXT NOT NULL,
  PRIMARY KEY (id, created_at) -- Partition key must be part of PK!
) PARTITION BY RANGE (created_at);

CREATE TABLE audit_events_2026_12 PARTITION OF audit_events
  FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

CREATE TABLE audit_events_default PARTITION OF audit_events DEFAULT;`,
    expectedOutput: `CREATE TABLE
CREATE TABLE
CREATE TABLE`,
    codeWalkthrough: [
      "Every `PRIMARY KEY` or `UNIQUE` constraint on a partitioned table MUST include all partition key columns (so Postgres can verify uniqueness per partition!).",
      "Always include the partition key (`created_at`) in `WHERE` queries so PostgreSQL prunes unrelated partitions!",
      "Use `DETACH PARTITION ... CONCURRENTLY` (PG 14+) + `DROP TABLE` to purge billions of old rows instantaneously with zero `VACUUM` bloat!",
    ],
    practicalUseCases: [
      "Time-series event logs, IoT metrics, or audit trails partitioned monthly/daily (`RANGE`).",
      "Multi-region compliance tables partitioned by `country`/`region` (`LIST`).",
    ],
    commonMistakes: [
      "Partitioning a tiny 2-million-row table prematurely (over-partitioning into 1,000+ partitions increases planning time!).",
      "Querying without the partition key in `WHERE`, forcing PostgreSQL to scan EVERY partition.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a `LIST`-partitioned table `regional_orders(id, region, total)` partitioned by `region` with partitions for `'US'` and `'IN'`.",
        solution: `CREATE TABLE regional_orders (id BIGINT, region TEXT NOT NULL, total NUMERIC, PRIMARY KEY (id, region)) PARTITION BY LIST (region);\nCREATE TABLE regional_orders_us PARTITION OF regional_orders FOR VALUES IN ('US');\nCREATE TABLE regional_orders_in PARTITION OF regional_orders FOR VALUES IN ('IN');`,
      },
      {
        difficulty: "Intermediate",
        question: "Create a `HASH`-partitioned table `user_blobs(user_id, data)` split into 4 hash partitions (`MODULUS 4, REMAINDER 0..3`).",
        solution: `CREATE TABLE user_blobs (user_id BIGINT PRIMARY KEY, data BYTEA) PARTITION BY HASH (user_id);\nCREATE TABLE user_blobs_p0 PARTITION OF user_blobs FOR VALUES WITH (MODULUS 4, REMAINDER 0);\nCREATE TABLE user_blobs_p1 PARTITION OF user_blobs FOR VALUES WITH (MODULUS 4, REMAINDER 1);\nCREATE TABLE user_blobs_p2 PARTITION OF user_blobs FOR VALUES WITH (MODULUS 4, REMAINDER 2);\nCREATE TABLE user_blobs_p3 PARTITION OF user_blobs FOR VALUES WITH (MODULUS 4, REMAINDER 3);`,
      },
      {
        difficulty: "Advanced",
        question: "Detach an old partition `audit_events_2025_01` non-blockingly and drop it cleanly.",
        solution: `ALTER TABLE audit_events DETACH PARTITION audit_events_2025_01 CONCURRENTLY;\nDROP TABLE audit_events_2025_01;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What are the three partitioning strategies supported natively by PostgreSQL?",
        answer: "`RANGE` (dates/IDs), `LIST` (discrete regions/statuses), and `HASH` (even modulo distribution).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "What is the biggest operational benefit of monthly `RANGE` partitioning on a 500 GB logs table?",
        answer:
          "1) **Instant data retention**: dropping a 1-month-old partition takes milliseconds (`DETACH PARTITION CONCURRENTLY` + `DROP`) instead of a massive `DELETE` + `VACUUM`. 2) Only the current month's hot index needs to stay cached in RAM!",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why does PostgreSQL require a `PRIMARY KEY` on a partitioned table to include the partition key?",
        answer:
          "Because PostgreSQL builds separate local indexes per partition—it cannot enforce global uniqueness across partitions unless the partition key itself guarantees rows with the same key go to the same partition.",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "What is **Partition Pruning**?",
        answer: "An optimization where the planner (or executor) skips scanning partitions whose bounds cannot possibly match the query's `WHERE` filter.",
      },
    ],
  }),

  makeSqlTopic({
    num: 125,
    slug: "vacuum-and-analyze",
    module: MOD,
    title: "VACUUM and ANALYZE",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["maintenance", "vacuum", "analyze", "autovacuum", "bloat"],
    simpleAnalogy:
      "Because MVCC leaves dead row versions behind after `UPDATE`/`DELETE`, `VACUUM` is the nightly housekeeping crew sweeping dead tuples so space can be reused, and `ANALYZE` updates the census chart so the query planner stays accurate!",
    interviewPitch:
      "`VACUUM` reclaims dead MVCC tuple space for future writes, updates the Visibility Map (enabling `Index-Only Scan`s), and freezes old transaction IDs to prevent **XID Wraparound**. `ANALYZE` collects column histograms for the query planner. Regular `VACUUM` runs online concurrently (don't confuse it with `VACUUM FULL`, which takes an `ACCESS EXCLUSIVE` lock and rewrites the whole table!).",
    definition:
      "`VACUUM` is PostgreSQL's garbage-collection command for dead MVCC tuples and Visibility/Free-Space maps; `ANALYZE` updates statistical distributions in `pg_statistic`.",
    whyItMatters:
      "Without healthy `autovacuum`, high-update tables bloat, `Index-Only Scan`s degrade, stale stats ruin query plans, and XID wraparound can eventually halt writes.",
    flowSteps: [
      "`VACUUM tbl`: marks dead tuples reusable (online, non-blocking!)",
      "`ANALYZE tbl`: samples rows to update `pg_statistic` histograms",
      "`VACUUM ANALYZE tbl`: runs both together",
      "`VACUUM FULL tbl`: compacts table to OS disk (LOCKS table! Use `pg_repack` instead in prod)",
    ],
    code: `-- Safe online maintenance (non-blocking)
VACUUM (VERBOSE, ANALYZE) employees;

-- Check autovacuum progress and dead tuple counts
SELECT relname, n_live_tup, n_dead_tup, last_vacuum, last_autovacuum, last_analyze
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC;`,
    expectedOutput: `INFO:  vacuuming "public.employees"
INFO:  "public.employees": found 0 removable, 3 nonremovable row versions...
VACUUM
  relname  | n_live_tup | n_dead_tup | ...
-----------+------------+------------+-----
 employees |          3 |          0 | ...`,
    codeWalkthrough: [
      "`VACUUM` does NOT shrink file size on the OS filesystem (except trailing empty pages)—it marks internal page slots reusable so the table stops growing.",
      "Never disable `autovacuum` globally! Instead, tune per-table thresholds (`autovacuum_vacuum_scale_factor = 0.02`) on huge 100M+ row tables so autovacuum triggers sooner than the default 20% dead tuples!",
    ],
    practicalUseCases: [
      "Running `ANALYZE` immediately after bulk loading/importing a table.",
      "Lowering `autovacuum_vacuum_scale_factor` on huge write-heavy tables.",
    ],
    commonMistakes: [
      "Running `VACUUM FULL` on a live production table (locks out all reads & writes for hours! Use `pg_repack` or `pg_squeeze` instead).",
      "Leaving `autovacuum_vacuum_scale_factor = 0.2` (20%) on a 500M-row table—waiting for 100M dead tuples before vacuuming!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Run `VACUUM ANALYZE` on the `orders` table.",
        solution: `VACUUM ANALYZE orders;`,
      },
      {
        difficulty: "Intermediate",
        question: "Tune `autovacuum` on a massive 200M-row `events` table so it vacuums after every 1% dead tuples instead of 20%.",
        solution: `ALTER TABLE events SET (autovacuum_vacuum_scale_factor = 0.01, autovacuum_analyze_scale_factor = 0.005);`,
      },
      {
        difficulty: "Advanced",
        question: "Query `pg_stat_activity` + `pg_stat_progress_vacuum` to monitor a currently running `VACUUM` job.",
        solution: `SELECT p.pid, c.relname, p.phase, p.heap_blks_scanned, p.heap_blks_total\nFROM pg_stat_progress_vacuum p\nJOIN pg_class c ON p.relid = c.oid;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the critical operational difference between `VACUUM` and `VACUUM FULL`?",
        answer:
          "Regular `VACUUM` runs concurrently without blocking reads/writes and marks dead space reusable internally. `VACUUM FULL` acquires an `ACCESS EXCLUSIVE` lock (blocking ALL queries), rewrites the entire table & all indexes into a new file, and returns space to the OS.",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "List the four jobs `VACUUM` performs in PostgreSQL.",
        answer:
          "1) Reclaims dead tuple slots into the Free Space Map. 2) Removes dead index entries. 3) Updates the Visibility Map (enabling `Index-Only Scan`s). 4) Freezes old XIDs to prevent Transaction ID Wraparound.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Even with `autovacuum` running, `n_dead_tup` keeps climbing and `VACUUM` refuses to remove dead rows. What is the most common culprit?",
        answer:
          "A long-running transaction or `idle in transaction` session (or an inactive logical replication slot / `hot_standby_feedback`) pinning an old `xmin` horizon!",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What does `ANALYZE` do compared to `VACUUM`?",
        answer: "`VACUUM` cleans dead MVCC tuples; `ANALYZE` samples table rows to update column statistics (`pg_statistic`) for the query planner.",
      },
    ],
  }),

  makeSqlTopic({
    num: 126,
    slug: "backup-and-restore",
    module: MOD,
    title: "Backup and Restore",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["backup", "pg-dump", "pg-restore", "pitr"],
    simpleAnalogy:
      "`pg_dump` is exporting a clean blueprint + data snapshot of one database (`logical backup`). `pg_basebackup` + WAL archiving is keeping a continuous security camera recording so you can rewind to *the exact second* before someone dropped a table (**PITR**)!",
    interviewPitch:
      "PostgreSQL supports two main backup classes: **Logical Backups** (`pg_dump -Fc` / `pg_restore`, portable across versions/OS, consistent via snapshot) and **Physical Backups** (`pg_basebackup` + continuous WAL archiving, enabling fast cluster-wide **Point-In-Time Recovery (PITR)** to an exact timestamp). Remember: an untested backup is NOT a backup!",
    definition:
      "Backup and Restore encompass logical (`pg_dump`/`pg_restore`) and physical (`pg_basebackup` + WAL) procedures for protecting PostgreSQL data against failure or human error.",
    whyItMatters:
      "Protects against accidental `DROP`/`DELETE`, hardware corruption, and ransomware—and regular restore drills verify RPO/RTO targets.",
    flowSteps: [
      "Logical backup (single DB): `pg_dump -Fc -d mydb -f mydb.dump`",
      "Logical restore (parallel): `pg_restore -j 4 -d mydb_new mydb.dump`",
      "Cluster-wide globals (roles/passwords): `pg_dumpall --globals-only > globals.sql`",
      "Physical PITR (large DBs): `pg_basebackup` + archived WAL (`pgBackRest` / `WAL-G`)",
    ],
    code: `-- Shell commands (run in terminal, NOT inside psql!):
-- 1. Custom-format compressed logical backup (consistent MVCC snapshot!)
-- pg_dump -Fc -U postgres -d learn_sql -f learn_sql_20261207.dump

-- 2. Parallel restore into a fresh database
-- createdb -U postgres learn_sql_restored
-- pg_restore -j 4 -U postgres -d learn_sql_restored learn_sql_20261207.dump

-- Inspect database sizes before planning backup strategy:
SELECT datname, pg_size_pretty(pg_database_size(datname)) AS size FROM pg_database;`,
    expectedOutput: `  datname  |  size
-----------+---------
 postgres  | 7800 kB
 learn_sql | 12 MB`,
    codeWalkthrough: [
      "Always prefer `-Fc` (custom format) over plain `.sql` for `pg_dump`: it compresses automatically, lets you restore single tables selectively (`-t orders`), and supports multi-core parallel restore (`pg_restore -j 4`)!",
      "`pg_dump` runs under a `REPEATABLE READ` snapshot, so live writes during the backup never cause inconsistent half-written foreign keys.",
      "Note: `pg_dump` does NOT back up cluster-wide roles/users—back those up with `pg_dumpall --globals-only`!",
    ],
    practicalUseCases: [
      "Taking a quick logical snapshot right before running a risky production migration.",
      "Seeding staging environments from sanitized production dumps.",
      "Restoring to `2026-12-07 14:15:00` right before an accidental `DELETE` via PITR.",
    ],
    commonMistakes: [
      "Using plain SQL `pg_dump > backup.sql` on large DBs (can't restore in parallel with `pg_restore -j`).",
      "Never testing a restore on a separate instance (discovering a corrupted dump *during* an outage!).",
      "Confusing Read Replicas with Backups (if a dev runs `DROP TABLE` on primary, the replica immediately drops it too!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Write the `pg_dump` terminal command to back up database `shop_db` into a custom-format file `shop.dump`.",
        solution: `-- Terminal command:\n-- pg_dump -Fc -U postgres -d shop_db -f shop.dump`,
      },
      {
        difficulty: "Intermediate",
        question: "Write the `pg_restore` command to restore only the `orders` table from `shop.dump` into `shop_recovery` using 4 parallel jobs.",
        solution: `-- Terminal command:\n-- pg_restore -j 4 -t orders -d shop_recovery shop.dump`,
      },
      {
        difficulty: "Advanced",
        question: "Explain why a streaming Read Replica does NOT replace Backups/PITR when someone accidentally executes `DELETE FROM users;`.",
        solution: `-- Streaming replication replicates WAL changes within milliseconds—so an accidental DELETE or DROP TABLE immediately wipes the replica too! Only PITR (base backup + archived WAL) or delayed replicas let you rewind before the mistake.`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "Compare Logical Backups (`pg_dump`) vs. Physical Backups (`pg_basebackup` + WAL / `pgBackRest`).",
        answer:
          "Logical backups (`pg_dump`) export SQL/table data portably across major PG versions and allow per-table restore, but are slow to dump/restore at terabyte scale. Physical backups copy raw data files + WAL blocks, enabling fast restores and **Point-In-Time Recovery (PITR)** to any exact second.",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "What is Point-In-Time Recovery (PITR) and how does PostgreSQL achieve it?",
        answer:
          "PITR restores a database to any specific past timestamp or transaction ID by loading a physical base backup (`pg_basebackup`) and replaying archived WAL segments up to `recovery_target_time`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Does `pg_dump` lock out application writes while backing up a live production database?",
        answer:
          "No! `pg_dump` opens a `REPEATABLE READ` snapshot transaction, reading a consistent point-in-time view without blocking `INSERT`/`UPDATE`/`DELETE` (it only blocks concurrent `ALTER TABLE`/`DROP TABLE`).",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "Why should you use `-Fc` (custom format) instead of plain text `-Fp` with `pg_dump`?",
        answer: "`-Fc` compresses data automatically, supports selective single-table restores (`-t`), and enables multi-threaded `pg_restore -j`.",
      },
    ],
  }),
];
