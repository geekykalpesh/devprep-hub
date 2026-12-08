import { makeSqlTopic } from "./helper.js";

const MOD = "6. Window Functions";

export const sqlModule06WindowFunctions = [
  makeSqlTopic({
    num: 67,
    slug: "introduction-to-window-functions",
    module: MOD,
    title: "Introduction to Window Functions",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["window-functions", "over", "analytics"],
    simpleAnalogy:
      "`GROUP BY` squashes 10 employees into 1 department summary row. A Window Function keeps all 10 employee rows intact and attaches a transparent 'window' showing the department average or rank next to each person!",
    interviewPitch:
      "Window functions perform calculations across a set of table rows related to the current row **without collapsing rows** like `GROUP BY`. Evaluated logically after `WHERE`, `GROUP BY`, and `HAVING` (but before `ORDER BY` and `LIMIT`), they cannot go in `WHERE`—wrap them in a CTE or subquery first (or use `QUALIFY` in engines that support it; PostgreSQL uses a CTE).",
    definition:
      "A window function computes an aggregate, ranking, or positional value over a sliding frame of rows defined by an `OVER (...)` clause while preserving every input row.",
    whyItMatters:
      "Window functions are the #1 differentiator in intermediate-to-senior SQL interviews (ranking, running totals, cohort deltas, top-N per group).",
    flowSteps: [
      "FROM / WHERE / GROUP BY execute first",
      "Window OVER() defines partitions, sorting, and frame",
      "Function calculates value per row without collapsing rows",
      "To filter on a window result, wrap query in a CTE first!",
    ],
    code: `-- Keep every employee row AND show their department's average salary beside it
SELECT
  emp_id,
  full_name,
  department,
  salary,
  ROUND(AVG(salary) OVER (PARTITION BY department), 2) AS dept_avg
FROM employees;`,
    expectedOutput: ` emp_id |  full_name  | department  |  salary  | dept_avg
--------+-------------+-------------+----------+----------
      1 | Aarav Mehta | Engineering | 95000.00 | 83500.00
      3 | Rohan Das   | Engineering | 72000.00 | 83500.00
      2 | Priya Nair  | Product     | 88000.00 | 88000.00`,
    codeWalkthrough: [
      "Notice 3 rows entered and 3 rows exited—zero rows were collapsed!",
      "Standard aggregates (`SUM`, `AVG`, `COUNT`, `MIN`, `MAX`) become window functions the moment you attach `OVER (...)`.",
      "Because `WHERE` runs before window evaluation, you cannot write `WHERE ROW_NUMBER() OVER (...) = 1`—use a CTE!",
    ],
    practicalUseCases: [
      "Comparing each employee's salary to their department average or company total.",
      "Top-N per group, running totals, and period-over-period growth.",
    ],
    commonMistakes: [
      "Putting a window function inside `WHERE` or `HAVING` (PostgreSQL throws `ERROR: window functions are not allowed in WHERE`).",
      "Confusing `GROUP BY` collapsing with `OVER()` non-collapsing behavior.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Select each employee's `full_name`, `salary`, and the company-wide average salary (`AVG(salary) OVER ()`) on every row.",
        solution: `SELECT full_name, salary, ROUND(AVG(salary) OVER (), 2) AS company_avg FROM employees;`,
      },
      {
        difficulty: "Intermediate",
        question: "Show each order's `order_id`, `customer_id`, `total`, and what % of that customer's total spend this order represents.",
        solution: `SELECT order_id, customer_id, total,\n       ROUND(100.0 * total / SUM(total) OVER (PARTITION BY customer_id), 2) AS pct_of_cust\nFROM orders;`,
      },
      {
        difficulty: "Advanced",
        question: "Using a CTE + window function, return all employees who earn more than their department's average salary.",
        solution: `WITH ranked AS (\n  SELECT emp_id, full_name, department, salary,\n         AVG(salary) OVER (PARTITION BY department) AS dept_avg\n  FROM employees\n)\nSELECT emp_id, full_name, department, salary, ROUND(dept_avg, 2) AS dept_avg\nFROM ranked\nWHERE salary > dept_avg;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the fundamental difference between `GROUP BY` and Window Functions (`OVER`)?",
        answer:
          "`GROUP BY` collapses multiple rows into one summary row per group. Window functions keep every individual row intact and append the grouped/ranked calculation onto each row.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why can't you filter a window function directly inside `WHERE` in PostgreSQL?",
        answer:
          "In SQL logical execution order, `WHERE` runs *before* window functions are computed. Wrap the window query in a CTE (`WITH w AS (...)`) and filter in the outer `WHERE`.",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "Name the three categories of SQL Window Functions.",
        answer:
          "1) Ranking (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `NTILE`), 2) Value/Positional (`LAG`, `LEAD`, `FIRST_VALUE`, `LAST_VALUE`), and 3) Aggregate (`SUM`, `AVG`, `COUNT`, `MIN`, `MAX` with `OVER`).",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query displaying each `emp_id`, `salary`, and `salary - MAX(salary) OVER ()` (gap to top earner).",
        answer: "SELECT emp_id, salary, MAX(salary) OVER () - salary AS gap_to_max FROM employees;",
      },
    ],
  }),

  makeSqlTopic({
    num: 68,
    slug: "over",
    module: MOD,
    title: "OVER()",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["window-functions", "over", "window-frame"],
    simpleAnalogy:
      "`OVER()` is the camera lens of your window function: empty `OVER()` zooms out to see the whole table; adding `PARTITION BY` splits the lens per group; adding `ORDER BY` + frame zooms into a sliding range of rows.",
    interviewPitch:
      "`OVER (...)` turns any aggregate or ranking function into a window function by defining three optional clauses: `PARTITION BY` (groups), `ORDER BY` (sequence), and a frame clause (`ROWS` / `RANGE BETWEEN ...`). Crucial gotcha: when `ORDER BY` is inside `OVER()`, the default frame becomes `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`!",
    definition:
      "The `OVER()` clause defines the exact window partition, sort ordering, and row frame over which a window function operates.",
    whyItMatters:
      "Understanding `OVER()` (and named `WINDOW w AS (...)` clauses) unlocks running totals, moving averages, and prevents `LAST_VALUE` frame bugs.",
    flowSteps: [
      "`OVER ()`: entire query result is 1 window",
      "`OVER (PARTITION BY dept)`: splits into separate windows per dept",
      "`OVER (ORDER BY dt)`: enables ranking, LAG/LEAD, and cumulative frames",
      "`ROWS BETWEEN ...`: overrides default RANGE frame explicitly",
    ],
    code: `-- Named WINDOW clause prevents repeating identical OVER() specs
SELECT
  emp_id,
  department,
  salary,
  SUM(salary) OVER w AS dept_running_sum,
  COUNT(*) OVER w AS dept_running_count
FROM employees
WINDOW w AS (PARTITION BY department ORDER BY salary DESC);`,
    expectedOutput: ` emp_id | department  |  salary  | dept_running_sum | dept_running_count
--------+-------------+----------+------------------+--------------------
      1 | Engineering | 95000.00 |         95000.00 |                  1
      3 | Engineering | 72000.00 |        167000.00 |                  2
      2 | Product     | 88000.00 |         88000.00 |                  1`,
    codeWalkthrough: [
      "Notice PostgreSQL supports a clean `WINDOW w AS (...)` clause at the bottom so multiple window functions share the exact same window definition.",
      "With `ORDER BY` inside `OVER()`, the default `RANGE` frame treats tied values together as peers! Use `ROWS BETWEEN ...` if you want strictly row-by-row accumulation.",
    ],
    practicalUseCases: [
      "Avoiding repetitive `OVER (PARTITION BY ... ORDER BY ...)` blocks using `WINDOW w AS (...)`.",
      "Controlling exact sliding ranges with `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`.",
    ],
    commonMistakes: [
      "Omitting `ORDER BY` inside `OVER()` for `ROW_NUMBER()` or `LAG()` (needed for deterministic results).",
      "Ignoring the implicit `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` frame when `ORDER BY` is present.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Use empty `OVER()` to show each product's `name`, `price`, and `SUM(price) OVER ()`.",
        solution: `SELECT name, price, SUM(price) OVER () AS total_catalog_price FROM products;`,
      },
      {
        difficulty: "Intermediate",
        question: "Use a named `WINDOW dept_win AS (PARTITION BY department ORDER BY hired_at)` to show both `ROW_NUMBER() OVER dept_win` and `COUNT(*) OVER dept_win`.",
        solution: `SELECT full_name, department, hired_at,\n       ROW_NUMBER() OVER dept_win AS hire_order,\n       COUNT(*) OVER dept_win AS hired_so_far\nFROM employees\nWINDOW dept_win AS (PARTITION BY department ORDER BY hired_at);`,
      },
      {
        difficulty: "Advanced",
        question: "Explain in SQL comments and show with `ROWS` vs default `RANGE` how tied `order_date` values behave in `SUM(amount) OVER (ORDER BY order_date)`.",
        solution: `-- Default (RANGE) includes ALL tied rows of the same order_date together;\n-- ROWS processes strictly one physical row at a time:\nSELECT order_id, order_date, amount,\n       SUM(amount) OVER (ORDER BY order_date, order_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS strict_running_total\nFROM orders;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `OVER ()` with empty parentheses do?",
        answer: "It treats the entire filtered result set as a single partition/window.",
      },
      {
        difficulty: "Advanced",
        category: "Difference",
        question: "What is the difference between `ROWS BETWEEN` and `RANGE BETWEEN` in an `OVER()` frame?",
        answer:
          "`ROWS` counts exact physical rows relative to the current row (`1 PRECEDING`), splitting ties deterministically. `RANGE` operates on logical sort-key values (e.g., `'7 days' PRECEDING`) and includes all peer/tied rows sharing the same `ORDER BY` value.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why does `SUM(amt) OVER (ORDER BY dt)` jump by the total of two days when two orders share the exact same `dt`?",
        answer:
          "Because when `ORDER BY` is specified without a frame clause, SQL defaults to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, which groups peers sharing the same `dt` together. Adding `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` fixes it.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query using `WINDOW` alias `w` to compute both `MIN(salary)` and `MAX(salary)` per `department`.",
        answer:
          "SELECT full_name, department, salary, MIN(salary) OVER w, MAX(salary) OVER w FROM employees WINDOW w AS (PARTITION BY department);",
      },
    ],
  }),

  makeSqlTopic({
    num: 69,
    slug: "partition-by",
    module: MOD,
    title: "PARTITION BY",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["window-functions", "partition-by", "top-n"],
    simpleAnalogy:
      "`PARTITION BY department` puts invisible walls between departments inside your window function—so rankings and sums restart cleanly at 1/0 for each new department without merging rows.",
    interviewPitch:
      "`PARTITION BY` splits the window into independent buckets (like `GROUP BY`, except rows are not collapsed). Ranking counters reset at every partition boundary, and `SUM`/`AVG` calculate solely within each partition.",
    definition:
      "`PARTITION BY` is a subclause inside `OVER (...)` that divides query rows into distinct partitions on which the window function operates independently.",
    whyItMatters:
      "Essential for every 'per-department', 'per-customer', or 'per-category' analytical query (Top-3 products per category, customer's running spend, etc.).",
    flowSteps: [
      "Split result rows into buckets by partition column(s)",
      "Sort each bucket independently by ORDER BY (if specified)",
      "Reset window calculations at every partition boundary",
    ],
    code: `-- Rank salaries independently inside each department
SELECT
  department,
  full_name,
  salary,
  RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS dept_rank
FROM employees;`,
    expectedOutput: ` department  |  full_name  |  salary  | dept_rank
-------------+-------------+----------+-----------
 Engineering | Aarav Mehta | 95000.00 |         1
 Engineering | Rohan Das   | 72000.00 |         2
 Product     | Priya Nair  | 88000.00 |         1`,
    codeWalkthrough: [
      "Notice `dept_rank` resets back to `1` when moving from `Engineering` to `Product`.",
      "Just like `GROUP BY`, `PARTITION BY` treats all `NULL` values in the partitioning column as one shared partition.",
    ],
    practicalUseCases: [
      "Top-N items per category (Top 3 earners per department).",
      "Calculating each user's share of their own department budget.",
    ],
    commonMistakes: [
      "Forgetting `PARTITION BY` when computing per-user `LAG`/`ROW_NUMBER`, causing User B's first row to compare against User A's last row!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Number each employee's orders sequentially (`1, 2, 3...`) per `customer_id` ordered by `order_date ASC`.",
        solution: `SELECT order_id, customer_id, order_date,\n       ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC) AS order_seq\nFROM orders;`,
      },
      {
        difficulty: "Intermediate",
        question: "Display each product's `category`, `name`, `price`, and `price - AVG(price) OVER (PARTITION BY category)`.",
        solution: `SELECT category, name, price,\n       ROUND(price - AVG(price) OVER (PARTITION BY category), 2) AS diff_from_cat_avg\nFROM products;`,
      },
      {
        difficulty: "Advanced",
        question: "Partition by multiple columns `(department, EXTRACT(YEAR FROM hired_at))` to count hires per dept per year alongside every employee row.",
        solution: `SELECT full_name, department, EXTRACT(YEAR FROM hired_at) AS hire_year,\n       COUNT(*) OVER (PARTITION BY department, EXTRACT(YEAR FROM hired_at)) AS cohort_size\nFROM employees;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "How is `PARTITION BY` different from `GROUP BY`?",
        answer: "`GROUP BY` reduces each group to 1 summary row; `PARTITION BY` keeps all original rows while scoping window calculations to each group.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "If a query uses both `GROUP BY department` and `SUM(SUM(salary)) OVER ()`, why is `SUM(SUM(...))` valid?",
        answer:
          "`GROUP BY` executes *before* window functions. The inner `SUM(salary)` produces 1 total per department, and the outer `SUM(...) OVER ()` sums those department totals into a company grand total!",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "How does `PARTITION BY` handle `NULL`s?",
        answer: "All rows where the partition expression is `NULL` are grouped together into a single `NULL` partition.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query finding each order's rank within its `customer_id` by `total DESC`.",
        answer: "SELECT order_id, customer_id, total, DENSE_RANK() OVER (PARTITION BY customer_id ORDER BY total DESC) AS rnk FROM orders;",
      },
    ],
  }),

  makeSqlTopic({
    num: 70,
    slug: "row-number",
    module: MOD,
    title: "ROW_NUMBER()",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["window-functions", "row-number", "deduplication"],
    simpleAnalogy:
      "`ROW_NUMBER()` hands out unique race bib numbers `1, 2, 3, 4...` to every runner—even if two runners finish in an exact tie, one gets #2 and the other gets #3.",
    interviewPitch:
      "`ROW_NUMBER()` assigns a strictly unique sequential integer starting at 1 within each partition (`1, 2, 3...`). It never repeats numbers on ties, making it the go-to tool for deduplicating duplicate rows (`WHERE rn = 1`) and fetching exactly 1 row per group.",
    definition:
      "`ROW_NUMBER()` is a ranking window function that assigns a unique consecutive integer (1, 2, 3...) to every row in a partition according to `ORDER BY`.",
    whyItMatters:
      "The #1 pattern in SQL for removing duplicate records and grabbing the single most recent event per entity.",
    flowSteps: [
      "Partition rows (e.g. by email or user_id)",
      "Order rows inside each partition (add unique tie-breaker id!)",
      "Assign 1, 2, 3... strictly without ties",
      "Filter `WHERE rn = 1` in outer query to keep latest/unique row",
    ],
    code: `-- Keep only the single latest login per user (even if timestamps tie!)
WITH numbered_logins AS (
  SELECT
    user_id,
    login_at,
    ip_address,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_at DESC, id DESC) AS rn
  FROM user_logins
)
SELECT user_id, login_at, ip_address
FROM numbered_logins
WHERE rn = 1;`,
    expectedOutput: ` user_id |         login_at          |  ip_address
---------+---------------------------+--------------
       1 | 2026-12-07 10:15:00+05:30 | 192.168.1.10
       2 | 2026-12-06 18:40:00+05:30 | 10.0.0.5`,
    codeWalkthrough: [
      "Adding `, id DESC` inside `ORDER BY` makes tie-breaking 100% deterministic.",
      "To delete duplicates using `ROW_NUMBER()`, put the CTE in front of `DELETE FROM tbl WHERE ctid IN (SELECT ctid FROM ... WHERE rn > 1)` (or by PK `id`)!",
    ],
    practicalUseCases: [
      "Deduplicating records where `rn > 1`.",
      "Picking strictly 1 winner or latest status per order (`rn = 1`).",
    ],
    commonMistakes: [
      "Using `ROW_NUMBER()` instead of `DENSE_RANK()` for 'Top 3 salaries' when tied top earners should both be included!",
      "Omitting a tie-breaker column in `ORDER BY`, causing non-deterministic row #1 selection on ties.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Assign sequential row numbers `1, 2, 3...` across all `employees` ordered by `salary DESC, emp_id ASC`.",
        solution: `SELECT emp_id, full_name, salary,\n       ROW_NUMBER() OVER (ORDER BY salary DESC, emp_id ASC) AS row_num\nFROM employees;`,
      },
      {
        difficulty: "Intermediate",
        question: "Return only the single highest-paid employee per `department` using `ROW_NUMBER()`.",
        solution: `WITH ranked AS (\n  SELECT emp_id, full_name, department, salary,\n         ROW_NUMBER() OVER (PARTITION BY department ORDER BY salary DESC, emp_id ASC) AS rn\n  FROM employees\n)\nSELECT emp_id, full_name, department, salary FROM ranked WHERE rn = 1;`,
      },
      {
        difficulty: "Advanced",
        question: "Delete duplicate `contacts` sharing the same `email`, keeping only the row with the smallest `id`.",
        solution: `WITH dups AS (\n  SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY id ASC) AS rn\n  FROM contacts\n)\nDELETE FROM contacts\nWHERE id IN (SELECT id FROM dups WHERE rn > 1);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `ROW_NUMBER()` do when two rows have identical values in the `ORDER BY` column?",
        answer: "It still assigns distinct consecutive integers (e.g., 1 and 2) arbitrarily unless a tie-breaker column is added to `ORDER BY`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "When should you choose `ROW_NUMBER()` vs `DENSE_RANK()`?",
        answer:
          "Choose `ROW_NUMBER()` when you want *at most N physical rows* (like pagination or deduplication). Choose `DENSE_RANK()` when tied values must share the same rank (like 'top 3 distinct salaries').",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a PostgreSQL query to fetch the most recent order for each `customer_id` using `ROW_NUMBER()`.",
        answer:
          "WITH cte AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS rn FROM orders) SELECT * FROM cte WHERE rn = 1;",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How can you delete duplicate rows from a PostgreSQL table that doesn't even have a Primary Key column?",
        answer:
          "Use PostgreSQL's hidden physical row identifier `ctid`: `WITH d AS (SELECT ctid, ROW_NUMBER() OVER (PARTITION BY email ORDER BY ctid) AS rn FROM tbl) DELETE FROM tbl WHERE ctid IN (SELECT ctid FROM d WHERE rn > 1);`.",
      },
    ],
  }),

  makeSqlTopic({
    num: 71,
    slug: "rank",
    module: MOD,
    title: "RANK()",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["window-functions", "rank", "ties"],
    simpleAnalogy:
      "`RANK()` is Olympic podium medals: if two athletes tie for Gold (#1, #1), there is NO Silver (#2)—the next athlete gets Bronze (#3)!",
    interviewPitch:
      "`RANK()` assigns identical ranks to rows with equal `ORDER BY` values and **skips** subsequent rank numbers based on the tie count (producing gaps: `1, 1, 3, 4`). Useful for competition standings where tied entries share a position and push later positions down.",
    definition:
      "`RANK()` is a ranking window function that assigns the same rank to tied rows while leaving gaps in the numbering equal to the number of ties.",
    whyItMatters:
      "Models real-world competition rankings accurately—and distinguishing its gap behavior from `DENSE_RANK()` is a classic SQL interview question.",
    flowSteps: [
      "Sort rows within each partition by ORDER BY",
      "Equal ORDER BY values receive the exact same rank",
      "Next distinct value jumps to physical row position (e.g., 1, 1, 3)",
    ],
    code: `SELECT
  full_name,
  salary,
  RANK() OVER (ORDER BY salary DESC) AS salary_rank
FROM (VALUES
  ('Aarav', 95000),
  ('Neha',  95000),
  ('Priya', 88000),
  ('Rohan', 72000)
) AS t(full_name, salary);`,
    expectedOutput: ` full_name | salary | salary_rank
-----------+--------+-------------
 Aarav     |  95000 |           1
 Neha      |  95000 |           1
 Priya     |  88000 |           3
 Rohan     |  72000 |           4`,
    codeWalkthrough: [
      "Notice Priya gets `3` (NOT `2`) because two people tied at `1`.",
      "`RANK()` takes no arguments (`RANK()`), and always requires `ORDER BY` inside `OVER(...)`.",
    ],
    practicalUseCases: [
      "Tournament / sales leaderboards using Olympic-style ranking.",
      "Checking how many entries strictly beat a given row (`rank - 1` entries strictly higher!).",
    ],
    commonMistakes: [
      "Using `RANK()` to find '2nd highest salary' when two people tie for 1st (`WHERE rnk = 2` returns 0 rows because ranks are `1, 1, 3`!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Rank all `employees` by `salary DESC` using `RANK()`.",
        solution: `SELECT full_name, salary, RANK() OVER (ORDER BY salary DESC) AS rnk FROM employees;`,
      },
      {
        difficulty: "Intermediate",
        question: "Rank products within each `category` by `price DESC` using `RANK()`.",
        solution: `SELECT category, name, price, RANK() OVER (PARTITION BY category ORDER BY price DESC) AS price_rank FROM products;`,
      },
      {
        difficulty: "Advanced",
        question: "Given scores `[100, 100, 90, 80, 80, 70]`, write down the exact sequence returned by `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()`.",
        solution: `-- ROW_NUMBER: 1, 2, 3, 4, 5, 6\n-- RANK:       1, 1, 3, 4, 4, 6\n-- DENSE_RANK: 1, 1, 2, 3, 3, 4`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()` on `[100, 100, 90]`?",
        answer: "`ROW_NUMBER()` gives `1, 2, 3`. `RANK()` gives `1, 1, 3` (skips 2). `DENSE_RANK()` gives `1, 1, 2` (no gaps).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why does `WHERE rnk = 2` with `RANK()` fail to return the 2nd highest salary when two employees tie for 1st place?",
        answer: "Because the tied top two both get rank `1` and the next distinct salary skips directly to rank `3`—there is no rank `2`! Use `DENSE_RANK()` instead.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `RANK() - 1` tell you about a row in a `DESC` ranking?",
        answer: "It equals the exact count of rows strictly greater than the current row.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query assigning Olympic ranks to students based on `score DESC` within each `grade`.",
        answer: "SELECT name, grade, score, RANK() OVER (PARTITION BY grade ORDER BY score DESC) AS standing FROM students;",
      },
    ],
  }),

  makeSqlTopic({
    num: 72,
    slug: "dense-rank",
    module: MOD,
    title: "DENSE_RANK()",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["window-functions", "dense-rank", "nth-highest"],
    simpleAnalogy:
      "`DENSE_RANK()` hands out prize tiers without skipping numbers: if two people tie for 1st place (`1, 1`), the very next person still gets 2nd place (`2`)—no gaps!",
    interviewPitch:
      "`DENSE_RANK()` assigns identical ranks to tied `ORDER BY` values **without gaps** (`1, 1, 2, 3`). It is the standard, bug-free solution for 'Nth highest salary' and 'Top 3 salaries per department' interview problems when ties should be preserved.",
    definition:
      "`DENSE_RANK()` is a ranking window function that assigns consecutive integer ranks starting at 1 with no gaps after ties.",
    whyItMatters:
      "Guarantees '2nd highest' or 'Top 3' queries always work properly even when multiple rows tie at the top.",
    flowSteps: [
      "Partition & sort rows by ORDER BY",
      "Equal values receive the same rank",
      "Next distinct value always increments rank by +1 (no gaps)",
      "Filter `WHERE drnk = N` for Nth highest value!",
    ],
    code: `-- Top 3 distinct salary tiers per department
WITH dept_ranked AS (
  SELECT
    department,
    full_name,
    salary,
    DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS drnk
  FROM employees
)
SELECT department, full_name, salary, drnk
FROM dept_ranked
WHERE drnk <= 3;`,
    expectedOutput: ` department  |  full_name  |  salary  | drnk
-------------+-------------+----------+------
 Engineering | Aarav Mehta | 95000.00 |    1
 Engineering | Rohan Das   | 72000.00 |    2
 Product     | Priya Nair  | 88000.00 |    1`,
    codeWalkthrough: [
      "If two employees share the 1st highest salary, `DENSE_RANK()` gives both `1`, and the next highest gets `2`.",
      "Filtering `WHERE drnk = 2` reliably returns everyone tied for the 2nd highest salary.",
    ],
    practicalUseCases: [
      "Solving 'Nth Highest Salary' and 'Top 3 Salaries per Department' cleanly.",
      "Grouping prices or scores into dense tier rankings.",
    ],
    commonMistakes: [
      "Forgetting to handle `NULL`s (`ORDER BY salary DESC NULLS LAST`)—in PostgreSQL, `NULL` sorts first in `DESC` and gets `drnk = 1` if present!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Compute `DENSE_RANK()` across all `employees` ordered by `salary DESC NULLS LAST`.",
        solution: `SELECT full_name, salary, DENSE_RANK() OVER (ORDER BY salary DESC NULLS LAST) AS drnk FROM employees;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find the 2nd highest distinct salary (and all employees earning it) using `DENSE_RANK()`.",
        solution: `WITH r AS (\n  SELECT full_name, salary, DENSE_RANK() OVER (ORDER BY salary DESC NULLS LAST) AS drnk\n  FROM employees\n)\nSELECT full_name, salary FROM r WHERE drnk = 2;`,
      },
      {
        difficulty: "Advanced",
        question: "Find the Top 3 highest-earning employees in EVERY department using `DENSE_RANK()`.",
        solution: `WITH r AS (\n  SELECT department, full_name, salary,\n         DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC NULLS LAST) AS drnk\n  FROM employees\n)\nSELECT department, full_name, salary\nFROM r\nWHERE drnk <= 3\nORDER BY department, salary DESC;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Why is `DENSE_RANK()` called 'dense'?",
        answer: "Because rank numbers are tightly packed with zero gaps—after a tie at rank 1, the next distinct value is always rank 2.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "If `salary` is nullable and you run `DENSE_RANK() OVER (ORDER BY salary DESC)` in PostgreSQL, what subtle bug occurs?",
        answer:
          "PostgreSQL sorts `NULL`s first in `DESC` order, so any employee with `NULL` salary gets rank `1`! Always add `NULLS LAST` (or filter `WHERE salary IS NOT NULL`).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "To delete duplicate rows, should you use `ROW_NUMBER()` or `DENSE_RANK()`?",
        answer:
          "`ROW_NUMBER()`! Two exact duplicate rows would both receive `DENSE_RANK() = 1`, whereas `ROW_NUMBER()` gives them `1` and `2` so `rn > 1` cleanly removes the duplicate.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query returning the 3rd highest salary in `employees` using `DENSE_RANK()`.",
        answer:
          "WITH r AS (SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC NULLS LAST) AS dr FROM employees) SELECT DISTINCT salary FROM r WHERE dr = 3;",
      },
    ],
  }),

  makeSqlTopic({
    num: 73,
    slug: "lag",
    module: MOD,
    title: "LAG()",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["window-functions", "lag", "time-series", "delta"],
    simpleAnalogy:
      "`LAG()` looks one step backward over your shoulder at the *previous* row—letting you subtract yesterday's sales from today's sales without doing an ugly self-join.",
    interviewPitch:
      "`LAG(expr, offset = 1, default = NULL)` accesses a column value from a preceding row within the same partition in `ORDER BY` order. It replaces slow self-joins for calculating day-over-day growth, session gaps, and consecutive record checks.",
    definition:
      "`LAG()` is a positional window function returning the value of an expression from a row `offset` positions before the current row in the window partition.",
    whyItMatters:
      "Essential for time-series deltas (MoM/YoY revenue growth), detecting status transitions, and solving consecutive-row interview challenges.",
    flowSteps: [
      "Partition rows (e.g. by customer_id or product_id)",
      "Order chronologically (e.g. ORDER BY month)",
      "Fetch value from `offset` rows earlier (default 1)",
      "Return `default` (default NULL) when on the first row",
    ],
    code: `-- Month-over-Month revenue delta
SELECT
  month,
  revenue,
  LAG(revenue, 1, 0) OVER (ORDER BY month) AS prev_month_rev,
  revenue - LAG(revenue, 1, 0) OVER (ORDER BY month) AS mom_change
FROM monthly_sales;`,
    expectedOutput: `   month    | revenue | prev_month_rev | mom_change
------------+---------+----------------+------------
 2026-10-01 | 1000.00 |           0.00 |    1000.00
 2026-11-01 | 1450.00 |        1000.00 |     450.00
 2026-12-01 | 1300.00 |        1450.00 |    -150.00`,
    codeWalkthrough: [
      "`LAG(col, 1, 0)` looks back 1 row and substitutes `0` if there is no prior row (first row in partition).",
      "Always partition by entity (`PARTITION BY user_id`) so User B's first event doesn't accidentally look back at User A's last event!",
    ],
    practicalUseCases: [
      "Calculating Month-over-Month or Day-over-Day percentage growth.",
      "Calculating time elapsed between a user's consecutive login events (`login_at - LAG(login_at) OVER (...)`).",
    ],
    commonMistakes: [
      "Forgetting `PARTITION BY user_id`, bleeding the previous user's last row into the next user's first row.",
      "Providing a default value of incompatible type (`LAG(date_col, 1, 'N/A')`).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "For each order per customer, display `order_id`, `order_date`, and `prev_order_date` using `LAG()`.",
        solution: `SELECT customer_id, order_id, order_date,\n       LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS prev_order_date\nFROM orders;`,
      },
      {
        difficulty: "Intermediate",
        question: "Calculate the number of days between each customer's consecutive orders.",
        solution: `SELECT customer_id, order_id, order_date,\n       (order_date::DATE - LAG(order_date::DATE) OVER (PARTITION BY customer_id ORDER BY order_date, order_id)) AS days_since_last\nFROM orders;`,
      },
      {
        difficulty: "Advanced",
        question: "Find days where daily `revenue` strictly increased compared to BOTH yesterday (`LAG(..., 1)`) AND two days ago (`LAG(..., 2)`).",
        solution: `WITH d AS (\n  SELECT sale_date, revenue,\n         LAG(revenue, 1) OVER (ORDER BY sale_date) AS prev1,\n         LAG(revenue, 2) OVER (ORDER BY sale_date) AS prev2\n  FROM daily_sales\n)\nSELECT sale_date, revenue FROM d WHERE revenue > prev1 AND prev1 > prev2;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What are the three parameters of `LAG(expr, offset, default)`?",
        answer: "1) `expr` (column/expression to fetch), 2) `offset` (rows back, default `1`), and 3) `default` (fallback when out-of-bounds, default `NULL`).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why is `LAG()` better than a `SELF JOIN` on `t1.day = t2.day + 1` for time-series deltas?",
        answer:
          "`LAG()` handles missing/skipped days (like weekends or holidays) gracefully by grabbing the actual prior record in one single table pass, whereas `day + 1` misses gaps and requires an extra join.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "In an audit table `status_logs(ticket_id, status, changed_at)`, how do you filter out noisy duplicate rows where the status didn't actually change from the previous event?",
        answer:
          "Use `LAG(status) OVER (PARTITION BY ticket_id ORDER BY changed_at)` in a CTE and keep `WHERE status IS DISTINCT FROM prev_status`.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query calculating Month-over-Month % revenue growth from `monthly_sales(month, revenue)`.",
        answer:
          "WITH m AS (SELECT month, revenue, LAG(revenue) OVER (ORDER BY month) AS prev FROM monthly_sales) SELECT month, ROUND((revenue - prev) / NULLIF(prev, 0) * 100, 2) AS pct_growth FROM m;",
      },
    ],
  }),

  makeSqlTopic({
    num: 74,
    slug: "lead",
    module: MOD,
    title: "LEAD()",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["window-functions", "lead", "intervals"],
    simpleAnalogy:
      "`LEAD()` peeks forward to the *next* row—great for turning a list of 'start timestamps' into `(valid_from, valid_to)` ranges where `valid_to` is the next row's `valid_from`.",
    interviewPitch:
      "`LEAD(expr, offset = 1, default = NULL)` accesses a column value from a subsequent row in the partition. Together with `LAG()`, it's indispensable for building Slowly Changing Dimension intervals (`valid_from` → `valid_to`) and measuring time until the next user action.",
    definition:
      "`LEAD()` is a positional window function returning the value of an expression from a row `offset` positions ahead of the current row.",
    whyItMatters:
      "Lets you calculate duration until the next event (session end times, price validity windows) in a single pass.",
    flowSteps: [
      "Partition & sort chronologically via OVER (PARTITION BY ... ORDER BY ...)",
      "Read expression from `offset` rows ahead",
      "Returns `default` (NULL) on the last row of each partition",
    ],
    code: `-- Turn subscription plan changes into (effective_from, effective_to) ranges
SELECT
  user_id,
  plan,
  changed_at AS effective_from,
  LEAD(changed_at) OVER (PARTITION BY user_id ORDER BY changed_at) AS effective_to
FROM plan_history;`,
    expectedOutput: ` user_id | plan | effective_from | effective_to
---------+------+----------------+--------------
       1 | free | 2026-01-01     | 2026-03-15
       1 | pro  | 2026-03-15     | NULL`,
    codeWalkthrough: [
      "The final row (`pro`) gets `NULL` for `effective_to` (representing 'currently active').",
      "`LEAD(col, 1, '9999-12-31'::DATE)` can supply an open-ended far-future sentinel date if preferred.",
    ],
    practicalUseCases: [
      "Computing time spent on each onboarding step (`next_step_at - step_at`).",
      "Detecting gaps in sequential IDs (`next_id - id > 1`).",
    ],
    commonMistakes: [
      "Using negative offsets in `LEAD` or `LAG` (invalid in PostgreSQL—use `LAG` to look back and `LEAD` to look forward!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "For each order per customer, show `order_date` and `next_order_date` using `LEAD()`.",
        solution: `SELECT customer_id, order_id, order_date,\n       LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS next_order_date\nFROM orders;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find gaps in a sequence `invoices(invoice_num)` where the next `invoice_num` is more than `invoice_num + 1`.",
        solution: `WITH nxt AS (\n  SELECT invoice_num, LEAD(invoice_num) OVER (ORDER BY invoice_num) AS next_num\n  FROM invoices\n)\nSELECT invoice_num + 1 AS gap_start, next_num - 1 AS gap_end\nFROM nxt\nWHERE next_num - invoice_num > 1;`,
      },
      {
        difficulty: "Advanced",
        question: "Calculate how many minutes a user stayed on each page in `page_views(user_id, page, viewed_at)`.",
        solution: `SELECT user_id, page, viewed_at,\n       EXTRACT(EPOCH FROM (LEAD(viewed_at) OVER (PARTITION BY user_id ORDER BY viewed_at) - viewed_at)) / 60.0 AS minutes_spent\nFROM page_views;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `LAG()` and `LEAD()`?",
        answer: "`LAG()` reads from *preceding* rows (backward); `LEAD()` reads from *following* rows (forward).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You have a log of price updates `(product_id, price, updated_at)`. How do you turn it into validity intervals `(valid_from, valid_to)`?",
        answer:
          "Use `updated_at AS valid_from, LEAD(updated_at) OVER (PARTITION BY product_id ORDER BY updated_at) AS valid_to`.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query finding missing integer gaps in `seq_table(id)` using `LEAD()`.",
        answer:
          "SELECT id + 1 AS first_missing, next_id - 1 AS last_missing FROM (SELECT id, LEAD(id) OVER (ORDER BY id) AS next_id FROM seq_table) t WHERE next_id - id > 1;",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What value does `LEAD(col)` return on the very last row of a partition?",
        answer: "`NULL` by default, or the optional 3rd argument (`default`) if provided.",
      },
    ],
  }),

  makeSqlTopic({
    num: 75,
    slug: "first-value",
    module: MOD,
    title: "FIRST_VALUE()",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["window-functions", "first-value"],
    simpleAnalogy:
      "`FIRST_VALUE()` grabs the very first item in your sorted window—like pinning 'highest salary in this department' or 'customer's very first purchase date' next to every single row.",
    interviewPitch:
      "`FIRST_VALUE(expr)` returns the value of `expr` from the first row in the current window frame. Because the default frame starts at `UNBOUNDED PRECEDING`, `FIRST_VALUE` works smoothly out-of-the-box for both `ASC` and `DESC` sorting (unlike `LAST_VALUE`!).",
    definition:
      "`FIRST_VALUE()` is a window function returning the evaluated expression from the first row of the window frame.",
    whyItMatters:
      "Attaches baseline metrics (initial purchase date, top performer's name, starting balance) to every row in a single scan.",
    flowSteps: [
      "Partition rows by group (e.g., department or customer_id)",
      "Order rows so the target item is first (ASC or DESC)",
      "FIRST_VALUE picks row #1 of the window frame",
    ],
    code: `-- Show every employee alongside the highest-paid person in their department
SELECT
  department,
  full_name,
  salary,
  FIRST_VALUE(full_name) OVER (
    PARTITION BY department
    ORDER BY salary DESC, emp_id ASC
  ) AS top_earner_in_dept
FROM employees;`,
    expectedOutput: ` department  |  full_name  |  salary  | top_earner_in_dept
-------------+-------------+----------+--------------------
 Engineering | Aarav Mehta | 95000.00 | Aarav Mehta
 Engineering | Rohan Das   | 72000.00 | Aarav Mehta
 Product     | Priya Nair  | 88000.00 | Priya Nair`,
    codeWalkthrough: [
      "Since the default frame starts at `UNBOUNDED PRECEDING`, row #1 is always included in the frame for every row.",
      "Add a tie-breaker (`emp_id ASC`) when selecting a non-sort column like `full_name` on ties.",
    ],
    practicalUseCases: [
      "Cohort analysis: attaching each user's first acquisition channel or first order date to every later order.",
      "Showing how far each row sits below the #1 top value in its group.",
    ],
    commonMistakes: [
      "Using `FIRST_VALUE` on a `DESC` sort with nullable values without `NULLS LAST` (first value becomes `NULL`!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Show every employee's `full_name`, `department`, `salary`, and the lowest salary in their department using `FIRST_VALUE()`.",
        solution: `SELECT full_name, department, salary,\n       FIRST_VALUE(salary) OVER (PARTITION BY department ORDER BY salary ASC) AS dept_min_salary\nFROM employees;`,
      },
      {
        difficulty: "Intermediate",
        question: "For every order in `orders`, attach the `order_date` of that customer's very first order (`first_order_date`).",
        solution: `SELECT order_id, customer_id, order_date,\n       FIRST_VALUE(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC) AS first_order_date\nFROM orders;`,
      },
      {
        difficulty: "Advanced",
        question: "Compute each customer's days elapsed since their very first order on every subsequent order.",
        solution: `SELECT order_id, customer_id, order_date,\n       order_date::DATE - FIRST_VALUE(order_date::DATE) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC) AS days_since_first\nFROM orders;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `FIRST_VALUE()` return?",
        answer: "The value of the specified expression evaluated on the first row of the active window frame.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why does `FIRST_VALUE()` work as expected with the default window frame, whereas `LAST_VALUE()` often surprises people?",
        answer:
          "With `ORDER BY`, SQL's default frame is `UNBOUNDED PRECEDING AND CURRENT ROW`. The first row (`UNBOUNDED PRECEDING`) is always in that frame, whereas the *actual* last row (`UNBOUNDED FOLLOWING`) is NOT included unless you expand the frame!",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How can you get the name of the highest-priced product in each category without a subquery or `MAX` join?",
        answer: "Use `FIRST_VALUE(name) OVER (PARTITION BY category ORDER BY price DESC)`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query showing each student's `score` alongside the top `score` in their `class_id` using `FIRST_VALUE`.",
        answer: "SELECT name, class_id, score, FIRST_VALUE(score) OVER (PARTITION BY class_id ORDER BY score DESC) AS class_top FROM students;",
      },
    ],
  }),

  makeSqlTopic({
    num: 76,
    slug: "last-value",
    module: MOD,
    title: "LAST_VALUE()",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["window-functions", "last-value", "frame-trap"],
    simpleAnalogy:
      "Warning: `LAST_VALUE()` without an explicit frame only looks as far forward as *your current row*—so it accidentally returns the current row's own value! You MUST tell it to look all the way to the end (`UNBOUNDED FOLLOWING`).",
    interviewPitch:
      "`LAST_VALUE(expr)` returns the last value in the current window frame. The #1 SQL gotcha: because `ORDER BY` defaults the frame to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, `LAST_VALUE()` returns the current row unless you specify `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`!",
    definition:
      "`LAST_VALUE()` is a window function returning the value of an expression from the final row of the active window frame.",
    whyItMatters:
      "Mastering the `UNBOUNDED FOLLOWING` frame trap proves deep command of SQL window frames in technical interviews.",
    flowSteps: [
      "Define PARTITION BY and ORDER BY",
      "MUST add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`",
      "Frame now covers the entire partition",
      "LAST_VALUE accurately picks the final row of the partition",
    ],
    code: `-- Correct LAST_VALUE using explicit full-partition frame
SELECT
  department,
  full_name,
  salary,
  LAST_VALUE(full_name) OVER (
    PARTITION BY department
    ORDER BY salary DESC, emp_id ASC
    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
  ) AS lowest_earner_in_dept
FROM employees;`,
    expectedOutput: ` department  |  full_name  |  salary  | lowest_earner_in_dept
-------------+-------------+----------+-----------------------
 Engineering | Aarav Mehta | 95000.00 | Rohan Das
 Engineering | Rohan Das   | 72000.00 | Rohan Das
 Product     | Priya Nair  | 88000.00 | Priya Nair`,
    codeWalkthrough: [
      "Without `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`, Aarav's row would say `lowest_earner_in_dept = Aarav Mehta`!",
      "Tip: Often you can simply flip `ORDER BY salary ASC` and use `FIRST_VALUE` instead, avoiding the frame syntax completely.",
    ],
    practicalUseCases: [
      "Attaching a user's most recent order status or closing stock price of the day to all rows in that partition.",
    ],
    commonMistakes: [
      "Omitting `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` (the single most common window-function bug!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Using `LAST_VALUE()` with the proper frame, show each employee alongside the lowest salary in their `department`.",
        solution: `SELECT full_name, department, salary,\n       LAST_VALUE(salary) OVER (\n         PARTITION BY department\n         ORDER BY salary DESC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\n       ) AS dept_lowest_salary\nFROM employees;`,
      },
      {
        difficulty: "Intermediate",
        question: "For every order per `customer_id`, attach the `status` of that customer's latest order using `LAST_VALUE()`.",
        solution: `SELECT order_id, customer_id, order_date, status,\n       LAST_VALUE(status) OVER (\n         PARTITION BY customer_id\n         ORDER BY order_date ASC, order_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\n       ) AS latest_status\nFROM orders;`,
      },
      {
        difficulty: "Advanced",
        question: "Rewrite the previous query using `FIRST_VALUE` by flipping the sort direction so no explicit frame clause is needed.",
        solution: `SELECT order_id, customer_id, order_date, status,\n       FIRST_VALUE(status) OVER (\n         PARTITION BY customer_id\n         ORDER BY order_date DESC, order_id DESC\n       ) AS latest_status\nFROM orders;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why does `LAST_VALUE(salary) OVER (PARTITION BY dept ORDER BY salary ASC)` usually return each employee's *own* salary instead of the department maximum?",
        answer:
          "Because when `ORDER BY` is present, the default window frame ends at `CURRENT ROW`, so the 'last value' in the frame up to the current row IS the current row! Add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare `LAST_VALUE(x) OVER (ORDER BY y ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)` vs. `FIRST_VALUE(x) OVER (ORDER BY y DESC)`.",
        answer: "They return the exact same result (assuming deterministic ordering); flipping the sort in `FIRST_VALUE` is shorter and less error-prone.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `UNBOUNDED FOLLOWING` mean in a window frame specification?",
        answer: "It extends the end boundary of the window frame all the way to the very last row of the current partition.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query attaching each day's closing `price` (latest `ts` per `DATE(ts)`) to every tick in `stock_ticks(symbol, ts, price)`.",
        answer:
          "SELECT symbol, ts, price, LAST_VALUE(price) OVER (PARTITION BY symbol, ts::DATE ORDER BY ts ASC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS close_price FROM stock_ticks;",
      },
    ],
  }),

  makeSqlTopic({
    num: 77,
    slug: "ntile",
    module: MOD,
    title: "NTILE()",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["window-functions", "ntile", "buckets", "quartiles"],
    simpleAnalogy:
      "`NTILE(4)` deals a sorted deck of 100 customer cards into 4 equal-sized piles: Pile 1 (top 25% VIPs), Pile 2, Pile 3, Pile 4 (bottom 25%).",
    interviewPitch:
      "`NTILE(n)` divides an ordered partition into `n` roughly equal-sized numbered buckets (`1` to `n`). If the row count isn't evenly divisible by `n`, the extra remainder rows go 1 each into the earlier buckets (e.g. 10 rows into `NTILE(4)` yields sizes `3, 3, 2, 2`).",
    definition:
      "`NTILE(n)` is a window function that distributes sorted rows in a partition into `n` balanced integer buckets numbered `1` through `n`.",
    whyItMatters:
      "Quickly segments customers into quartiles, deciles (`NTILE(10)`), or RFM tiers without writing manual percentile math.",
    flowSteps: [
      "Sort partition by ranking metric (e.g. total_spend DESC)",
      "Divide row count N by bucket count n",
      "Assign buckets 1..n (remainder rows distributed to first buckets)",
    ],
    code: `-- Divide customers into 4 spending quartiles (1 = Top 25% VIPs)
SELECT
  customer_id,
  total_spent,
  NTILE(4) OVER (ORDER BY total_spent DESC) AS spending_quartile
FROM customer_totals;`,
    expectedOutput: ` customer_id | total_spent | spending_quartile
-------------+-------------+-------------------
           1 |     9500.00 |                 1
           2 |     6100.00 |                 2
           3 |     3200.00 |                 3
           4 |      800.00 |                 4`,
    codeWalkthrough: [
      "`NTILE(4)` creates quartiles; `NTILE(100)` creates percentiles.",
      "Note: If two rows have the exact same value on a bucket boundary, `NTILE` may split them across two adjacent buckets to keep bucket sizes balanced (if you need tied values in the same percentile, use `PERCENT_RANK()` or `CUME_DIST()`).",
    ],
    practicalUseCases: [
      "Segmenting customers into Top 20% (`NTILE(5) = 1`) for marketing campaigns.",
      "Chunking a large table into N equal worker batches for parallel background processing!",
    ],
    commonMistakes: [
      "Assuming `NTILE` guarantees equal values stay in the same bucket (it prioritizes equal bucket *counts* over keeping ties together).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Split all `employees` into 3 salary tiers (`NTILE(3)`) ordered from highest to lowest salary.",
        solution: `SELECT full_name, salary, NTILE(3) OVER (ORDER BY salary DESC) AS salary_tier FROM employees;`,
      },
      {
        difficulty: "Intermediate",
        question: "Select only the top 25% highest-spending customers using `NTILE(4)` inside a CTE.",
        solution: `WITH tiers AS (\n  SELECT customer_id, SUM(total) AS spend,\n         NTILE(4) OVER (ORDER BY SUM(total) DESC) AS q\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT customer_id, spend FROM tiers WHERE q = 1;`,
      },
      {
        difficulty: "Advanced",
        question: "Explain in SQL comments and query how `NTILE(4)` splits 10 rows vs. using `PERCENT_RANK()` when ties must stay together.",
        solution: `SELECT id, score,\n       NTILE(4) OVER (ORDER BY score DESC) AS bucket,\n       ROUND(PERCENT_RANK() OVER (ORDER BY score DESC)::NUMERIC, 2) AS pct_rank\nFROM scores;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "If a partition has 14 rows and you apply `NTILE(4)`, how many rows go into buckets 1, 2, 3, and 4?",
        answer: "`14 / 4 = 3 remainder 2`, so buckets 1 and 2 get 4 rows each, and buckets 3 and 4 get 3 rows each (`4, 4, 3, 3`).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare `NTILE(100)` vs. `PERCENT_RANK()`.",
        answer:
          "`NTILE(100)` forces rows into 100 roughly equal-sized buckets (splitting ties across boundaries if needed). `PERCENT_RANK()` computes the true relative standing `(rank - 1) / (total_rows - 1)` from `0` to `1`, keeping tied values identical.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How can `NTILE(8)` help split a 1-million-row migration table across 8 parallel worker jobs?",
        answer:
          "Assign `NTILE(8) OVER (ORDER BY id) AS worker_id` to find exact `(MIN(id), MAX(id))` key ranges for each of the 8 workers.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query assigning every product into 5 price quintiles (`1 = cheapest, 5 = priciest`).",
        answer: "SELECT name, price, NTILE(5) OVER (ORDER BY price ASC) AS price_quintile FROM products;",
      },
    ],
  }),

  makeSqlTopic({
    num: 78,
    slug: "running-total",
    module: MOD,
    title: "Running Total",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["window-functions", "running-total", "cumulative-sum"],
    simpleAnalogy:
      "A running total is your bank statement's 'Balance' column: after each deposit or withdrawal, it adds that row to all previous rows so you see your cumulative balance at every step.",
    interviewPitch:
      "A Running Total (cumulative sum) is computed with `SUM(col) OVER (ORDER BY sort_col ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)`. Using `ROWS` instead of the default `RANGE` ensures tied dates/timestamps accumulate cleanly row-by-row rather than jumping together.",
    definition:
      "A Running Total is a cumulative aggregate summing all values from the start of a partition up through the current row in a specified sort order.",
    whyItMatters:
      "Core pattern for financial account ledgers, year-to-date (YTD) revenue charts, and Pareto (80/20) cumulative percentage analysis.",
    flowSteps: [
      "Optional PARTITION BY (e.g., per account_id or per year for YTD)",
      "ORDER BY chronological column + unique tie-breaker",
      "Frame: `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`",
      "SUM(amount) accumulates row-by-row",
    ],
    code: `-- Account running balance per customer + YTD cumulative revenue
SELECT
  account_id,
  tx_date,
  tx_id,
  amount,
  SUM(amount) OVER (
    PARTITION BY account_id
    ORDER BY tx_date ASC, tx_id ASC
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_balance
FROM transactions;`,
    expectedOutput: ` account_id |  tx_date   | tx_id | amount  | running_balance
------------+------------+-------+---------+-----------------
          1 | 2026-12-01 |    10 | 1000.00 |         1000.00
          1 | 2026-12-03 |    11 | -250.00 |          750.00
          1 | 2026-12-05 |    12 |  500.00 |         1250.00`,
    codeWalkthrough: [
      "Always include a unique tie-breaker (`tx_id`) and explicit `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` for strict ledger balances.",
      "To compute Year-To-Date (YTD) running total that resets every Jan 1, add `PARTITION BY EXTRACT(YEAR FROM tx_date)`!",
    ],
    practicalUseCases: [
      "Bank statement running balances.",
      "Cumulative SaaS revenue / user signup growth curves.",
      "Finding the exact date a sales target was crossed.",
    ],
    commonMistakes: [
      "Omitting `ROWS BETWEEN ...` when two transactions share the same `tx_date`, causing both rows to show the combined end-of-day balance instead of step-by-step balances.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Calculate a running total of `amount` ordered by `order_date ASC, order_id ASC` across `orders`.",
        solution: `SELECT order_id, order_date, amount,\n       SUM(amount) OVER (ORDER BY order_date ASC, order_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cumulative_revenue\nFROM orders;`,
      },
      {
        difficulty: "Intermediate",
        question: "Calculate a Year-to-Date (YTD) running revenue total per year from `daily_sales(sale_date, revenue)`.",
        solution: `SELECT sale_date, revenue,\n       SUM(revenue) OVER (\n         PARTITION BY EXTRACT(YEAR FROM sale_date)\n         ORDER BY sale_date ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ) AS ytd_revenue\nFROM daily_sales;`,
      },
      {
        difficulty: "Advanced",
        question: "Find the cumulative weight of people boarding an elevator (`max_weight = 1000`) ordered by `turn`, and return the name of the last person who can board safely.",
        solution: `WITH boarded AS (\n  SELECT person_name, turn,\n         SUM(weight) OVER (ORDER BY turn ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS total_wt\n  FROM elevator_queue\n)\nSELECT person_name\nFROM boarded\nWHERE total_wt <= 1000\nORDER BY turn DESC\nLIMIT 1;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write the PostgreSQL window expression for a row-by-row running total of `sales` ordered by `sale_date, id`.",
        answer: "SUM(sales) OVER (ORDER BY sale_date, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why does `SUM(amt) OVER (ORDER BY dt)` behave differently from `SUM(amt) OVER (ORDER BY dt ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)` on duplicate `dt` values?",
        answer:
          "Without `ROWS`, PostgreSQL defaults to `RANGE`, which sums all peer rows having the same `dt` together. With `ROWS`, each row accumulates individually.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How do you make a running revenue total reset back to 0 at the start of every calendar month?",
        answer: "Add `PARTITION BY DATE_TRUNC('month', sale_date)` inside `OVER (...)`.",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "How did developers write Running Totals before SQL Window Functions existed, and why are Window Functions better?",
        answer:
          "Before window functions, running totals required O(N²) triangular self-joins (`a.id >= b.id`) or correlated subqueries. Window functions compute running totals in a single O(N) pass!",
      },
    ],
  }),

  makeSqlTopic({
    num: 79,
    slug: "moving-average",
    module: MOD,
    title: "Moving Average",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["window-functions", "moving-average", "rolling-window"],
    simpleAnalogy:
      "A 7-day moving average slides a 7-day cardboard cutout down your calendar—smoothing out noisy weekend spikes so you see the true underlying trend.",
    interviewPitch:
      "A Moving (Rolling) Average uses a bounded window frame like `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` (7-row window) or PostgreSQL's `RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW` (true 7-calendar-day window even when some days have no data!).",
    definition:
      "A Moving Average computes the mean over a sliding fixed-size window of preceding (or surrounding) rows relative to the current row.",
    whyItMatters:
      "Smooths volatile daily metrics (stock prices, daily signups, latency) to reveal genuine trends.",
    flowSteps: [
      "Order rows chronologically (`ORDER BY sale_date`)",
      "Choose fixed row count (`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`)",
      "Or choose true time interval (`RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW`)",
      "Apply `AVG(metric) OVER (...)`",
    ],
    code: `-- 7-day rolling average (by exact calendar days in PostgreSQL!)
SELECT
  sale_date,
  revenue,
  ROUND(AVG(revenue) OVER (
    ORDER BY sale_date
    RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW
  ), 2) AS rolling_7d_avg
FROM daily_sales;`,
    expectedOutput: ` sale_date  | revenue | rolling_7d_avg
------------+---------+----------------
 2026-12-01 |  100.00 |         100.00
 2026-12-02 |  200.00 |         150.00
 2026-12-03 |  150.00 |         150.00`,
    codeWalkthrough: [
      "`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` averages the last 7 *rows* (great when every day is guaranteed to have a row).",
      "`RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW` averages the last 7 *calendar days* even if some days are missing!",
      "At the start of the dataset (days 1–6), `AVG` averages however many rows exist so far (`1..6`); if you want `NULL` until a full 7 days exist, check `COUNT(*) OVER (...) = 7`.",
    ],
    practicalUseCases: [
      "7-day & 30-day rolling active user metrics.",
      "50-day / 200-day simple moving averages (SMA) in financial charts.",
    ],
    commonMistakes: [
      "Using `ROWS BETWEEN 6 PRECEDING` on sparse date data where missing days make '6 preceding rows' span 3 weeks instead of 7 days!",
      "Writing `ROWS BETWEEN 7 PRECEDING AND CURRENT ROW` thinking it's a 7-day window (that actually includes **8** rows: 7 prior + current = 8!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Compute a 3-row moving average (`current row + 2 preceding rows`) of `temperature` ordered by `recorded_date`.",
        solution: `SELECT recorded_date, temperature,\n       ROUND(AVG(temperature) OVER (ORDER BY recorded_date ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS ma_3\nFROM weather_logs;`,
      },
      {
        difficulty: "Intermediate",
        question: "Compute a centered 3-row moving average (`1 PRECEDING AND 1 FOLLOWING`) of `visitors`.",
        solution: `SELECT visit_date, visitors,\n       ROUND(AVG(visitors) OVER (ORDER BY visit_date ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING), 2) AS centered_avg\nFROM traffic;`,
      },
      {
        difficulty: "Advanced",
        question: "Compute a 7-calendar-day moving average of `revenue` per `store_id` returning `NULL` if fewer than 7 days are in the window.",
        solution: `SELECT store_id, sale_date, revenue,\n       CASE WHEN COUNT(*) OVER w >= 7\n         THEN ROUND(AVG(revenue) OVER w, 2)\n       END AS full_7d_avg\nFROM store_sales\nWINDOW w AS (PARTITION BY store_id ORDER BY sale_date RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Scenario",
        question: "How many rows are included in `ROWS BETWEEN 7 PRECEDING AND CURRENT ROW`?",
        answer: "8 rows! (7 preceding rows + 1 current row = 8). For a 7-day rolling window, use `6 PRECEDING AND CURRENT ROW`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "When should you use `RANGE BETWEEN INTERVAL '6 days' PRECEDING` instead of `ROWS BETWEEN 6 PRECEDING`?",
        answer:
          "When your time-series has missing dates (gaps where 0 sales occurred). `ROWS` counts back 6 physical rows (which could span weeks), while `RANGE` strictly covers the past 6 calendar days.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How do you suppress partial moving averages for the first 6 days of a 7-day rolling metric?",
        answer:
          "Wrap with `CASE WHEN COUNT(*) OVER (...) = 7 THEN AVG(val) OVER (...) END` (or `ROW_NUMBER() OVER (...) >= 7`).",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a PostgreSQL query computing a 30-day rolling sum of `amount` per `user_id` from `orders(user_id, order_date, amount)`.",
        answer:
          "SELECT user_id, order_date, amount, SUM(amount) OVER (PARTITION BY user_id ORDER BY order_date RANGE BETWEEN INTERVAL '29 days' PRECEDING AND CURRENT ROW) AS rolling_30d FROM orders;",
      },
    ],
  }),
];
