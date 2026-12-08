import { makeSqlTopic } from "./helper.js";

const MOD = "8. Database Objects";

export const sqlModule08DatabaseObjects = [
  makeSqlTopic({
    num: 87,
    slug: "views",
    module: MOD,
    title: "Views",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["views", "abstraction", "security"],
    simpleAnalogy:
      "A View is a saved bookmark for a `SELECT` query—every time you open it, it runs the underlying query live against the real tables without storing duplicate copies of the data.",
    interviewPitch:
      "A View is a virtual table defined by a saved `SELECT` query. It stores zero data (except metadata) and re-executes dynamically when queried, providing query simplification, backwards-compatible refactoring, and column/row-level security (`WITH CHECK OPTION` / `security_invoker = true` in PG 15+).",
    definition:
      "A View is a named, stored `SELECT` query exposed like a virtual table in PostgreSQL.",
    whyItMatters:
      "Hides complex multi-table joins behind clean interfaces and restricts sensitive columns (like `password_hash`) from reporting users.",
    flowSteps: [
      "Create via `CREATE OR REPLACE VIEW v_name AS SELECT ...`",
      "PostgreSQL stores query definition in `pg_views` (no row storage)",
      "Querying the view merges its definition into caller's SQL plan",
      "Simple 1-table views are even updatable (INSERT/UPDATE/DELETE)!",
    ],
    code: `CREATE OR REPLACE VIEW active_employees AS
SELECT emp_id, full_name, department, salary
FROM employees
WHERE salary > 0;

-- Query it just like a regular table
SELECT department, COUNT(*) FROM active_employees GROUP BY department;`,
    expectedOutput: `CREATE VIEW
 department  | count
-------------+-------
 Engineering |     2
 Product     |     1`,
    codeWalkthrough: [
      "`CREATE OR REPLACE VIEW` updates the view's query without dropping grants—as long as column names/types stay compatible.",
      "PostgreSQL 15+ supports `WITH (security_invoker = true)` so views enforce the caller's Row-Level Security (RLS) instead of the view owner's.",
    ],
    practicalUseCases: [
      "Exposing sanitized public user columns without `email` or `password_hash`.",
      "Keeping legacy queries working after splitting or renaming underlying tables.",
    ],
    commonMistakes: [
      "Assuming a View speeds up a slow query (standard Views re-run the underlying query every time; use Materialized Views or indexes to cache results!).",
      "Stacking views on top of views 5 levels deep, hiding expensive joins from callers.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a view `engineering_staff` showing `emp_id`, `full_name`, and `salary` for the `'Engineering'` department.",
        solution: `CREATE OR REPLACE VIEW engineering_staff AS\nSELECT emp_id, full_name, salary\nFROM employees\nWHERE department = 'Engineering';`,
      },
      {
        difficulty: "Intermediate",
        question: "Create an updatable view `high_paid_eng` with `WITH CHECK OPTION` so updates through the view cannot drop salary below `80000`.",
        solution: `CREATE OR REPLACE VIEW high_paid_eng AS\nSELECT emp_id, full_name, department, salary\nFROM employees\nWHERE department = 'Engineering' AND salary >= 80000\nWITH CHECK OPTION;`,
      },
      {
        difficulty: "Advanced",
        question: "Create a view `public_users` using PostgreSQL 15+ `WITH (security_invoker = true)` exposing only `(id, display_name)`.",
        solution: `CREATE OR REPLACE VIEW public_users\nWITH (security_invoker = true) AS\nSELECT id, display_name FROM users;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Does a standard SQL View store data on disk?",
        answer: "No—only its query definition is stored. Data is fetched fresh from the underlying tables whenever the view is queried.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "When is a View updatable in PostgreSQL (allowing `INSERT`/`UPDATE`/`DELETE` through the view)?",
        answer:
          "When it selects from a single base table without `GROUP BY`, `HAVING`, `DISTINCT`, `LIMIT`, window functions, or set operations.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "What does `WITH CHECK OPTION` do on a View?",
        answer:
          "It prevents `INSERT` or `UPDATE` statements executed through the view from writing rows that would violate the view's own `WHERE` condition.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a command to safely drop a view named `engineering_staff`.",
        answer: "DROP VIEW IF EXISTS engineering_staff;",
      },
    ],
  }),

  makeSqlTopic({
    num: 88,
    slug: "materialized-views",
    module: MOD,
    title: "Materialized Views",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["views", "materialized-views", "caching", "concurrently"],
    simpleAnalogy:
      "A regular View is cooking a meal fresh every time a customer orders. A Materialized View pre-cooks a huge tray every hour and keeps it warm—serving reads in 1 millisecond until the next refresh!",
    interviewPitch:
      "A Materialized View stores the physical query result on disk like a table and can even be **indexed**. Reads are blazingly fast, though data is stale until refreshed via `REFRESH MATERIALIZED VIEW`. Creating a `UNIQUE` index on it allows `REFRESH MATERIALIZED VIEW CONCURRENTLY` without blocking live reads!",
    definition:
      "A Materialized View is a database object that caches the computed result set of a query on disk for fast reads, updated explicitly via `REFRESH MATERIALIZED VIEW`.",
    whyItMatters:
      "Accelerates heavy multi-million-row analytics dashboards from 10+ seconds down to sub-millisecond reads.",
    flowSteps: [
      "Create: `CREATE MATERIALIZED VIEW mv_name AS SELECT ...`",
      "Add indexes (including a UNIQUE index for concurrent refreshes!)",
      "Reads hit cached disk pages instantaneously",
      "Refresh periodically via cron/worker: `REFRESH MATERIALIZED VIEW CONCURRENTLY mv_name`",
    ],
    code: `CREATE MATERIALIZED VIEW mv_monthly_sales AS
SELECT
  DATE_TRUNC('month', order_date)::DATE AS month,
  COUNT(*) AS order_count,
  SUM(total) AS total_revenue
FROM orders
GROUP BY 1;

-- Unique index enables non-blocking concurrent refreshes!
CREATE UNIQUE INDEX idx_mv_monthly_sales_month ON mv_monthly_sales (month);

-- Refresh without locking out readers
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_monthly_sales;`,
    expectedOutput: `SELECT 12
CREATE INDEX
REFRESH MATERIALIZED VIEW`,
    codeWalkthrough: [
      "Plain `REFRESH MATERIALIZED VIEW` acquires an `ACCESS EXCLUSIVE` lock, blocking all `SELECT`s during the rebuild!",
      "`REFRESH MATERIALIZED VIEW CONCURRENTLY` diffs old vs. new rows using the required `UNIQUE` index, allowing reads to continue smoothly.",
    ],
    practicalUseCases: [
      "Executive BI dashboards & leaderboard rankings refreshed every 5–15 minutes.",
      "Pre-joining complex search/catalog views with custom GIN indexes.",
    ],
    commonMistakes: [
      "Running `REFRESH MATERIALIZED VIEW CONCURRENTLY` without first creating a `UNIQUE` index on the materialized view (throws an error).",
      "Using Materialized Views for real-time balances or inventory where even 1 second of staleness is unacceptable.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a Materialized View `mv_dept_stats` storing `department`, `COUNT(*) AS headcount`, and `AVG(salary) AS avg_salary`.",
        solution: `CREATE MATERIALIZED VIEW mv_dept_stats AS\nSELECT department, COUNT(*) AS headcount, ROUND(AVG(salary), 2) AS avg_salary\nFROM employees\nGROUP BY department;`,
      },
      {
        difficulty: "Intermediate",
        question: "Add the required unique index on `mv_dept_stats(department)` and refresh it concurrently.",
        solution: `CREATE UNIQUE INDEX idx_mv_dept_stats ON mv_dept_stats (department);\nREFRESH MATERIALIZED VIEW CONCURRENTLY mv_dept_stats;`,
      },
      {
        difficulty: "Advanced",
        question: "Create a Materialized View `mv_heavy` using `WITH NO DATA` (so creation returns instantly during deployment), then populate it afterwards.",
        solution: `CREATE MATERIALIZED VIEW mv_heavy AS SELECT * FROM orders WITH NO DATA;\nREFRESH MATERIALIZED VIEW mv_heavy;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between a standard View and a Materialized View?",
        answer:
          "A standard View executes its underlying query dynamically on every read and stores no rows. A Materialized View caches the query result physically on disk, supports its own indexes, and updates only when `REFRESH MATERIALIZED VIEW` is run.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "What is the requirement to run `REFRESH MATERIALIZED VIEW CONCURRENTLY` in PostgreSQL, and why does it matter?",
        answer:
          "The materialized view must have at least one `UNIQUE` index (covering all rows without `WHERE` on the index). Without `CONCURRENTLY`, PostgreSQL blocks all concurrent `SELECT` queries until the refresh finishes.",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "What does `WITH NO DATA` do when creating a Materialized View?",
        answer:
          "It creates the materialized view metadata immediately without running the expensive initial query—queries against it fail until the first `REFRESH MATERIALIZED VIEW` runs.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a command to refresh `mv_daily_kpis` without blocking readers.",
        answer: "REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_kpis;",
      },
    ],
  }),

  makeSqlTopic({
    num: 89,
    slug: "indexes",
    module: MOD,
    title: "Indexes",
    difficulty: "Intermediate",
    readTime: "6 min",
    tags: ["indexes", "b-tree", "performance", "concurrently"],
    simpleAnalogy:
      "Finding a topic in a 1,000-page textbook without an index requires reading every page (`Sequential Scan`). Flipping to the alphabetical Index at the back jumps straight to page 412 (`Index Scan`) in milliseconds!",
    interviewPitch:
      "An Index is a secondary data structure (B-tree by default in PostgreSQL) storing sorted keys + heap tuple pointers (`ctid`) so PostgreSQL can locate matching rows in O(log N) instead of O(N) full-table scans. Indexes accelerate `SELECT`/`WHERE`/`JOIN`/`ORDER BY`, at the cost of extra disk space and slightly slower `INSERT`/`UPDATE`/`DELETE`. Always use `CREATE INDEX CONCURRENTLY` on live production tables!",
    definition:
      "An Index is an auxiliary lookup structure maintained by PostgreSQL alongside a table to speed up data retrieval, sorting, and uniqueness enforcement.",
    whyItMatters:
      "The difference between a 5-second timeout and a 2-millisecond query—knowing when and how to index is core backend engineering.",
    flowSteps: [
      "Identify slow queries (WHERE, JOIN FKs, ORDER BY)",
      "Run `CREATE INDEX CONCURRENTLY idx_name ON table (col)` in production",
      "Planner chooses Index Scan, Bitmap Index Scan, or Index-Only Scan",
      "Every INSERT/UPDATE/DELETE also updates affected indexes",
    ],
    code: `-- Standard B-tree index (non-blocking creation in production!)
CREATE INDEX CONCURRENTLY idx_orders_customer_date
  ON orders (customer_id, order_date DESC);

-- Covering index (enables ultra-fast Index-Only Scan!)
CREATE INDEX CONCURRENTLY idx_users_email_cover
  ON users (email) INCLUDE (full_name, role);`,
    expectedOutput: `CREATE INDEX
CREATE INDEX`,
    codeWalkthrough: [
      "Plain `CREATE INDEX` blocks all writes (`INSERT`/`UPDATE`/`DELETE`) while scanning the table; `CREATE INDEX CONCURRENTLY` allows reads and writes concurrently!",
      "`INCLUDE (cols)` creates a Covering Index so PostgreSQL can answer `SELECT full_name, role FROM users WHERE email = ?` directly from the index without touching the main table heap (Index-Only Scan).",
    ],
    practicalUseCases: [
      "Indexing Foreign Keys (`orders(customer_id)`), lookup keys (`users(email)`), and feed sort keys (`posts(created_at DESC)`).",
      "Eliminating heap fetches with `INCLUDE` covering indexes.",
    ],
    commonMistakes: [
      "Running `CREATE INDEX` without `CONCURRENTLY` on a busy live production table (freezes all writes!).",
      "Over-indexing every single column, tanking `INSERT`/`UPDATE` write throughput and bloating disk/RAM.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create an index named `idx_orders_status` on `orders(status)`.",
        solution: `CREATE INDEX idx_orders_status ON orders (status);`,
      },
      {
        difficulty: "Intermediate",
        question: "Create a non-blocking production index on `orders(customer_id, created_at DESC)`.",
        solution: `CREATE INDEX CONCURRENTLY idx_orders_cust_created ON orders (customer_id, created_at DESC);`,
      },
      {
        difficulty: "Advanced",
        question: "Create a covering index on `products(sku)` including `name` and `price` so `SELECT name, price FROM products WHERE sku = $1` runs as an Index-Only Scan.",
        solution: `CREATE INDEX CONCURRENTLY idx_products_sku_cover ON products (sku) INCLUDE (name, price);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What are the tradeoffs of adding an index to a table?",
        answer:
          "Pros: drastically faster `SELECT`, `WHERE`, `JOIN`, `ORDER BY`, and `MIN/MAX`. Cons: extra disk & memory consumption, and slower writes (`INSERT`, `UPDATE`, `DELETE`) since every index must also be updated.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why should you always use `CREATE INDEX CONCURRENTLY` in production, and what is its one limitation?",
        answer:
          "Regular `CREATE INDEX` acquires a `SHARE` lock that blocks all writes (`INSERT`/`UPDATE`/`DELETE`). `CONCURRENTLY` builds the index without blocking writes—its limitation is it takes two table scans and cannot run inside a `BEGIN ... COMMIT` transaction block.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is an `Index Scan` vs. an `Index-Only Scan` in PostgreSQL?",
        answer:
          "`Index Scan` finds matching pointers in the index and then fetches the full row from the table heap (visibility + extra columns). `Index-Only Scan` retrieves all needed columns straight from the index itself (aided by `INCLUDE` and the Visibility Map).",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a command to safely drop an index named `idx_orders_status` without blocking reads or writes.",
        answer: "DROP INDEX CONCURRENTLY IF EXISTS idx_orders_status;",
      },
    ],
  }),

  makeSqlTopic({
    num: 90,
    slug: "unique-index",
    module: MOD,
    title: "Unique Index",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["indexes", "unique-index", "expression-index"],
    simpleAnalogy:
      "A Unique Index is a super-fast phonebook that ALSO slams the brakes if anyone tries to register a duplicate phone number or email address.",
    interviewPitch:
      "A Unique Index enforces uniqueness across all indexed keys while speeding up lookups. In PostgreSQL, `CREATE UNIQUE INDEX` is strictly more flexible than a `UNIQUE` table constraint because it supports **expressions** (`LOWER(email)`) and **partial `WHERE` filters** (`WHERE deleted_at IS NULL`)!",
    definition:
      "A Unique Index is a B-tree index structure guaranteeing that no two indexed entries contain identical key values.",
    whyItMatters:
      "Unlocks real-world business rules impossible with plain `UNIQUE` constraints—like unique active emails for soft-deleted users or case-insensitive uniqueness.",
    flowSteps: [
      "Create via `CREATE UNIQUE INDEX uq_name ON tbl (expr)`",
      "Optionally add `WHERE` clause (partial unique index)",
      "Only B-tree indexes can be declared UNIQUE in PostgreSQL",
      "Enforces uniqueness atomically under concurrent writes",
    ],
    code: `-- Case-insensitive unique email
CREATE UNIQUE INDEX uq_users_lower_email ON users (LOWER(email));

-- Partial unique index: only ONE active primary address per user!
CREATE UNIQUE INDEX uq_user_primary_addr
  ON addresses (user_id)
  WHERE is_primary = TRUE;`,
    expectedOutput: `CREATE INDEX
CREATE INDEX`,
    codeWalkthrough: [
      "A plain `UNIQUE (user_id, is_primary)` constraint would block a user from having *two* secondary (`FALSE`) addresses! A partial unique index `WHERE is_primary = TRUE` allows unlimited `FALSE` addresses and strictly 1 `TRUE` address!",
      "A unique index on `LOWER(email)` prevents both `'Bob@x.com'` and `'bob@x.com'` from existing simultaneously.",
    ],
    practicalUseCases: [
      "Soft-delete uniqueness: `CREATE UNIQUE INDEX uq_active_email ON users (email) WHERE deleted_at IS NULL`.",
      "Allowing only 1 active subscription or 1 default card per user.",
    ],
    commonMistakes: [
      "Trying to build a Unique Hash or GIN index (PostgreSQL only supports `UNIQUE` on B-tree indexes).",
      "Forgetting `LOWER(email)` in `ON CONFLICT (LOWER(email))` when upserting against an expression unique index!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a unique index `uq_products_sku` on `products(sku)`.",
        solution: `CREATE UNIQUE INDEX uq_products_sku ON products (sku);`,
      },
      {
        difficulty: "Intermediate",
        question: "Create a partial unique index ensuring an employee can have only ONE active (`ended_at IS NULL`) role assignment per `dept_id`.",
        solution: `CREATE UNIQUE INDEX uq_active_dept_assignment\n  ON assignments (emp_id, dept_id)\n  WHERE ended_at IS NULL;`,
      },
      {
        difficulty: "Advanced",
        question: "Create a unique index on `users(phone)` treating multiple `NULL`s as duplicates (`NULLS NOT DISTINCT`, PG 15+).",
        solution: `CREATE UNIQUE INDEX uq_users_phone_nnd ON users (phone) NULLS NOT DISTINCT;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What can `CREATE UNIQUE INDEX` do in PostgreSQL that an inline `UNIQUE` constraint cannot?",
        answer:
          "`CREATE UNIQUE INDEX` supports **expressions** (like `LOWER(email)`) and **partial `WHERE` clauses** (like `WHERE deleted_at IS NULL`). It can also be built `CONCURRENTLY` first and attached via `ADD CONSTRAINT ... USING INDEX`!",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Your `users` table uses soft deletes (`deleted_at`), and a deleted user wants to sign up again with the same `email`. How do you enforce unique active emails?",
        answer:
          "Drop the plain `UNIQUE(email)` constraint and replace it with `CREATE UNIQUE INDEX uq_active_email ON users (LOWER(email)) WHERE deleted_at IS NULL;`.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Which PostgreSQL index types support `UNIQUE`?",
        answer: "Only B-tree indexes support `UNIQUE`.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a unique index allowing a user to have unlimited `is_default = FALSE` payment methods, but at most ONE `is_default = TRUE` payment method.",
        answer: "CREATE UNIQUE INDEX uq_default_payment ON payment_methods (user_id) WHERE is_default = TRUE;",
      },
    ],
  }),

  makeSqlTopic({
    num: 91,
    slug: "composite-index",
    module: MOD,
    title: "Composite Index",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["indexes", "composite-index", "leftmost-prefix"],
    simpleAnalogy:
      "A phonebook sorted by `(LastName, FirstName)` lets you instantly find 'all Mehtas' OR 'Aarav Mehta'—but it's useless if you ONLY know FirstName = 'Aarav' and have to flip through every last name!",
    interviewPitch:
      "A Composite (Multi-Column) Index indexes `(col1, col2, ...)` in lexicographical order. **Column order is critical**: follow the **Equality first, Range/Sort second** rule and put the most selective/leading predicates on the left so the Leftmost Prefix Rule applies.",
    definition:
      "A Composite Index is a single B-tree index built on two or more columns of a table in a specific ordered sequence.",
    whyItMatters:
      "Turns multi-condition `WHERE a = ? AND b > ? ORDER BY c` queries from slow index intersections into a single instant range scan.",
    flowSteps: [
      "Order columns: Equality (`=`) columns BEFORE Range (`>`, `<`, `BETWEEN`) or `ORDER BY` columns",
      "Leftmost Prefix Rule: index on `(a, b, c)` accelerates `(a)`, `(a, b)`, and `(a, b, c)`",
      "Avoid redundant separate index on `(a)` alone if `(a, b)` already exists!",
    ],
    code: `-- Query: WHERE tenant_id = $1 AND status = 'paid' AND created_at >= $2 ORDER BY created_at DESC
-- Equality columns (tenant_id, status) MUST come before range/sort column (created_at)!
CREATE INDEX CONCURRENTLY idx_orders_tenant_status_date
  ON orders (tenant_id, status, created_at DESC);`,
    expectedOutput: `CREATE INDEX`,
    codeWalkthrough: [
      "If you placed `created_at` first `(created_at, tenant_id)`, a range `created_at >= '2026-11-01'` stops the B-tree from narrowing cleanly on `tenant_id`!",
      "Because `tenant_id` is leading, you do NOT need a separate index on `(tenant_id)` alone.",
    ],
    practicalUseCases: [
      "Multi-tenant SaaS queries (`WHERE org_id = ? AND deleted_at IS NULL ORDER BY created_at DESC`).",
      "User inbox feeds (`WHERE recipient_id = ? AND is_read = FALSE ORDER BY sent_at DESC`).",
    ],
    commonMistakes: [
      "Putting the range column (`created_at`) *before* the equality column (`user_id`).",
      "Creating three separate single-column indexes `(a)`, `(b)`, `(c)` instead of one well-ordered composite index `(a, b, c)`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a composite index on `employees(department, salary DESC)`.",
        solution: `CREATE INDEX idx_emp_dept_sal ON employees (department, salary DESC);`,
      },
      {
        difficulty: "Intermediate",
        question: "Design the optimal composite index for `SELECT * FROM tickets WHERE project_id = $1 AND status = 'open' AND priority > 2`.",
        solution: `CREATE INDEX CONCURRENTLY idx_tickets_proj_status_prio ON tickets (project_id, status, priority);`,
      },
      {
        difficulty: "Advanced",
        question: "Identify which of these queries can efficiently use `idx (a, b, c)`: (1) `WHERE a=1`, (2) `WHERE b=2`, (3) `WHERE a=1 AND c=3`, (4) `WHERE a=1 AND b=2 ORDER BY c`.",
        solution: `-- (1) Yes (leading prefix a)\n-- (2) No (skips leading column a)\n-- (3) Partial (uses a, then filters c in index/heap; PG 18 skip-scan or bitmap)\n-- (4) Yes! Equality on (a, b) + sorted c directly from index`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "What is the Leftmost Prefix Rule for composite B-tree indexes?",
        answer:
          "An index on `(a, b, c)` is sorted primarily by `a`, then `b`, then `c`. Therefore it directly serves lookups on `(a)`, `(a, b)`, and `(a, b, c)`—not lookups starting at `b` or `c` alone.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Your query is `WHERE user_id = 42 AND created_at > '2026-01-01'`. Should your index be `(created_at, user_id)` or `(user_id, created_at)`?",
        answer:
          "`(user_id, created_at)`! Always place equality (`=`) columns before range (`>`, `<`, `BETWEEN`) columns so PostgreSQL narrows down to `user_id = 42` and scans a single contiguous slice of `created_at`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "If you already have an index on `(a, b)`, do you still need a separate index on `(a)`?",
        answer: "Usually no—the composite index `(a, b)` already handles `WHERE a = ?` queries (unless `(a, b)` is vastly wider and hurts cache efficiency).",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write the best index for `SELECT id, total FROM invoices WHERE org_id = $1 AND due_date < CURRENT_DATE ORDER BY due_date`.",
        answer: "CREATE INDEX idx_inv_org_due ON invoices (org_id, due_date) INCLUDE (total);",
      },
    ],
  }),

  makeSqlTopic({
    num: 92,
    slug: "partial-index",
    module: MOD,
    title: "Partial Index",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["indexes", "partial-index", "postgresql"],
    simpleAnalogy:
      "If 99% of your orders are `'completed'` and you only ever alert on the 1% `'pending'` orders, why index all 10 million rows? A Partial Index indexes ONLY `WHERE status = 'pending'`—making it 100× smaller and lightning fast!",
    interviewPitch:
      "A Partial Index is an index built with a `WHERE` clause so it indexes only the subset of rows satisfying that condition. It drastically shrinks index disk/RAM footprint, speeds up writes on non-matching rows, and unlocks unique constraints scoped to active rows (`WHERE deleted_at IS NULL`).",
    definition:
      "A Partial Index is a PostgreSQL index containing entries only for table rows that satisfy a specified `WHERE` predicate.",
    whyItMatters:
      "Keeps hot indexes tiny enough to fit completely in RAM while avoiding index write overhead for archived/completed rows.",
    flowSteps: [
      "Add `WHERE predicate` at the end of `CREATE INDEX`",
      "Only rows matching predicate enter the index",
      "Query `WHERE` MUST imply the index predicate for planner to use it!",
      "Non-matching rows cause ZERO index maintenance overhead on INSERT/UPDATE",
    ],
    code: `-- Tiny index strictly for unprocessed queue jobs (skips millions of 'done' rows)
CREATE INDEX CONCURRENTLY idx_jobs_pending
  ON background_jobs (run_at)
  WHERE status = 'pending';

-- Query MUST include matching predicate to use the partial index:
SELECT id, payload FROM background_jobs
WHERE status = 'pending' AND run_at <= NOW()
ORDER BY run_at LIMIT 10;`,
    expectedOutput: `CREATE INDEX
 id | payload
----+---------
  4 | {...}`,
    codeWalkthrough: [
      "The query planner only uses `idx_jobs_pending` when your query explicitly includes `status = 'pending'` (proving all returned rows belong to the index).",
      "Once a job transitions from `'pending'` to `'done'`, it drops out of this small index, keeping it permanently tiny!",
    ],
    practicalUseCases: [
      "Job queues (`WHERE status IN ('pending', 'retrying')`).",
      "Soft deletes (`WHERE deleted_at IS NULL`).",
      "Skewed flags (`WHERE is_featured = TRUE` or `WHERE is_admin = TRUE`).",
    ],
    commonMistakes: [
      "Forgetting to include the exact matching `WHERE` condition in the `SELECT` query (so PostgreSQL ignores the partial index).",
      "Using non-immutable functions like `NOW()` inside the index's `WHERE` predicate (PostgreSQL rejects mutable functions in index predicates!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a partial index on `orders(created_at)` indexing only rows where `status = 'pending'`.",
        solution: `CREATE INDEX idx_orders_pending_created ON orders (created_at) WHERE status = 'pending';`,
      },
      {
        difficulty: "Intermediate",
        question: "Create a partial unique index ensuring active (`deleted_at IS NULL`) `users` cannot share the same `username`.",
        solution: `CREATE UNIQUE INDEX uq_active_username ON users (LOWER(username)) WHERE deleted_at IS NULL;`,
      },
      {
        difficulty: "Advanced",
        question: "Create a partial index on `invoices(customer_id)` covering only unpaid invoices (`paid_at IS NULL`), and write a matching query that triggers it.",
        solution: `CREATE INDEX idx_unpaid_invoices ON invoices (customer_id) WHERE paid_at IS NULL;\n\nSELECT invoice_id, amount FROM invoices WHERE customer_id = 42 AND paid_at IS NULL;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What is a Partial Index in PostgreSQL?",
        answer: "An index defined with a `WHERE` clause so only rows matching that predicate are stored in the index.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You have a 100-million-row `notifications` table where 99.5% are `is_read = TRUE`, and your app polls unread notifications. What index should you build?",
        answer:
          "`CREATE INDEX CONCURRENTLY idx_unread_notif ON notifications (user_id, created_at DESC) WHERE is_read = FALSE;` — indexes only the 0.5% unread rows!",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why does `CREATE INDEX idx_recent ON orders (id) WHERE created_at > NOW() - INTERVAL '7 days';` fail in PostgreSQL?",
        answer:
          "Because `NOW()` is not `IMMUTABLE`—its return value changes every second, so PostgreSQL cannot guarantee which rows belong in the index over time.",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What happens during an `INSERT` into `orders` with `status = 'completed'` if you have a partial index `WHERE status = 'pending'`?",
        answer: "PostgreSQL skips updating the partial index completely, resulting in zero index-write overhead for completed orders.",
      },
    ],
  }),

  makeSqlTopic({
    num: 93,
    slug: "index-types",
    module: MOD,
    title: "Index Types",
    difficulty: "Intermediate",
    readTime: "6 min",
    tags: ["indexes", "btree", "gin", "gist", "brin", "hash"],
    simpleAnalogy:
      "B-tree is a sorted dictionary; Hash is an exact locker key; GIN is the index at the back of a book pointing words/tags to pages; BRIN is a chapter-summary bookmark for huge append-only logs!",
    interviewPitch:
      "PostgreSQL supports specialized index engines beyond the default **B-tree** (`=`, `<`, `>`, `ORDER BY`): **GIN** (inverted index for `JSONB`, `ARRAY`, Full-Text Search, `pg_trgm`), **GiST** (geo/spatial & overlapping ranges), **BRIN** (tiny Block Range Index for huge time-ordered append-only tables), and **Hash** (exact `=` only).",
    definition:
      "PostgreSQL Index Types are distinct access-method algorithms (`btree`, `hash`, `gin`, `gist`, `spgist`, `brin`) optimized for different data types and query operators.",
    whyItMatters:
      "A standard B-tree cannot search inside `JSONB` keys, `TEXT[]` arrays, `tsvector` text, or PostGIS coordinates—picking the right index type solves otherwise impossible performance bottlenecks.",
    flowSteps: [
      "B-tree (Default): =, <, <=, >, >=, BETWEEN, IN, prefix LIKE, sorting",
      "GIN: JSONB (`@>`), Arrays (`@>`, `&&`), Full-Text (`@@`), Trigrams (`ILIKE '%x%'`)",
      "GiST: Geometry/PostGIS, Range overlaps (`&&`), Exclusion constraints",
      "BRIN: 100x smaller index on chronologically ordered multi-TB tables",
    ],
    code: `-- 1. B-tree (default): equality, ranges, sorting
CREATE INDEX idx_emp_salary ON employees (salary);

-- 2. GIN: fast JSONB containment (@>) & array searches
CREATE INDEX idx_events_payload_gin ON events USING GIN (payload);

-- 3. BRIN: tiny index on huge append-only timestamp logs
CREATE INDEX idx_logs_created_brin ON audit_logs USING BRIN (created_at);`,
    expectedOutput: `CREATE INDEX
CREATE INDEX
CREATE INDEX`,
    codeWalkthrough: [
      "GIN builds an inverted index mapping every key/value or element inside `JSONB`/`ARRAY` to row pointers—awesome for reads, slightly slower on heavy bulk inserts.",
      "BRIN stores only the `(min, max)` value per 128-page disk block—taking kilobytes instead of gigabytes on billion-row time-series tables!",
    ],
    practicalUseCases: [
      "GIN for `WHERE metadata @> '{\"plan\": \"pro\"}'` or `WHERE tags @> ARRAY['sql']`.",
      "GiST for `EXCLUDE USING GIST` preventing double-booked hotel rooms/meeting slots!",
      "BRIN for 1B+ row IoT / clickstream tables ordered by `created_at`.",
    ],
    commonMistakes: [
      "Creating a default B-tree index on a `JSONB` column and wondering why `payload @> '{\"a\": 1}'` still runs a Sequential Scan (requires `USING GIN`).",
      "Using BRIN on randomly ordered columns like `email` or `UUID` (useless because every block's min..max spans everything!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a GIN index on `articles(tags)` where `tags` is a `TEXT[]` column.",
        solution: `CREATE INDEX idx_articles_tags_gin ON articles USING GIN (tags);`,
      },
      {
        difficulty: "Intermediate",
        question: "Create a BRIN index on a 500-million-row append-only table `sensor_events(recorded_at)`.",
        solution: `CREATE INDEX idx_sensor_recorded_brin ON sensor_events USING BRIN (recorded_at);`,
      },
      {
        difficulty: "Advanced",
        question: "Create a `GiST` exclusion constraint on `room_bookings(room_id, during TSTZRANGE)` preventing overlapping time ranges for the same room (requires `btree_gist`).",
        solution: `CREATE EXTENSION IF NOT EXISTS btree_gist;\nALTER TABLE room_bookings\n  ADD CONSTRAINT no_double_booking\n  EXCLUDE USING GIST (room_id WITH =, during WITH &&);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What is PostgreSQL's default index type when `USING` is omitted?",
        answer: "B-tree (`USING btree`).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare **GIN** vs **BRIN** vs **B-tree** indexes.",
        answer:
          "**B-tree** handles scalar `=`, ranges, and sorting. **GIN** indexes composite/multi-value data (`JSONB`, arrays, full-text). **BRIN** stores tiny `(min, max)` summaries per physical page range—ideal for massive physically ordered append-only time-series tables.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You have a 1-terabyte `logs` table inserted strictly chronologically by `created_at`. A B-tree index on `created_at` takes 30 GB. How can you cut index size by >99%?",
        answer:
          "Replace the B-tree with `CREATE INDEX idx_logs_ts_brin ON logs USING BRIN (created_at);`—typically just a few megabytes while still skipping 99% of disk blocks!",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a GIN index on `products(attrs JSONB)` optimized for `@>` containment queries (`jsonb_path_ops`).",
        answer: "CREATE INDEX idx_products_attrs ON products USING GIN (attrs jsonb_path_ops);",
      },
    ],
  }),

  makeSqlTopic({
    num: 94,
    slug: "sequences",
    module: MOD,
    title: "Sequences",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["sequences", "nextval", "currval"],
    simpleAnalogy:
      "A Sequence is the deli counter ticket dispenser: every pull (`nextval`) guarantees a strictly unique number even if 50 threads pull simultaneously—and if someone throws their ticket away (`ROLLBACK`), that number isn't reused!",
    interviewPitch:
      "A Sequence is an atomic, non-transactional integer generator object (`CREATE SEQUENCE`). Calls to `nextval()` are lock-free and never rolled back on `ROLLBACK`, which prevents concurrency bottlenecks—meaning auto-increment IDs can intentionally have gaps after rolled-back inserts or server restarts.",
    definition:
      "A Sequence is a specialized single-row database object that generates unique sequential integer numbers safely across concurrent sessions.",
    whyItMatters:
      "Explains why PostgreSQL IDs sometimes skip numbers (`1, 2, 4`) and lets you create custom invoice/ticket numbering schemes.",
    flowSteps: [
      "Create: `CREATE SEQUENCE seq_name START 1000 INCREMENT 1`",
      "`nextval('seq_name')` advances and returns next value atomically",
      "`currval('seq_name')` returns last value fetched in *your* session",
      "`setval('seq_name', max_id)` syncs sequence after manual data imports",
    ],
    code: `CREATE SEQUENCE invoice_seq START 1000 INCREMENT 1;

SELECT nextval('invoice_seq') AS first_num,
       nextval('invoice_seq') AS second_num,
       currval('invoice_seq') AS current_in_session;`,
    expectedOutput: ` first_num | second_num | current_in_session
-----------+------------+--------------------
      1000 |       1001 |               1001`,
    codeWalkthrough: [
      "Sequences are **non-transactional** by design—if `INSERT` allocates `id = 5` and then rolls back, `5` is permanently skipped so other sessions don't block waiting for your transaction!",
      "After bulk importing rows with explicit IDs, reset the sequence with `SELECT setval(pg_get_serial_sequence('orders', 'order_id'), COALESCE(MAX(order_id), 1)) FROM orders;`.",
    ],
    practicalUseCases: [
      "Generating shared unique IDs across multiple tables.",
      "Custom formatted ticket numbers (`'INV-' || nextval('invoice_seq')`).",
    ],
    commonMistakes: [
      "Expecting gap-free sequential numbers (like legal invoice numbers) from a Sequence or Identity column—use a serialized counter table if zero gaps are legally mandated.",
      "Forgetting to call `setval()` after manually restoring/inserting explicit primary key IDs, causing `duplicate key` errors on the next insert!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a sequence `ticket_seq` starting at `500` and incrementing by `10`.",
        solution: `CREATE SEQUENCE ticket_seq START WITH 500 INCREMENT BY 10;`,
      },
      {
        difficulty: "Intermediate",
        question: "Use `ticket_seq` as the default for an `order_code` string like `'TKT-500'` in a `support_cases` table.",
        solution: `CREATE TABLE support_cases (\n  case_code TEXT PRIMARY KEY DEFAULT ('TKT-' || nextval('ticket_seq'))\n);`,
      },
      {
        difficulty: "Advanced",
        question: "Sync the underlying sequence of `employees(emp_id)` to the current `MAX(emp_id)` after a manual CSV import.",
        solution: `SELECT setval(pg_get_serial_sequence('employees', 'emp_id'), COALESCE(MAX(emp_id), 1)) FROM employees;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why can an `IDENTITY` or `SERIAL` Primary Key have gaps like `1, 2, 5` in PostgreSQL?",
        answer:
          "Because underlying `SEQUENCE` calls (`nextval`) are non-transactional for maximum concurrency! Rolled-back inserts, `ON CONFLICT DO NOTHING` skips, or cached sequence numbers lost on a crash all leave harmless gaps.",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `currval('seq')` and `SELECT last_value FROM seq`?",
        answer:
          "`currval('seq')` safely returns the most recent value generated in **your current session** (requiring `nextval` first). Querying `last_value` directly returns the global state across all sessions (unsafe for determining the ID you just inserted!).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "After importing 1,000 rows with explicit `id`s via `COPY`, new `INSERT`s fail with `duplicate key value violates unique constraint`. Why?",
        answer:
          "Explicitly supplied `id`s didn't advance the sequence! Reset it with `SELECT setval(pg_get_serial_sequence('tbl', 'id'), MAX(id)) FROM tbl;`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to fetch the next value from sequence `order_num_seq`.",
        answer: "SELECT nextval('order_num_seq');",
      },
    ],
  }),

  makeSqlTopic({
    num: 95,
    slug: "identity-columns",
    module: MOD,
    title: "Identity Columns",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["identity", "serial", "ddl", "primary-key"],
    simpleAnalogy:
      "Identity Columns are PostgreSQL's clean, SQL-standard version of `SERIAL`—auto-generating IDs behind the scenes without exposing messy sequence permission headaches.",
    interviewPitch:
      "Introduced in PostgreSQL 10, `GENERATED ALWAYS AS IDENTITY` and `GENERATED BY DEFAULT AS IDENTITY` are the ANSI SQL standard replacements for legacy `SERIAL`/`BIGSERIAL`. `ALWAYS` rejects accidental manual ID inserts unless `OVERRIDING SYSTEM VALUE` is passed, while `BY DEFAULT` allows manual ID overrides automatically.",
    definition:
      "An Identity Column is a table column bound to an internal sequence that automatically generates unique sequential values on `INSERT`.",
    whyItMatters:
      "Recommended by the PostgreSQL core team over `SERIAL` for clean permissions, `CREATE TABLE ... LIKE` copying, and safety against accidental ID collisions.",
    flowSteps: [
      "`GENERATED ALWAYS AS IDENTITY`: DB generates ID; manual ID requires `OVERRIDING SYSTEM VALUE`",
      "`GENERATED BY DEFAULT AS IDENTITY`: DB generates ID if omitted; manual ID allowed seamlessly",
      "Backwards-compatible with sequence options (`START WITH 1000 INCREMENT BY 1`)",
    ],
    code: `CREATE TABLE invoices (
  invoice_id BIGINT GENERATED ALWAYS AS IDENTITY (START WITH 1000) PRIMARY KEY,
  customer_id BIGINT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL
);

-- Normal insert (auto-generates 1000)
INSERT INTO invoices (customer_id, amount) VALUES (1, 250.00) RETURNING *;

-- Explicit ID override when strictly needed:
INSERT INTO invoices (invoice_id, customer_id, amount)
OVERRIDING SYSTEM VALUE
VALUES (999, 1, 100.00);`,
    expectedOutput: `CREATE TABLE
 invoice_id | customer_id | amount
------------+-------------+--------
       1000 |           1 | 250.00
INSERT 0 1`,
    codeWalkthrough: [
      "Prefer `BIGINT GENERATED ALWAYS AS IDENTITY` for new production tables (never run out of 32-bit `INT` space at 2.1B rows).",
      "With `SERIAL`, dropping `DEFAULT` leaves an orphan sequence or requires manual `GRANT USAGE ON SEQUENCE`; Identity handles permissions automatically.",
    ],
    practicalUseCases: [
      "Primary keys on every core application table.",
      "Migrating `SERIAL` columns cleanly to modern Identity columns.",
    ],
    commonMistakes: [
      "Still writing `SERIAL` in new PostgreSQL 14–17 projects instead of `GENERATED ALWAYS AS IDENTITY`.",
      "Using 32-bit `INT` instead of `BIGINT` on high-churn tables.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a `payments` table with `payment_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY`.",
        solution: `CREATE TABLE payments (\n  payment_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  amount NUMERIC(10, 2) NOT NULL\n);`,
      },
      {
        difficulty: "Intermediate",
        question: "Create a `tickets` table with an identity column starting at `10000` using `GENERATED BY DEFAULT AS IDENTITY`.",
        solution: `CREATE TABLE tickets (\n  ticket_id BIGINT GENERATED BY DEFAULT AS IDENTITY (START WITH 10000) PRIMARY KEY,\n  title TEXT NOT NULL\n);`,
      },
      {
        difficulty: "Advanced",
        question: "Reset/restart an identity column's sequence on `tickets` to start at `20000` using `ALTER TABLE`.",
        solution: `ALTER TABLE tickets ALTER COLUMN ticket_id RESTART WITH 20000;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare `GENERATED ALWAYS AS IDENTITY` vs. `GENERATED BY DEFAULT AS IDENTITY`.",
        answer:
          "`ALWAYS` throws an error if a user tries to supply an explicit ID (unless `OVERRIDING SYSTEM VALUE` is added), preventing accidental sequence drift. `BY DEFAULT` silently accepts explicit IDs (closer to `SERIAL`).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why does PostgreSQL recommend `GENERATED ALWAYS AS IDENTITY` over `SERIAL`?",
        answer:
          "1) ANSI SQL standard; 2) prevents accidental manual ID inserts from desyncing the sequence; 3) automatically inherits table privileges (`GRANT INSERT` works without separate `GRANT USAGE ON SEQUENCE`); 4) `CREATE TABLE ... LIKE` copies identity cleanly.",
      },
      {
        difficulty: "Beginner",
        category: "Scenario",
        question: "How do you insert a specific ID into a `GENERATED ALWAYS AS IDENTITY` column during a data migration?",
        answer: "Add `OVERRIDING SYSTEM VALUE` between the column list and `VALUES (...)`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write an `ALTER TABLE` command to add an auto-increment identity column `id` as PK to table `raw_logs`.",
        answer: "ALTER TABLE raw_logs ADD COLUMN id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY;",
      },
    ],
  }),

  makeSqlTopic({
    num: 96,
    slug: "temporary-tables",
    module: MOD,
    title: "Temporary Tables",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["temp-tables", "etl", "session"],
    simpleAnalogy:
      "A Temporary Table is a whiteboard in your personal study room: nobody else in other sessions can see or touch it, you can index it while crunching numbers, and it auto-erases the moment you leave!",
    interviewPitch:
      "`CREATE TEMP TABLE` creates a session-private table stored in a temporary schema (`pg_temp`), visible only to the creating connection and automatically dropped when the session ends (or at `COMMIT` if `ON COMMIT DROP` is specified). Unlike CTEs, temp tables can hold indexes and be queried across multiple statements.",
    definition:
      "A Temporary Table is a session-scoped (or transaction-scoped) table automatically dropped at session/transaction termination and invisible to all other database sessions.",
    whyItMatters:
      "Ideal for multi-step ETL jobs, staging CSV imports, and breaking apart ultra-heavy reporting queries where creating an index on intermediate results yields 100× speedups.",
    flowSteps: [
      "Create: `CREATE TEMP TABLE tmp_name (...) [ON COMMIT DROP]`",
      "Visible ONLY to your current session (safe from name collisions!)",
      "Can run ANALYZE and CREATE INDEX on temp tables",
      "Automatically dropped on disconnect (or COMMIT if ON COMMIT DROP)",
    ],
    code: `CREATE TEMP TABLE tmp_top_buyers AS
SELECT customer_id, SUM(total) AS spend
FROM orders
GROUP BY customer_id
HAVING SUM(total) > 1000;

CREATE INDEX idx_tmp_cust ON tmp_top_buyers (customer_id);
ANALYZE tmp_top_buyers;

SELECT c.full_name, t.spend
FROM tmp_top_buyers t
JOIN customers c ON t.customer_id = c.customer_id;`,
    expectedOutput: `SELECT 2
CREATE INDEX
ANALYZE
  full_name  |  spend
-------------+---------
 Aarav Mehta | 9500.00`,
    codeWalkthrough: [
      "`ON COMMIT DROP` auto-drops the temp table at the end of the transaction—essential when using connection poolers like PgBouncer in transaction pooling mode!",
      "Always run `ANALYZE tmp_tbl` after loading bulk rows into a temp table because autovacuum does NOT run on temp tables!",
    ],
    practicalUseCases: [
      "Staging `COPY` bulk CSV imports before validating and upserting into production tables.",
      "Multi-step batch reporting where intermediate tables need B-tree indexes.",
    ],
    commonMistakes: [
      "Using session-lifetime temp tables behind PgBouncer `transaction` pooling mode (different queries hit different server backends, causing `relation does not exist`! Use `ON COMMIT DROP` inside a transaction).",
      "Forgetting to run `ANALYZE` on large temp tables, leaving the planner thinking the temp table has 0 rows.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a temporary table `tmp_eng` containing `emp_id, full_name, salary` of `'Engineering'` employees.",
        solution: `CREATE TEMP TABLE tmp_eng AS\nSELECT emp_id, full_name, salary FROM employees WHERE department = 'Engineering';`,
      },
      {
        difficulty: "Intermediate",
        question: "Create a transaction-scoped temporary table `tmp_batch(id INT, val TEXT)` that automatically drops when the transaction commits.",
        solution: `BEGIN;\nCREATE TEMP TABLE tmp_batch (id INT, val TEXT) ON COMMIT DROP;\nINSERT INTO tmp_batch VALUES (1, 'ok');\nCOMMIT; -- tmp_batch is automatically gone now!`,
      },
      {
        difficulty: "Advanced",
        question: "Create a temp table `tmp_orders` that clears its rows on `COMMIT` (`ON COMMIT DELETE ROWS`) while keeping the table structure alive for the session.",
        solution: `CREATE TEMP TABLE tmp_orders (order_id BIGINT, amount NUMERIC) ON COMMIT DELETE ROWS;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "When should you use a Temporary Table instead of a CTE (`WITH`)?",
        answer:
          "Use a CTE for single-query modularity. Use a Temporary Table when multiple separate statements need the intermediate data, or when the intermediate dataset is huge and benefits from `CREATE INDEX` + `ANALYZE`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why does `autovacuum` NOT analyze Temporary Tables in PostgreSQL, and what should you do after populating a large temp table?",
        answer:
          "Temp tables reside in session-local `pg_temp` buffers inaccessible to background autovacuum workers. Manually run `ANALYZE temp_table;` so the query planner gets accurate statistics.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "If Session A and Session B both run `CREATE TEMP TABLE staging (id INT);`, do they collide?",
        answer: "No! Each session gets its own isolated `pg_temp_N` namespace.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a temp table definition that automatically empties all rows on every `COMMIT`.",
        answer: "CREATE TEMP TABLE scratch (id INT) ON COMMIT DELETE ROWS;",
      },
    ],
  }),

  makeSqlTopic({
    num: 97,
    slug: "schemas",
    module: MOD,
    title: "Schemas",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["schemas", "namespaces", "search-path"],
    simpleAnalogy:
      "A Schema is a folder inside your database: you can have both `auth.users` and `analytics.users` inside the same database without name collisions—and `search_path` works like your `$PATH` environment variable telling Postgres which folders to check first!",
    interviewPitch:
      "A Schema is a logical namespace inside a PostgreSQL database containing tables, views, functions, and indexes. By default, objects land in `public` (though PostgreSQL 15+ revoked `CREATE` on `public` from non-owners for security). Tables across schemas in the same database can be joined directly using `schema.table`.",
    definition:
      "A Schema is a named namespace within a PostgreSQL database that groups database objects and governs access permissions cleanly.",
    whyItMatters:
      "Organizes large databases by bounded context (`billing`, `auth`, `reporting`), supports clean permission boundaries, and enables schema-per-tenant multi-tenancy.",
    flowSteps: [
      "Create: `CREATE SCHEMA billing;`",
      "Qualify objects: `billing.invoices`",
      "Inspect/change lookup order via `SHOW search_path;` / `SET search_path`",
      "Grant permissions per schema (`GRANT USAGE ON SCHEMA ...`)",
    ],
    code: `CREATE SCHEMA IF NOT EXISTS billing;

CREATE TABLE billing.invoices (
  invoice_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id BIGINT REFERENCES public.customers(customer_id),
  total NUMERIC(10, 2) NOT NULL
);

-- Inspect active search_path
SHOW search_path;`,
    expectedOutput: `CREATE SCHEMA
CREATE TABLE
   search_path
-----------------
 "$user", public`,
    codeWalkthrough: [
      "Notice `billing.invoices` directly references `public.customers`—schemas inside the same database join and reference each other freely!",
      "To let a role read `billing.invoices`, you must grant BOTH `USAGE ON SCHEMA billing` AND `SELECT ON TABLE billing.invoices`.",
    ],
    practicalUseCases: [
      "Modularizing monolith schemas (`auth.*`, `commerce.*`, `analytics.*`).",
      "Keeping installed extensions isolated in an `extensions` schema.",
    ],
    commonMistakes: [
      "Granting `SELECT ON ALL TABLES IN SCHEMA billing` while forgetting `GRANT USAGE ON SCHEMA billing` (user still gets `permission denied for schema billing`!).",
      "Confusing MySQL's `CREATE SCHEMA` (which is a synonym for `CREATE DATABASE` in MySQL) with PostgreSQL's true namespace Schemas.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a schema named `hr` and a table `hr.leaves(id INT PRIMARY KEY, emp_id INT)` inside it.",
        solution: `CREATE SCHEMA IF NOT EXISTS hr;\nCREATE TABLE hr.leaves (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, emp_id INT NOT NULL);`,
      },
      {
        difficulty: "Intermediate",
        question: "Set the session `search_path` so unqualified table names look in `hr` first, then `public`.",
        solution: `SET search_path TO hr, public;`,
      },
      {
        difficulty: "Advanced",
        question: "Grant role `hr_reader` full read-only access to all existing AND future tables in schema `hr`.",
        solution: `GRANT USAGE ON SCHEMA hr TO hr_reader;\nGRANT SELECT ON ALL TABLES IN SCHEMA hr TO hr_reader;\nALTER DEFAULT PRIVILEGES IN SCHEMA hr GRANT SELECT ON TABLES TO hr_reader;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "How is a PostgreSQL `SCHEMA` different from a `DATABASE`?",
        answer:
          "Connections bind to a single database and cannot natively join across databases. Schemas are namespaces *inside* one database—tables in different schemas (`auth.users`, `billing.invoices`) can be joined and share Foreign Keys directly.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You ran `GRANT SELECT ON hr.employees TO analyst;`, yet `analyst` gets `permission denied for schema hr`. Why?",
        answer: "In PostgreSQL, a role must also have `GRANT USAGE ON SCHEMA hr TO analyst;` to resolve objects inside that schema.",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "What does `search_path` control in PostgreSQL, and what security hardening changed in PostgreSQL 15 regarding `public`?",
        answer:
          "`search_path` defines the order of schemas checked for unqualified table/function names. In PG 15+, non-superusers no longer have `CREATE` privilege on the `public` schema by default to prevent search-path trojan attacks.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a command to move an existing table `logs` from `public` into the `archive` schema.",
        answer: "ALTER TABLE public.logs SET SCHEMA archive;",
      },
    ],
  }),
];
