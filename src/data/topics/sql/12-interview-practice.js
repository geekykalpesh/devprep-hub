import { makeSqlTopic } from "./helper.js";

const MOD = "12. SQL Interview Practice";

export const sqlModule12InterviewPractice = [
  makeSqlTopic({
    num: 127,
    slug: "second-highest-salary",
    module: MOD,
    title: "Second Highest Salary",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["interview-practice", "salary", "dense-rank", "subquery"],
    simpleAnalogy:
      "Finding the 2nd highest salary safely means: first handle ties (if two people earn #1 = 95k, #2 is still 88k!), AND return `NULL` instead of empty rows if only 1 salary exists.",
    interviewPitch:
      "There are three classic ways to find the 2nd highest salary in PostgreSQL: 1) `MAX(salary)` where `salary < (SELECT MAX(salary) ...)` (simplest and returns `NULL` automatically if absent!), 2) `DENSE_RANK() OVER (ORDER BY salary DESC NULLS LAST)` filtered to `2`, and 3) `SELECT DISTINCT salary ... ORDER BY salary DESC OFFSET 1 LIMIT 1` (wrapped in `SELECT (...)` to return `NULL` when missing).",
    definition:
      "A foundational SQL interview problem computing the second highest distinct `salary` in `employees`, properly handling ties and single-row/empty edge cases.",
    whyItMatters:
      "Tests aggregate thinking, tie handling (`DISTINCT` / `DENSE_RANK`), and `NULL` edge-case awareness.",
    flowSteps: [
      "Handle duplicate top salaries (use DISTINCT or DENSE_RANK)",
      "Handle NULL salaries (`NULLS LAST` or `WHERE salary IS NOT NULL`)",
      "Return NULL if fewer than 2 distinct salaries exist",
    ],
    code: `-- Approach 1: Cleanest & automatically returns NULL if <2 distinct salaries!
SELECT MAX(salary) AS second_highest_salary
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);

-- Approach 2: DENSE_RANK (easily generalizes to Nth highest & returns employee details!)
WITH ranked AS (
  SELECT emp_id, full_name, salary,
         DENSE_RANK() OVER (ORDER BY salary DESC NULLS LAST) AS drnk
  FROM employees
)
SELECT emp_id, full_name, salary
FROM ranked
WHERE drnk = 2;`,
    expectedOutput: ` second_highest_salary
-----------------------
              88000.00

 emp_id | full_name  |  salary
--------+------------+----------
      2 | Priya Nair | 88000.00`,
    codeWalkthrough: [
      "Approach 1 runs in two ultra-fast index/aggregate passes and naturally returns `NULL` if everyone earns the same salary.",
      "Approach 2 (`DENSE_RANK`) lets you also return `emp_id` and `full_name` of everyone tied for 2nd place!",
    ],
    practicalUseCases: [
      "Finding runner-up values, 2nd latest login, or 2nd most expensive item.",
    ],
    commonMistakes: [
      "Using `ORDER BY salary DESC LIMIT 1 OFFSET 1` *without* `DISTINCT` (fails if two people tie at the top!).",
      "Using `RANK()` instead of `DENSE_RANK()` when top salaries are tied.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find the 2nd highest distinct salary using `MAX(salary) WHERE salary < (SELECT MAX(salary) ...)`.",
        solution: `SELECT MAX(salary) AS second_highest\nFROM employees\nWHERE salary < (SELECT MAX(salary) FROM employees);`,
      },
      {
        difficulty: "Intermediate",
        question: "Return the 2nd highest salary using `DISTINCT` + `OFFSET 1 LIMIT 1` wrapped in an outer `SELECT (...)` so it returns `NULL` on a 1-row table.",
        solution: `SELECT (\n  SELECT DISTINCT salary\n  FROM employees\n  WHERE salary IS NOT NULL\n  ORDER BY salary DESC\n  OFFSET 1 LIMIT 1\n) AS second_highest_salary;`,
      },
      {
        difficulty: "Advanced",
        question: "Return ALL employees tied for the 2nd highest salary in `employees` (or zero rows if none) using `DENSE_RANK()`.",
        solution: `WITH r AS (\n  SELECT emp_id, full_name, salary,\n         DENSE_RANK() OVER (ORDER BY salary DESC) AS dr\n  FROM employees WHERE salary IS NOT NULL\n)\nSELECT emp_id, full_name, salary FROM r WHERE dr = 2;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Scenario",
        question: "Why does `SELECT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1;` fail on `[95000, 95000, 88000]`?",
        answer: "Without `DISTINCT`, `OFFSET 1` returns the second `95000` instead of `88000`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "On a 1-row table `[(1, 95000)]`, what does `SELECT DISTINCT salary ... OFFSET 1 LIMIT 1` return vs. wrapping it inside `SELECT (...)`?",
        answer: "Bare `OFFSET 1` returns 0 rows. Wrapping it in a scalar subquery `SELECT (SELECT DISTINCT ... OFFSET 1 LIMIT 1)` returns 1 row containing `NULL` (often required by LeetCode/interview specs!).",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "Compare `WHERE salary < (SELECT MAX(salary) ...)` vs. `DENSE_RANK()` for finding the 2nd highest salary.",
        answer: "`MAX` is short and fast for strictly the 2nd highest scalar value; `DENSE_RANK()` generalizes to any Nth highest AND returns the associated employee rows.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write the `MAX()` subquery solution for the 2nd highest price in `products`.",
        answer: "SELECT MAX(price) AS second_highest_price FROM products WHERE price < (SELECT MAX(price) FROM products);",
      },
    ],
  }),

  makeSqlTopic({
    num: 128,
    slug: "nth-highest-salary",
    module: MOD,
    title: "Nth Highest Salary",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["interview-practice", "nth-highest", "dense-rank", "function"],
    simpleAnalogy:
      "Whereas 2nd highest can use a quick nested `MAX`, finding the 5th or Nth highest salary scales cleanly with `DENSE_RANK() = N` or `ORDER BY DISTINCT ... OFFSET (N - 1) LIMIT 1`.",
    interviewPitch:
      "To find the Nth highest distinct salary in PostgreSQL, use `DENSE_RANK() OVER (ORDER BY salary DESC)` with `WHERE dr = N`, or `SELECT DISTINCT salary ... ORDER BY salary DESC OFFSET N - 1 LIMIT 1` inside a scalar SQL function. Always filter `salary IS NOT NULL` first so `NULL`s never steal rank 1!",
    definition:
      "Generalizes the Nth distinct maximum lookup for arbitrary `N >= 1`, handling ties, `NULL`s, and cases with fewer than `N` distinct values.",
    whyItMatters:
      "Follow-up question to '2nd highest salary' in almost every SQL screening round.",
    flowSteps: [
      "Filter `WHERE salary IS NOT NULL`",
      "Rank distinct values descending via `DENSE_RANK()` or `DISTINCT ... ORDER BY DESC`",
      "Filter `dr = N` (or `OFFSET N - 1 LIMIT 1`)",
      "Wrap in `COALESCE`/scalar subquery if `NULL` is expected when < N distinct values",
    ],
    code: `-- Generalized PostgreSQL function for Nth highest distinct salary
CREATE OR REPLACE FUNCTION nth_highest_salary(n INT)
RETURNS NUMERIC
LANGUAGE sql
STABLE
AS $$
  SELECT CASE WHEN n < 1 THEN NULL ELSE (
    SELECT DISTINCT salary
    FROM employees
    WHERE salary IS NOT NULL
    ORDER BY salary DESC
    OFFSET GREATEST(n - 1, 0) LIMIT 1
  ) END;
$$;

SELECT nth_highest_salary(1) AS first, nth_highest_salary(2) AS second, nth_highest_salary(3) AS third;`,
    expectedOutput: `  first   |  second  |  third
----------+----------+----------
 95000.00 | 88000.00 | 72000.00`,
    codeWalkthrough: [
      "Guarding `n < 1` prevents PostgreSQL `ERROR: OFFSET must not be negative` when someone calls `nth_highest_salary(0)`!",
      "If there are only 3 distinct salaries and you pass `n = 5`, the scalar subquery cleanly returns `NULL`.",
    ],
    practicalUseCases: [
      "Parameterizable leaderboard queries & threshold lookups (`top N` cutoffs).",
    ],
    commonMistakes: [
      "Passing `OFFSET n - 1` when `n = 0` or negative without guarding `GREATEST(n - 1, 0)` / `n >= 1`.",
      "Using correlated `WHERE N - 1 = (SELECT COUNT(DISTINCT e2.salary) ... WHERE e2.salary > e1.salary)` on large tables (O(N²) slow compared to `DENSE_RANK`!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find the 3rd highest distinct salary in `employees` using `DISTINCT` + `OFFSET/LIMIT`.",
        solution: `SELECT DISTINCT salary\nFROM employees\nWHERE salary IS NOT NULL\nORDER BY salary DESC\nOFFSET 2 LIMIT 1;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find all employees earning the 3rd highest salary using `DENSE_RANK()`.",
        solution: `WITH r AS (\n  SELECT emp_id, full_name, salary,\n         DENSE_RANK() OVER (ORDER BY salary DESC) AS dr\n  FROM employees WHERE salary IS NOT NULL\n)\nSELECT emp_id, full_name, salary FROM r WHERE dr = 3;`,
      },
      {
        difficulty: "Advanced",
        question: "Write the classic pre-window-function correlated subquery solution for the Nth highest salary (`N = 3`) and explain its time complexity.",
        solution: `-- O(N^2) correlated solution (know it for interviews, prefer DENSE_RANK in production!):\nSELECT DISTINCT e1.salary\nFROM employees e1\nWHERE 2 = (\n  SELECT COUNT(DISTINCT e2.salary)\n  FROM employees e2\n  WHERE e2.salary > e1.salary\n);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare the `DENSE_RANK()` approach vs. the correlated `COUNT(DISTINCT)` approach for Nth Highest Salary.",
        answer:
          "`DENSE_RANK()` sorts once in O(N log N) and returns both salary and matching employee rows. The correlated subquery runs in O(N²) without an index, though it works on legacy SQL engines without window functions.",
      },
      {
        difficulty: "Beginner",
        category: "Scenario",
        question: "What happens in PostgreSQL if you execute `OFFSET -1 LIMIT 1` when `n = 0`?",
        answer: "PostgreSQL throws `ERROR: OFFSET must not be negative`. Always validate `n >= 1` first.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query finding the 4th highest distinct `price` in `products` returning `NULL` if fewer than 4 distinct prices exist.",
        answer: "SELECT (SELECT DISTINCT price FROM products WHERE price IS NOT NULL ORDER BY price DESC OFFSET 3 LIMIT 1) AS fourth_highest;",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "In the correlated subquery `WHERE (N - 1) = (SELECT COUNT(DISTINCT e2.salary) FROM emp e2 WHERE e2.salary > e1.salary)`, why `N - 1`?",
        answer: "Because the Nth highest value has exactly `N - 1` distinct values strictly greater than it.",
      },
    ],
  }),

  makeSqlTopic({
    num: 129,
    slug: "find-duplicate-records",
    module: MOD,
    title: "Find Duplicate Records",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["interview-practice", "duplicates", "group-by", "having"],
    simpleAnalogy:
      "Finding duplicates is putting identical envelopes into the same pile (`GROUP BY`) and flagging any pile containing more than 1 envelope (`HAVING COUNT(*) > 1`)!",
    interviewPitch:
      "Two main ways to find duplicates: 1) **`GROUP BY col HAVING COUNT(*) > 1`** when you just need the duplicated keys and counts, and 2) **`COUNT(*) OVER (PARTITION BY col)` or `ROW_NUMBER()`** when you need to inspect every full duplicate row side-by-side (`id`, `created_at`, etc.).",
    definition:
      "Identifying rows that share identical values across one or more target columns where uniqueness was expected.",
    whyItMatters:
      "Essential before adding a `UNIQUE` index/constraint to dirty legacy tables (`CREATE UNIQUE INDEX` fails until duplicates are resolved!).",
    flowSteps: [
      "Summary only: `SELECT col, COUNT(*) FROM tbl GROUP BY col HAVING COUNT(*) > 1`",
      "Full duplicate rows: `WITH d AS (SELECT *, COUNT(*) OVER (PARTITION BY col) AS cnt FROM tbl) SELECT * FROM d WHERE cnt > 1`",
      "Case-insensitive check: `GROUP BY LOWER(TRIM(email))`",
    ],
    code: `-- 1. Summary of duplicated emails
SELECT LOWER(TRIM(email)) AS email_key, COUNT(*) AS dup_count
FROM contacts
GROUP BY 1
HAVING COUNT(*) > 1;

-- 2. Inspect ALL individual rows involved in duplicates (with their IDs!)
WITH flagged AS (
  SELECT id, email, created_at,
         COUNT(*) OVER (PARTITION BY LOWER(TRIM(email))) AS occurrences
  FROM contacts
)
SELECT id, email, created_at, occurrences
FROM flagged
WHERE occurrences > 1
ORDER BY email, id;`,
    expectedOutput: `   email_key   | dup_count
---------------+-----------
 sam@corp.com  |         2

 id |    email     | created_at | occurrences
----+--------------+------------+-------------
  4 | sam@corp.com | 2026-12-01 |           2
  9 | Sam@corp.com | 2026-12-05 |           2`,
    codeWalkthrough: [
      "Always check `LOWER(TRIM(email))` when auditing emails or usernames so `'Sam@corp.com'` and `'sam@corp.com '` are caught!",
      "Method 2 (`COUNT(*) OVER`) returns every offending row (`id = 4` AND `id = 9`), making manual review easy.",
    ],
    practicalUseCases: [
      "Cleaning legacy customer tables prior to `CREATE UNIQUE INDEX`.",
      "Detecting double-submitted orders or duplicate webhook deliveries.",
    ],
    commonMistakes: [
      "Using `COUNT(col)` instead of `COUNT(*)` when you also want to detect duplicate `NULL` rows.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all `email` values appearing more than once in `users`.",
        solution: `SELECT email, COUNT(*) AS cnt FROM users GROUP BY email HAVING COUNT(*) > 1;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find duplicate `(first_name, last_name, birth_date)` combinations in `patients` and show all matching patient IDs (`ARRAY_AGG(id)`).",
        solution: `SELECT first_name, last_name, birth_date, COUNT(*) AS cnt, ARRAY_AGG(id ORDER BY id) AS ids\nFROM patients\nGROUP BY first_name, last_name, birth_date\nHAVING COUNT(*) > 1;`,
      },
      {
        difficulty: "Advanced",
        question: "Return every complete row in `orders` that shares the exact same `(customer_id, total, order_date)` as at least one other row, using a window function.",
        solution: `WITH c AS (\n  SELECT *, COUNT(*) OVER (PARTITION BY customer_id, total, order_date) AS dup_cnt\n  FROM orders\n)\nSELECT * FROM c WHERE dup_cnt > 1 ORDER BY customer_id, order_id;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query returning all duplicate `phone` values in `customers`.",
        answer: "SELECT phone, COUNT(*) FROM customers GROUP BY phone HAVING COUNT(*) > 1;",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "When would you use `COUNT(*) OVER (PARTITION BY col)` instead of `GROUP BY col HAVING COUNT(*) > 1` to find duplicates?",
        answer:
          "`GROUP BY` collapses duplicates so you don't see individual `id`s or differing columns (`created_at`). `COUNT(*) OVER (PARTITION BY col)` keeps all rows visible so you can inspect every duplicate record.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You want to add `UNIQUE (email)` to `users`, and `ALTER TABLE` fails with `Key (email)=(a@b.com) is duplicated`. How do you find all offending rows?",
        answer: "Run `SELECT email, COUNT(*), ARRAY_AGG(id) FROM users GROUP BY email HAVING COUNT(*) > 1;`.",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "Can `HAVING` filter duplicates without `GROUP BY`?",
        answer: "No—finding duplicates across column values requires `GROUP BY` on those columns (or `PARTITION BY` in a window function).",
      },
    ],
  }),

  makeSqlTopic({
    num: 130,
    slug: "delete-duplicate-records",
    module: MOD,
    title: "Delete Duplicate Records",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["interview-practice", "deduplication", "delete", "row-number", "ctid"],
    simpleAnalogy:
      "Line up each group of duplicate cards by age (`PARTITION BY email ORDER BY id ASC`), hand out numbers `1, 2, 3`, keep #1, and shred everyone numbered `> 1`!",
    interviewPitch:
      "The cleanest PostgreSQL deduplication pattern uses `ROW_NUMBER() OVER (PARTITION BY dup_cols ORDER BY keep_col)` inside a CTE and deletes `WHERE id IN (SELECT id FROM ranked WHERE rn > 1)`. If the table lacks a Primary Key, use PostgreSQL's built-in physical `ctid` column—and follow up by adding a `UNIQUE` index so duplicates can never return!",
    definition:
      "Safely purging redundant duplicate rows from a table while deterministically keeping exactly one surviving row per duplicate key.",
    whyItMatters:
      "Classic real-world DBA & interview task—and doing it wrong can accidentally delete *both* copies or fail on tables without PKs.",
    flowSteps: [
      "Decide which row survives (`MIN(id)` oldest, or `MAX(created_at)` newest)",
      "Test selection first inside `BEGIN; ... SELECT ...`",
      "Delete via `ROW_NUMBER() > 1` or `DELETE ... USING` self-join",
      "Verify count, `COMMIT;`, and add `UNIQUE` constraint to prevent recurrence",
    ],
    code: `-- Pattern 1: Keep smallest id (oldest) using ROW_NUMBER() CTE
WITH ranked AS (
  SELECT id,
         ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(email)) ORDER BY id ASC) AS rn
  FROM contacts
)
DELETE FROM contacts
WHERE id IN (SELECT id FROM ranked WHERE rn > 1)
RETURNING id, email;

-- Pattern 2: Self-join USING (works directly without CTE)
DELETE FROM contacts c1
USING contacts c2
WHERE c1.email = c2.email AND c1.id > c2.id;`,
    expectedOutput: ` id |    email
----+--------------
  9 | Sam@corp.com
DELETE 1`,
    codeWalkthrough: [
      "Using `c1.id > c2.id` keeps the smallest `id` (`c2`) and deletes all larger duplicates (`c1`). Flip to `c1.id < c2.id` to keep the newest `id`!",
      "If `contacts` has NO `id` column at all, replace `id` with PostgreSQL's `ctid` (`c1.ctid > c2.ctid`)!",
      "If 90% of a huge table is duplicates, creating a deduplicated table via `CREATE TABLE clean AS SELECT DISTINCT ON (...)` and swapping tables is much faster than `DELETE`!",
    ],
    practicalUseCases: [
      "Cleaning duplicate emails before enforcing `CREATE UNIQUE INDEX`.",
      "Deduplicating double-ingested ETL event rows.",
    ],
    commonMistakes: [
      "Deleting `WHERE id NOT IN (SELECT MIN(id) ...)` when `id` or group key could misbehave, or forgetting `ORDER BY` in `ROW_NUMBER()`.",
      "Forgetting to add a `UNIQUE` constraint/index right after cleaning, allowing duplicates to reappear immediately.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Delete duplicate `contacts` sharing the same `email`, keeping the row with the smallest `id`, using `DELETE ... USING`.",
        solution: `DELETE FROM contacts a USING contacts b WHERE a.email = b.email AND a.id > b.id;`,
      },
      {
        difficulty: "Intermediate",
        question: "Delete duplicate `user_events` sharing `(user_id, event_name, occurred_at)`, keeping ONLY the row with the largest `id`, using a `ROW_NUMBER()` CTE.",
        solution: `WITH dups AS (\n  SELECT id, ROW_NUMBER() OVER (PARTITION BY user_id, event_name, occurred_at ORDER BY id DESC) AS rn\n  FROM user_events\n)\nDELETE FROM user_events WHERE id IN (SELECT id FROM dups WHERE rn > 1);`,
      },
      {
        difficulty: "Advanced",
        question: "Delete exact duplicate rows from a table `raw_import(name, email)` that has NO `id` / Primary Key column using PostgreSQL's `ctid`.",
        solution: `DELETE FROM raw_import a\nUSING raw_import b\nWHERE a.name IS NOT DISTINCT FROM b.name\n  AND a.email IS NOT DISTINCT FROM b.email\n  AND a.ctid > b.ctid;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a PostgreSQL query to delete duplicate `email` rows in `users(id, email)`, keeping only the lowest `id`.",
        answer: "DELETE FROM users u1 USING users u2 WHERE u1.email = u2.email AND u1.id > u2.id;",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How can you delete duplicate rows in PostgreSQL if the table has NO Primary Key or unique `id` column?",
        answer: "Use PostgreSQL's system tuple address `ctid` (either in `ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ctid)` or `a.ctid > b.ctid`).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "A 50-million-row table accidentally got loaded twice (25M duplicates). Is `DELETE` the best way to clean it?",
        answer:
          "No! Deleting 25M rows creates huge WAL logs and massive dead-tuple bloat. Instead, `CREATE TABLE tbl_clean AS SELECT DISTINCT ON (...) * FROM tbl;`, recreate indexes/constraints, and atomically swap names inside `BEGIN ... COMMIT` (or `TRUNCATE` + re-insert).",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `ctid` represent in PostgreSQL?",
        answer: "The physical location `(block_number, tuple_index)` of a row version within its table heap file.",
      },
    ],
  }),

  makeSqlTopic({
    num: 131,
    slug: "department-wise-highest-salary",
    module: MOD,
    title: "Department-wise Highest Salary",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["interview-practice", "top-n-per-group", "dense-rank", "distinct-on"],
    simpleAnalogy:
      "Instead of finding one company-wide top earner, split the company into department buckets (`PARTITION BY department`) and crown the #1 earner(s) inside every single bucket!",
    interviewPitch:
      "Department-wise highest salary (LeetCode #184 pattern) has two clean solutions: 1) `DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC)` + `WHERE dr = 1` (handles ties—returns all tied top earners in a department!), and 2) tuple `(dept_id, salary) IN (SELECT dept_id, MAX(salary) ... GROUP BY dept_id)`. If ties aren't needed, PostgreSQL's `DISTINCT ON (dept_id)` is even more concise!",
    definition:
      "Finding the highest salary (and corresponding employee details) within each department, properly handling ties.",
    whyItMatters:
      "The canonical Top-1-per-group relational pattern tested in nearly every data/backend interview.",
    flowSteps: [
      "Join `employees` with `departments`",
      "Partition by `dept_id` and rank by `salary DESC` via `DENSE_RANK()`",
      "Filter `WHERE drnk = 1` (keeps ties!)",
      "Alternative: `WHERE (dept_id, salary) IN (SELECT dept_id, MAX(salary) ...)`",
    ],
    code: `-- Solution 1: Window Function (keeps tied highest earners in a dept)
WITH ranked AS (
  SELECT
    d.dept_name,
    e.full_name,
    e.salary,
    DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC NULLS LAST) AS drnk
  FROM employees e
  JOIN departments d ON e.dept_id = d.dept_id
)
SELECT dept_name, full_name, salary
FROM ranked
WHERE drnk = 1;`,
    expectedOutput: `  dept_name  |  full_name  |  salary
-------------+-------------+----------
 Engineering | Aarav Mehta | 95000.00
 Product     | Priya Nair  | 88000.00`,
    codeWalkthrough: [
      "`DENSE_RANK() = 1` returns ALL employees tied at the max salary in a department (using `ROW_NUMBER()` would arbitrarily drop one of the tied winners).",
      "Use `LEFT JOIN` starting from `departments` if empty departments should still appear.",
    ],
    practicalUseCases: [
      "Top-selling product per category.",
      "Latest active order per customer.",
    ],
    commonMistakes: [
      "Grouping `SELECT dept_id, full_name, MAX(salary) FROM employees GROUP BY dept_id` (illegal SQL—`full_name` isn't grouped and doesn't bind to the MAX row!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find each department's maximum salary using a simple `GROUP BY` (just `dept_id` and `max_salary`).",
        solution: `SELECT department, MAX(salary) AS max_salary FROM employees GROUP BY department;`,
      },
      {
        difficulty: "Intermediate",
        question: "Return `(dept_name, full_name, salary)` for the highest earner(s) in each department using tuple `(dept_id, salary) IN (...)`.",
        solution: `SELECT d.dept_name, e.full_name, e.salary\nFROM employees e\nJOIN departments d ON e.dept_id = d.dept_id\nWHERE (e.dept_id, e.salary) IN (\n  SELECT dept_id, MAX(salary) FROM employees GROUP BY dept_id\n);`,
      },
      {
        difficulty: "Advanced",
        question: "Return strictly 1 top earner per department (tie-breaking by earliest `hired_at`) using PostgreSQL's `DISTINCT ON`.",
        solution: `SELECT DISTINCT ON (d.dept_id) d.dept_name, e.full_name, e.salary\nFROM employees e\nJOIN departments d ON e.dept_id = d.dept_id\nORDER BY d.dept_id, e.salary DESC NULLS LAST, e.hired_at ASC;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare `DENSE_RANK() = 1` vs. `DISTINCT ON` for Department-wise Highest Salary.",
        answer:
          "`DENSE_RANK() = 1` returns ALL employees tied for the highest salary in a department. `DISTINCT ON (dept_id)` always returns strictly ONE row per department (whichever comes first in `ORDER BY`).",
      },
      {
        difficulty: "Beginner",
        category: "Scenario",
        question: "Why can't you just write `SELECT department, full_name, MAX(salary) FROM employees GROUP BY department;` in PostgreSQL?",
        answer:
          "Because `full_name` is neither in `GROUP BY` nor aggregated—SQL wouldn't know which employee's name to display if multiple people exist in the department.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query returning the highest-priced product(s) in every `category` using `RANK()` or `DENSE_RANK()`.",
        answer:
          "WITH p AS (SELECT category, name, price, DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) AS r FROM products) SELECT category, name, price FROM p WHERE r = 1;",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "Does `RANK() = 1` behave identically to `DENSE_RANK() = 1` for finding strictly the #1 maximum per group?",
        answer: "Yes! Both assign `1` to all rows tied for the top position.",
      },
    ],
  }),

  makeSqlTopic({
    num: 132,
    slug: "employees-without-departments",
    module: MOD,
    title: "Employees Without Departments",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["interview-practice", "anti-join", "left-join", "not-exists"],
    simpleAnalogy:
      "Finding orphan records is checking every employee badge against the official `departments` roster: anyone whose `dept_id` is `NULL` or points to a missing/deleted department gets flagged!",
    interviewPitch:
      "Finding records without a matching parent (`Employees Without Departments` / `Customers Who Never Ordered`) tests the **Anti-Join** pattern. Use `LEFT JOIN ... WHERE d.dept_id IS NULL` or `WHERE NOT EXISTS (...)`—and explicitly avoid `NOT IN` unless `NULL`s are filtered out!",
    definition:
      "Identifying rows in Table A that either have a `NULL` foreign key or no corresponding matching parent row in Table B.",
    whyItMatters:
      "Classic interview check for anti-joins, `NULL` safety (`NOT EXISTS` vs `NOT IN`), and data-integrity audits.",
    flowSteps: [
      "Option A: `LEFT JOIN departments d ON e.dept_id = d.dept_id WHERE d.dept_id IS NULL`",
      "Option B: `WHERE NOT EXISTS (SELECT 1 FROM departments d WHERE d.dept_id = e.dept_id)`",
      "Avoid `NOT IN (SELECT dept_id FROM departments)` if NULLs can exist!",
    ],
    code: `-- Approach 1: LEFT JOIN anti-join (handles both NULL dept_id & missing dept_id!)
SELECT e.emp_id, e.full_name, e.dept_id
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.dept_id
WHERE d.dept_id IS NULL;

-- Approach 2: NOT EXISTS (NULL-safe & fast Anti-Join)
SELECT e.emp_id, e.full_name, e.dept_id
FROM employees e
WHERE NOT EXISTS (
  SELECT 1 FROM departments d WHERE d.dept_id = e.dept_id
);`,
    expectedOutput: ` emp_id | full_name | dept_id
--------+-----------+---------
      4 | Kabir Sen |    NULL`,
    codeWalkthrough: [
      "Notice `WHERE d.dept_id IS NULL` catches BOTH `e.dept_id IS NULL` AND broken orphan IDs (like `e.dept_id = 999` where department `999` doesn't exist).",
      "If you only checked `WHERE e.dept_id IS NULL`, you would miss invalid non-null orphan `dept_id`s when Foreign Keys weren't enforced!",
    ],
    practicalUseCases: [
      "Auditing orphan records before adding a `FOREIGN KEY` constraint (`NOT VALID`).",
      "Finding customers who never placed an order / products never sold.",
    ],
    commonMistakes: [
      "Writing `WHERE e.dept_id NOT IN (SELECT dept_id FROM departments)` (fails completely if any department row has `NULL`!).",
      "Checking only `WHERE e.dept_id IS NULL` and missing dangling invalid IDs.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all employees whose `dept_id` is `NULL` or doesn't exist in `departments` using `LEFT JOIN`.",
        solution: `SELECT e.emp_id, e.full_name\nFROM employees e\nLEFT JOIN departments d ON e.dept_id = d.dept_id\nWHERE d.dept_id IS NULL;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find all `departments` that have zero employees assigned to them using `NOT EXISTS`.",
        solution: `SELECT d.dept_id, d.dept_name\nFROM departments d\nWHERE NOT EXISTS (SELECT 1 FROM employees e WHERE e.dept_id = d.dept_id);`,
      },
      {
        difficulty: "Advanced",
        question: "Find orphan `orders` referencing a `customer_id` missing from `customers` AND delete them in one safe `RETURNING` statement.",
        solution: `DELETE FROM orders o\nWHERE NOT EXISTS (\n  SELECT 1 FROM customers c WHERE c.customer_id = o.customer_id\n)\nRETURNING o.order_id, o.customer_id;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write two different NULL-safe SQL queries to find customers who have never placed an order.",
        answer:
          "1) `SELECT c.* FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL;` 2) `SELECT c.* FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);`",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between checking `WHERE e.dept_id IS NULL` vs. `LEFT JOIN departments d ... WHERE d.dept_id IS NULL`?",
        answer:
          "`e.dept_id IS NULL` only finds employees with `NULL`. `LEFT JOIN ... WHERE d.dept_id IS NULL` catches both `NULL`s AND invalid/orphan `dept_id`s that no longer exist in `departments`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How does PostgreSQL execute `LEFT JOIN ... WHERE d.dept_id IS NULL` internally?",
        answer:
          "PostgreSQL's planner recognizes the anti-join pattern and typically executes a `Hash Anti Join` or `Merge Anti Join`, stopping as soon as a match is found instead of building all matches.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What is an **Anti-Join** in relational algebra / SQL?",
        answer: "An operation returning rows from Table A that have NO matching row in Table B.",
      },
    ],
  }),

  makeSqlTopic({
    num: 133,
    slug: "top-3-salaries-per-department",
    module: MOD,
    title: "Top 3 Salaries Per Department",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["interview-practice", "top-n-per-group", "dense-rank"],
    simpleAnalogy:
      "Partition employees by department, hand out dense ranks `1, 2, 3...` from highest salary to lowest, and keep everyone holding rank `<= 3`!",
    interviewPitch:
      "The Top-3-Salaries-Per-Department problem (LeetCode #185 Hard) is solved in 5 lines using `DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC)` inside a CTE and filtering `WHERE drnk <= 3`. `DENSE_RANK()` is mandatory here because 'top 3 unique salaries' requires preserving ties without skipping ranks!",
    definition:
      "Retrieving all employees whose salary ranks among the top 3 distinct salary amounts within their respective department.",
    whyItMatters:
      "Listed as a 'Hard' SQL problem on interview platforms, yet trivially clean once you master Window Functions + CTEs.",
    flowSteps: [
      "Join `employees` and `departments`",
      "Compute `DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC NULLS LAST)`",
      "Filter outer query `WHERE drnk <= 3`",
      "Order neatly by `dept_name, salary DESC`",
    ],
    code: `WITH ranked_salaries AS (
  SELECT
    d.dept_name,
    e.full_name,
    e.salary,
    DENSE_RANK() OVER (
      PARTITION BY e.dept_id
      ORDER BY e.salary DESC NULLS LAST
    ) AS drnk
  FROM employees e
  JOIN departments d ON e.dept_id = d.dept_id
)
SELECT dept_name, full_name, salary
FROM ranked_salaries
WHERE drnk <= 3
ORDER BY dept_name ASC, salary DESC;`,
    expectedOutput: `  dept_name  |  full_name  |  salary
-------------+-------------+----------
 Engineering | Aarav Mehta | 95000.00
 Engineering | Rohan Das   | 72000.00
 Product     | Priya Nair  | 88000.00`,
    codeWalkthrough: [
      "Suppose Engineering has `[100k, 90k, 90k, 80k, 70k]`: `DENSE_RANK` assigns `[1, 2, 2, 3, 4]`, returning all four employees earning `100k, 90k, 90k, 80k`!",
      "If the prompt instead asks for strictly 'at most 3 employees per department' (breaking ties arbitrarily), swap `DENSE_RANK()` for `ROW_NUMBER()`.",
    ],
    practicalUseCases: [
      "Top 3 bestselling products per category.",
      "Most recent 3 logins or orders per user.",
    ],
    commonMistakes: [
      "Using `RANK()` instead of `DENSE_RANK()` (on `[100k, 100k, 90k, 80k]`, `RANK()` gives `1, 1, 3, 4` and wrongly drops `80k`!).",
      "Using `LIMIT 3` globally (limits the entire query to 3 rows instead of 3 per department!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find the top 3 highest-paid employees across the entire company (ignoring departments).",
        solution: `SELECT full_name, salary FROM employees ORDER BY salary DESC NULLS LAST LIMIT 3;`,
      },
      {
        difficulty: "Intermediate",
        question: "Return the top 3 distinct salaries (and matching employees) per `department` using `DENSE_RANK()`.",
        solution: `WITH r AS (\n  SELECT department, full_name, salary,\n         DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC NULLS LAST) AS dr\n  FROM employees\n)\nSELECT department, full_name, salary FROM r WHERE dr <= 3 ORDER BY department, salary DESC;`,
      },
      {
        difficulty: "Advanced",
        question: "Return the latest 3 orders per `customer_id` using PostgreSQL `LEFT JOIN LATERAL (... LIMIT 3)`.",
        solution: `SELECT c.customer_id, c.full_name, o.order_id, o.order_date, o.total\nFROM customers c\nCROSS JOIN LATERAL (\n  SELECT order_id, order_date, total\n  FROM orders\n  WHERE customer_id = c.customer_id\n  ORDER BY order_date DESC, order_id DESC\n  LIMIT 3\n) o;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why must LeetCode's 'Department Top Three Salaries' use `DENSE_RANK()` instead of `RANK()` or `ROW_NUMBER()`?",
        answer:
          "`DENSE_RANK()` ensures tied salaries share the same rank AND no rank numbers are skipped (`1, 1, 2, 3`), whereas `RANK()` skips `2` (`1, 1, 3, 4`) and `ROW_NUMBER()` drops tied earners.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Suppose `orders` has 50 million rows and an index on `(customer_id, order_date DESC)`, and you only need the top 3 orders for 10 specific customers. Is `ROW_NUMBER()` or `LATERAL` faster?",
        answer:
          "`CROSS JOIN LATERAL (... ORDER BY order_date DESC LIMIT 3)` is vastly faster for targeted sets because PostgreSQL executes 10 tiny index lookups (`LIMIT 3`) instead of scanning/sorting the whole 50M-row table!",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write the CTE + window query to get the top 3 highest-scoring students per `subject`.",
        answer:
          "WITH s AS (SELECT subject, student_name, score, DENSE_RANK() OVER (PARTITION BY subject ORDER BY score DESC) AS r FROM grades) SELECT subject, student_name, score FROM s WHERE r <= 3;",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How could you solve 'Top 3 Salaries per Department' in an older SQL engine without window functions?",
        answer:
          "Count how many distinct salaries in the same department are strictly greater: `WHERE 3 > (SELECT COUNT(DISTINCT e2.salary) FROM employees e2 WHERE e2.dept_id = e1.dept_id AND e2.salary > e1.salary)`.",
      },
    ],
  }),

  makeSqlTopic({
    num: 134,
    slug: "find-missing-records",
    module: MOD,
    title: "Find Missing Records",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["interview-practice", "gaps", "generate-series", "anti-join"],
    simpleAnalogy:
      "To spot which puzzle pieces or calendar days are missing from your table, lay down a complete ruler (`generate_series(1, max_id)` or calendar dates) and `LEFT JOIN` your table against it—wherever your table is `NULL`, that piece is missing!",
    interviewPitch:
      "Finding missing IDs, skipped invoice numbers, or zero-activity dates uses PostgreSQL's `generate_series()` paired with `LEFT JOIN ... WHERE tbl.id IS NULL` (or `EXCEPT` / `LEAD()`). For huge ranges where `generate_series` would be huge, `LEAD(id) OVER (ORDER BY id)` detects exact gap intervals `(id + 1, next_id - 1)` in one pass!",
    definition:
      "Identifying missing sequential numbers, missing calendar dates, or unmatched expected records between a reference sequence and an actual table.",
    whyItMatters:
      "Used to audit skipped invoice/check numbers, fill zero-revenue days on charts, and reconcile synced tables.",
    flowSteps: [
      "Small/bounded series or dates -> `generate_series()` + `LEFT JOIN ... WHERE IS NULL`",
      "Sparse massive ID ranges -> `LEAD(id) OVER (ORDER BY id)` where `next_id - id > 1`",
      "Two tables comparison -> `EXCEPT` or `NOT EXISTS`",
    ],
    code: `-- 1. Find missing IDs between 1 and MAX(id) using generate_series
SELECT s.id AS missing_id
FROM generate_series(1, (SELECT COALESCE(MAX(emp_id), 0) FROM employees)) AS s(id)
LEFT JOIN employees e ON s.id = e.emp_id
WHERE e.emp_id IS NULL;

-- 2. Find missing gap ranges in large sparse sequences using LEAD()
WITH gaps AS (
  SELECT emp_id, LEAD(emp_id) OVER (ORDER BY emp_id) AS next_id
  FROM employees
)
SELECT emp_id + 1 AS gap_start, next_id - 1 AS gap_end
FROM gaps
WHERE next_id - emp_id > 1;`,
    expectedOutput: ` missing_id
------------
          3

 gap_start | gap_end
-----------+---------
         3 |       3`,
    codeWalkthrough: [
      "`generate_series(start, stop, step)` is a signature PostgreSQL set-returning superpower—supporting integers AND timestamps/dates!",
      "For sparse IDs spanning `1` to `100,000,000`, `LEAD()` avoids generating 100 million numbers in memory!",
    ],
    practicalUseCases: [
      "Filling zero-sale days in daily analytics charts.",
      "Auditing gaps in legally sequential invoice numbers.",
    ],
    commonMistakes: [
      "Running `generate_series(1, 1000000000)` on sparse IDs when `LEAD()` finds gaps instantaneously.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all missing integers between `1` and `10` not present in `nums(n)` using `generate_series`.",
        solution: `SELECT gs AS missing_num\nFROM generate_series(1, 10) AS gs\nLEFT JOIN nums ON gs = nums.n\nWHERE nums.n IS NULL;`,
      },
      {
        difficulty: "Intermediate",
        question: "Report daily order counts for `'2026-12-01'` to `'2026-12-07'`, showing `0` for days with no orders.",
        solution: `SELECT d::DATE AS day, COUNT(o.order_id) AS order_count\nFROM generate_series('2026-12-01'::DATE, '2026-12-07'::DATE, '1 day') d\nLEFT JOIN orders o ON o.order_date::DATE = d::DATE\nGROUP BY 1\nORDER BY 1;`,
      },
      {
        difficulty: "Advanced",
        question: "Given `customers(customer_id)` and `orders(customer_id)` (which may contain orphan IDs), find `customer_id`s missing in `customers` using `EXCEPT`.",
        solution: `SELECT customer_id FROM orders WHERE customer_id IS NOT NULL\nEXCEPT\nSELECT customer_id FROM customers;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "When should you use `generate_series()` vs. `LEAD()` to find missing IDs?",
        answer:
          "Use `generate_series()` when you want every single missing value listed (or for continuous date calendars). Use `LEAD()` when IDs span millions/billions and you only need `(gap_start, gap_end)` ranges.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a PostgreSQL query generating every date in December 2026 and finding dates missing from `daily_reports(report_date)`.",
        answer:
          "SELECT d::DATE FROM generate_series('2026-12-01'::DATE, '2026-12-31'::DATE, '1 day') d WHERE NOT EXISTS (SELECT 1 FROM daily_reports r WHERE r.report_date = d::DATE);",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "In the daily report query `generate_series(...) LEFT JOIN orders`, why must you write `COUNT(o.order_id)` instead of `COUNT(*)`?",
        answer: "`COUNT(*)` counts the `NULL`-padded row on zero-order days as `1` instead of `0`; `COUNT(o.order_id)` skips `NULL`s and accurately returns `0`.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `generate_series()` return in PostgreSQL?",
        answer: "A Set-Returning Function (SRF) producing a series of numbers or timestamps from `start` to `stop` by `step`.",
      },
    ],
  }),

  makeSqlTopic({
    num: 135,
    slug: "running-salary-total",
    module: MOD,
    title: "Running Salary Total",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["interview-practice", "running-total", "window-functions", "budget"],
    simpleAnalogy:
      "Hiring on a budget: sort candidates cheapest-first (or by hire date) and keep a running sum of salaries until you hit the maximum budget ceiling!",
    interviewPitch:
      "Running Salary Total combines `SUM(salary) OVER (ORDER BY ... ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)` (with optional `PARTITION BY department`) to track cumulative payroll—frequently used in interview problems like 'maximum number of hires within a $X budget' or 'cumulative department payroll'.",
    definition:
      "Calculating cumulative salary totals across employees (overall or per department) ordered by salary, hire date, or ID.",
    whyItMatters:
      "Combines window frames (`ROWS` vs `RANGE`), partitioning, and threshold filtering inside a single interview question.",
    flowSteps: [
      "Choose ordering (`ORDER BY hired_at, emp_id` or `ORDER BY salary ASC` for budget)",
      "Optional `PARTITION BY department` for per-dept running total",
      "Use `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` to prevent tie jumps",
      "Filter in outer CTE (e.g., `WHERE running_sal <= budget`)",
    ],
    code: `-- Running payroll total per department ordered by hire date
SELECT
  department,
  emp_id,
  full_name,
  hired_at,
  salary,
  SUM(salary) OVER (
    PARTITION BY department
    ORDER BY hired_at ASC, emp_id ASC
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS dept_running_payroll
FROM employees;`,
    expectedOutput: ` department  | emp_id |  full_name  |  hired_at  |  salary  | dept_running_payroll
-------------+--------+-------------+------------+----------+----------------------
 Engineering |      1 | Aarav Mehta | 2024-01-10 | 95000.00 |             95000.00
 Engineering |      3 | Rohan Das   | 2025-03-15 | 72000.00 |            167000.00
 Product     |      2 | Priya Nair  | 2024-06-01 | 88000.00 |             88000.00`,
    codeWalkthrough: [
      "Always pair `ORDER BY hired_at` with a unique tie-breaker (`emp_id`) AND `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` so two people hired on the same day accumulate cleanly step-by-step.",
    ],
    practicalUseCases: [
      "Budget-constrained hiring ('how many Juniors/Seniors can we hire within $70k?').",
      "Tracking cumulative payroll growth over hiring quarters.",
    ],
    commonMistakes: [
      "Leaving out `ROWS BETWEEN ...` when two employees share the same `salary` or `hired_at`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Compute the company-wide running salary total ordered by `emp_id ASC`.",
        solution: `SELECT emp_id, full_name, salary,\n       SUM(salary) OVER (ORDER BY emp_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total\nFROM employees;`,
      },
      {
        difficulty: "Intermediate",
        question: "Given a total hiring budget of `170000`, find how many employees (picking lowest salaries first) can be hired without exceeding the budget.",
        solution: `WITH cum AS (\n  SELECT emp_id, full_name, salary,\n         SUM(salary) OVER (ORDER BY salary ASC, emp_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cum_sal\n  FROM employees\n)\nSELECT emp_id, full_name, salary, cum_sal FROM cum WHERE cum_sal <= 170000;`,
      },
      {
        difficulty: "Advanced",
        question: "LeetCode #2004 style: With a total budget of `200000`, hire as many `'Senior'` candidates as possible first, then use remaining budget to hire as many `'Junior'` candidates as possible!",
        solution: `WITH seniors AS (\n  SELECT emp_id, 'Senior' AS level, salary,\n         SUM(salary) OVER (ORDER BY salary ASC, emp_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cum_sal\n  FROM candidates WHERE experience = 'Senior'\n),\nhired_seniors AS (\n  SELECT emp_id, level, salary FROM seniors WHERE cum_sal <= 200000\n),\nremaining AS (\n  SELECT 200000 - COALESCE((SELECT SUM(salary) FROM hired_seniors), 0) AS rem_budget\n),\njuniors AS (\n  SELECT emp_id, 'Junior' AS level, salary,\n         SUM(salary) OVER (ORDER BY salary ASC, emp_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cum_sal\n  FROM candidates WHERE experience = 'Junior'\n)\nSELECT emp_id, level, salary FROM hired_seniors\nUNION ALL\nSELECT j.emp_id, j.level, j.salary FROM juniors j, remaining r WHERE j.cum_sal <= r.rem_budget;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write the PostgreSQL window clause for a cumulative salary sum per `department` ordered by `emp_id`.",
        answer: "SUM(salary) OVER (PARTITION BY department ORDER BY emp_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "In the 'hire seniors then juniors within budget' problem, what happens if zero seniors fit inside the budget?",
        answer: "Always wrap the senior spend subquery in `COALESCE(..., 0)` so remaining budget stays `200000` instead of becoming `NULL`!",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What changes if you replace `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` with `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` when ordering by `salary`?",
        answer: "Two employees with the same salary will both receive the combined sum of both salaries instead of accumulating one at a time.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Why must `WHERE cum_sal <= 170000` live in an outer query/CTE rather than alongside `SUM() OVER ()`?",
        answer: "Because SQL evaluates `WHERE` before Window Functions are computed.",
      },
    ],
  }),

  makeSqlTopic({
    num: 136,
    slug: "consecutive-records",
    module: MOD,
    title: "Consecutive Records",
    difficulty: "Advanced",
    readTime: "6 min",
    tags: ["interview-practice", "gaps-and-islands", "consecutive", "lag-lead"],
    simpleAnalogy:
      "Spot a 3-in-a-row streak in two ways: for fixed 3-row streaks (`num` repeats 3 times), peek at `LAG` and `LEAD`; for arbitrary-length streaks ('3+ consecutive days active'), use the **Gaps & Islands** trick (`date - ROW_NUMBER()` stays constant for every day in a streak!).",
    interviewPitch:
      "Consecutive Records (LeetCode #180 Consecutive Numbers & #601 / Streaks) tests two classic techniques: 1) **`LAG`/`LEAD`** for fixed N-in-a-row (`val = LAG(val, 1) AND val = LEAD(val, 1)`), and 2) **Gaps and Islands** (`row_id - ROW_NUMBER() OVER (ORDER BY row_id)` or `event_date - (ROW_NUMBER() OVER (...))::INT`) which maps any unbroken consecutive streak onto a constant group key so you can find streaks of arbitrary length!",
    definition:
      "Detecting sequences of N or more consecutive rows or dates sharing a condition (fixed-length runs or arbitrary-length Gaps & Islands streaks).",
    whyItMatters:
      "One of the most famous Advanced SQL interview patterns (login streaks, stadium traffic bursts, consecutive identical log values).",
    flowSteps: [
      "Fixed length (e.g., 3 identical consecutive rows): `LAG(num, 1)` and `LEAD(num, 1)`",
      "Arbitrary streak length (Gaps & Islands): compute `grp = seq_num - ROW_NUMBER()`",
      "Group by `grp` (and user_id) -> `COUNT(*) >= 3`, `MIN(dt)`, `MAX(dt)`",
    ],
    code: `-- Pattern 1: LeetCode #180 — Numbers appearing >= 3 times consecutively
WITH neighbors AS (
  SELECT
    num,
    LAG(num, 1) OVER (ORDER BY id) AS prev_num,
    LEAD(num, 1) OVER (ORDER BY id) AS next_num
  FROM logs
)
SELECT DISTINCT num AS consecutive_nums
FROM neighbors
WHERE num = prev_num AND num = next_num;

-- Pattern 2: Gaps & Islands — Users active >= 3 consecutive calendar days!
WITH distinct_days AS (
  SELECT DISTINCT user_id, login_date::DATE AS dt FROM user_logins
),
islands AS (
  SELECT
    user_id,
    dt,
    dt - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY dt))::INT AS island_grp
  FROM distinct_days
)
SELECT user_id, MIN(dt) AS streak_start, MAX(dt) AS streak_end, COUNT(*) AS streak_days
FROM islands
GROUP BY user_id, island_grp
HAVING COUNT(*) >= 3;`,
    expectedOutput: ` consecutive_nums
------------------
                1

 user_id | streak_start | streak_end | streak_days
---------+--------------+------------+-------------
       1 | 2026-12-01   | 2026-12-04 |           4`,
    codeWalkthrough: [
      "Why does `dt - ROW_NUMBER()` work? Suppose dates are `Dec 1, Dec 2, Dec 3` (`rn = 1, 2, 3`): `Dec 1 - 1 = Nov 30`, `Dec 2 - 2 = Nov 30`, `Dec 3 - 3 = Nov 30`! The moment a day is skipped (`Dec 5`, `rn = 4`), `Dec 5 - 4 = Dec 1`—a brand-new island group!",
      "Always `SELECT DISTINCT user_id, login_date::DATE` first so multiple logins on the same day don't break the `ROW_NUMBER()` alignment!",
    ],
    practicalUseCases: [
      "Duolingo / GitHub daily login streaks.",
      "Detecting 3+ consecutive failed server health checks or high-traffic days.",
    ],
    commonMistakes: [
      "Forgetting to deduplicate same-day logins before running `dt - ROW_NUMBER()` (2 logins on Dec 2 increments `rn` twice and breaks the streak!).",
      "Assuming `logs.id` has no gaps in LeetCode #180 (using `LAG`/`LEAD` ordered by `id` works even if IDs have gaps, whereas `id + 1` self-joins break on gaps!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all numbers appearing at least 3 times consecutively in `logs(id, num)` using `LAG` and `LEAD`.",
        solution: `WITH t AS (\n  SELECT num, LAG(num, 1) OVER (ORDER BY id) AS p, LEAD(num, 1) OVER (ORDER BY id) AS n\n  FROM logs\n)\nSELECT DISTINCT num FROM t WHERE num = p AND num = n;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find the longest login streak (in days) for each `user_id` from `user_logins(user_id, login_at)` using Gaps & Islands.",
        solution: `WITH d AS (SELECT DISTINCT user_id, login_at::DATE AS dt FROM user_logins),\nislands AS (\n  SELECT user_id, dt, dt - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY dt)::INT AS grp\n  FROM d\n),\nstreaks AS (\n  SELECT user_id, grp, COUNT(*) AS len FROM islands GROUP BY user_id, grp\n)\nSELECT user_id, MAX(len) AS longest_streak FROM streaks GROUP BY user_id;`,
      },
      {
        difficulty: "Advanced",
        question: "LeetCode #601 style: Find rows in `stadium(id, visit_date, people)` with `>= 3` consecutive rows having `people >= 100`.",
        solution: `WITH high AS (\n  SELECT id, visit_date, people,\n         id - ROW_NUMBER() OVER (ORDER BY id) AS grp\n  FROM stadium\n  WHERE people >= 100\n),\nstreaks AS (\n  SELECT *, COUNT(*) OVER (PARTITION BY grp) AS streak_len FROM high\n)\nSELECT id, visit_date, people FROM streaks WHERE streak_len >= 3 ORDER BY visit_date;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "Explain the math behind the **Gaps & Islands** technique (`date - ROW_NUMBER()`).",
        answer:
          "When both the date and `ROW_NUMBER()` increment by +1 on consecutive days, their difference `date - row_number` remains identical (forming one 'island'). Any gap in dates makes `date` jump faster than `row_number`, changing the difference to a new constant for the next island.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why must you deduplicate `(user_id, login_date::DATE)` before applying `date - ROW_NUMBER()` for daily login streaks?",
        answer:
          "If a user logs in twice on Monday, `ROW_NUMBER()` increments by +1 while `date` increments by +0, shifting the difference and falsely splitting an unbroken streak.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why is `LAG`/`LEAD` safer than `JOIN logs l2 ON l1.id = l2.id - 1` for Consecutive Numbers?",
        answer: "Because `LAG`/`LEAD` scans the table once in O(N log N) and doesn't break if `id`s have gaps (e.g., `1, 2, 4, 5`).",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query finding users who made purchases on at least 2 consecutive days.",
        answer:
          "WITH d AS (SELECT DISTINCT user_id, order_date::DATE AS dt FROM orders), g AS (SELECT user_id, dt, LAG(dt) OVER (PARTITION BY user_id ORDER BY dt) AS prev FROM d) SELECT DISTINCT user_id FROM g WHERE dt - prev = 1;",
      },
    ],
  }),

  makeSqlTopic({
    num: 137,
    slug: "complex-join-problems",
    module: MOD,
    title: "Complex JOIN Problems",
    difficulty: "Advanced",
    readTime: "6 min",
    tags: ["interview-practice", "joins", "lateral", "relational-division"],
    simpleAnalogy:
      "Complex joins test whether you can combine 3–4 tables *without* multiplying numbers accidentally, preserve zero-activity rows cleanly, or answer tricky questions like 'users who bought EVERY required item' (**Relational Division**)!",
    interviewPitch:
      "Senior SQL join problems test: 1) avoiding fan-out multiplication when joining two `1:N` child tables (pre-aggregate in CTEs first!), 2) conditional `LEFT JOIN` filtering in `ON` vs `WHERE`, 3) `CROSS JOIN LATERAL` for top-N-per-row lookups, and 4) Relational Division ('customers who bought all products in category X').",
    definition:
      "Multi-table, non-trivial join patterns requiring pre-aggregation, lateral correlation, range overlap joins, or relational division.",
    whyItMatters:
      "Real interview case studies almost always probe fan-out bugs, non-equi range joins, and relational division.",
    flowSteps: [
      "1. Pre-aggregate independent 1:N child tables before joining to parent (no fan-out!)",
      "2. Put right-table optional filters in `LEFT JOIN ... ON`, not `WHERE`",
      "3. Non-equi joins: `ON event_ts BETWEEN promo_start AND promo_end`",
      "4. Relational division: `HAVING COUNT(DISTINCT item) = (SELECT COUNT(*) FROM required)`",
    ],
    code: `-- Relational Division: Customers who bought EVERY product in 'Core' category
SELECT o.customer_id
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
JOIN products p ON oi.product_id = p.product_id
WHERE p.category = 'Core'
GROUP BY o.customer_id
HAVING COUNT(DISTINCT p.product_id) = (
  SELECT COUNT(*) FROM products WHERE category = 'Core'
);`,
    expectedOutput: ` customer_id
-------------
           1`,
    codeWalkthrough: [
      "`COUNT(DISTINCT p.product_id)` ensures buying the *same* Core product twice doesn't falsely satisfy buying 2 different Core products!",
      "Non-equi joins (joining price tiers or promo periods where `order_date BETWEEN p.valid_from AND p.valid_to`) are common in billing & ad-tech.",
    ],
    practicalUseCases: [
      "Customer 360 summary joining `customers` + aggregated `orders` + aggregated `reviews` + aggregated `tickets`.",
      "Matching time-stamped events to historical pricing/exchange-rate intervals.",
    ],
    commonMistakes: [
      "Joining `customers → orders → tickets` directly and getting `SUM(order_total)` multiplied by the number of support tickets!",
      "Using `COUNT(p.product_id)` instead of `COUNT(DISTINCT p.product_id)` in relational division.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "List every `customer` with their count of `'paid'` orders (0 if none) by putting the status filter correctly inside `LEFT JOIN ... ON`.",
        solution: `SELECT c.customer_id, c.full_name, COUNT(o.order_id) AS paid_orders\nFROM customers c\nLEFT JOIN orders o ON c.customer_id = o.customer_id AND o.status = 'paid'\nGROUP BY c.customer_id, c.full_name;`,
      },
      {
        difficulty: "Intermediate",
        question: "Match each order `(order_id, order_date, total)` to the active discount rate in `promos(promo_code, start_date, end_date, discount_pct)` using a non-equi `LEFT JOIN`.",
        solution: `SELECT o.order_id, o.order_date, o.total, COALESCE(pr.discount_pct, 0) AS discount_pct\nFROM orders o\nLEFT JOIN promos pr ON o.order_date BETWEEN pr.start_date AND pr.end_date;`,
      },
      {
        difficulty: "Advanced",
        question: "Compute a safe Customer 360 table showing `(customer_id, full_name, total_spent, ticket_count)` without `1:N` fan-out multiplication.",
        solution: `WITH ord_agg AS (\n  SELECT customer_id, SUM(total) AS total_spent FROM orders GROUP BY customer_id\n),\ntix_agg AS (\n  SELECT customer_id, COUNT(*) AS ticket_count FROM tickets GROUP BY customer_id\n)\nSELECT c.customer_id, c.full_name,\n       COALESCE(o.total_spent, 0) AS total_spent,\n       COALESCE(t.ticket_count, 0) AS ticket_count\nFROM customers c\nLEFT JOIN ord_agg o ON c.customer_id = o.customer_id\nLEFT JOIN tix_agg t ON c.customer_id = t.customer_id;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Explain **Relational Division** and how you solve 'Find users who completed ALL mandatory onboarding courses'.",
        answer:
          "Join `user_completions` with `courses WHERE is_mandatory = TRUE`, `GROUP BY user_id`, and filter `HAVING COUNT(DISTINCT course_id) = (SELECT COUNT(*) FROM courses WHERE is_mandatory = TRUE)`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why does `SELECT c.id, SUM(o.total), SUM(r.amount) FROM customers c LEFT JOIN orders o ... LEFT JOIN refunds r ...` produce wrong sums?",
        answer:
          "Joining two independent `1:N` tables (`orders` and `refunds`) produces `(#orders × #refunds)` rows per customer, inflating both sums! Pre-aggregate `orders` and `refunds` in separate CTEs before joining to `customers`.",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "What is a **Non-Equi Join**?",
        answer: "A join whose `ON` condition uses comparison operators other than `=` (such as `BETWEEN`, `<`, `>`, or range containment `@>`).",
      },
      {
        difficulty: "Advanced",
        category: "Query-Writing",
        question: "Write a query finding overlapping intervals in `bookings(id, start_dt, end_dt)` (`a.id < b.id`).",
        answer:
          "SELECT a.id AS b1, b.id AS b2 FROM bookings a JOIN bookings b ON a.id < b.id AND a.start_dt < b.end_dt AND b.start_dt < a.end_dt;",
      },
    ],
  }),

  makeSqlTopic({
    num: 138,
    slug: "real-world-sql-queries",
    module: MOD,
    title: "Real-world SQL Queries",
    difficulty: "Advanced",
    readTime: "6 min",
    tags: ["interview-practice", "cohort-retention", "funnel", "production-sql"],
    simpleAnalogy:
      "Real-world production SQL combines everything you learned—CTEs, `DATE_TRUNC`, `FILTER`, Window Functions, and Keyset Pagination—into end-to-end business queries like Retention Cohorts and Conversion Funnels!",
    interviewPitch:
      "Real-world SQL benchmarks test full analytical storytelling: **User Retention Cohorts** (grouping users by signup month and measuring % active in Month 0, +1, +2), **Conversion Funnels** (counting drop-offs across ordered user stages), **Pareto 80/20** revenue concentration, and **Sessionization** (splitting event logs into sessions after 30-minute inactivity gaps via `LAG()` + cumulative `SUM()`).",
    definition:
      "Production-grade analytical and transactional PostgreSQL queries combining CTEs, window functions, conditional aggregation, and date arithmetic.",
    whyItMatters:
      "Bridges the gap between textbook syntax and the real product/growth metrics asked in final data & backend engineering rounds.",
    flowSteps: [
      "Stage 1 (CTEs): Clean & normalize base events (`DATE_TRUNC`, deduplication)",
      "Stage 2 (Window Functions): Compute `FIRST_VALUE`, `LAG`, running totals, or cohort offsets",
      "Stage 3 (Conditional Aggregation): Summarize funnels or cohort grids (`FILTER` / `CASE`)",
      "Verify index coverage and `EXPLAIN (ANALYZE, BUFFERS)` before shipping!",
    ],
    code: `-- Real-world Monthly User Retention Cohort Matrix in PostgreSQL
WITH user_cohorts AS (
  SELECT user_id, DATE_TRUNC('month', created_at)::DATE AS cohort_month
  FROM users
),
user_activity AS (
  SELECT DISTINCT
    uc.user_id,
    uc.cohort_month,
    (EXTRACT(YEAR FROM AGE(DATE_TRUNC('month', o.order_date), uc.cohort_month)) * 12
     + EXTRACT(MONTH FROM AGE(DATE_TRUNC('month', o.order_date), uc.cohort_month)))::INT AS month_offset
  FROM user_cohorts uc
  JOIN orders o ON uc.user_id = o.customer_id
)
SELECT
  cohort_month,
  COUNT(DISTINCT user_id) FILTER (WHERE month_offset = 0) AS m0_users,
  COUNT(DISTINCT user_id) FILTER (WHERE month_offset = 1) AS m1_users,
  COUNT(DISTINCT user_id) FILTER (WHERE month_offset = 2) AS m2_users
FROM user_activity
GROUP BY cohort_month
ORDER BY cohort_month;`,
    expectedOutput: ` cohort_month | m0_users | m1_users | m2_users
--------------+----------+----------+----------
 2026-10-01   |      120 |       48 |       31
 2026-11-01   |      150 |       64 |        0`,
    codeWalkthrough: [
      "`AGE(activity_month, cohort_month)` cleanly calculates the exact month offset (`0, 1, 2...`) across year boundaries (so Dec 2026 → Jan 2027 = 1 month!).",
      "`COUNT(DISTINCT user_id) FILTER (WHERE month_offset = N)` pivots the retention matrix cleanly without extra joins!",
    ],
    practicalUseCases: [
      "Monthly SaaS/E-commerce Retention Cohort tables.",
      "Sessionization (`30 min` timeout gaps), Conversion Funnels, and Pareto 80/20 VIP reports.",
    ],
    commonMistakes: [
      "Computing month difference with `EXTRACT(MONTH FROM b) - EXTRACT(MONTH FROM a)` (breaks across year boundaries!). Always use `AGE()` or `(year*12 + month)`.",
      "Forgetting `DISTINCT` inside cohort counts when a user places 5 orders in Month 1.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Write an e-commerce conversion funnel query on `events(user_id, event_type)` counting unique users who reached `'view'`, `'cart'`, and `'purchase'`.",
        solution: `SELECT\n  COUNT(DISTINCT user_id) FILTER (WHERE event_type = 'view') AS viewers,\n  COUNT(DISTINCT user_id) FILTER (WHERE event_type = 'cart') AS cart_users,\n  COUNT(DISTINCT user_id) FILTER (WHERE event_type = 'purchase') AS buyers\nFROM events;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find the top customers driving the first 80% of total revenue (Pareto 80/20 analysis) using `SUM() OVER (...)`.",
        solution: `WITH cust_rev AS (\n  SELECT customer_id, SUM(total) AS spend\n  FROM orders GROUP BY customer_id\n),\ncum AS (\n  SELECT customer_id, spend,\n         SUM(spend) OVER (ORDER BY spend DESC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_rev,\n         SUM(spend) OVER () AS total_rev\n  FROM cust_rev\n)\nSELECT customer_id, spend, ROUND(100.0 * running_rev / total_rev, 2) AS cum_pct\nFROM cum\nWHERE running_rev <= total_rev * 0.80\nORDER BY spend DESC;`,
      },
      {
        difficulty: "Advanced",
        question: "Sessionize clickstream events `clicks(user_id, clicked_at)`: start a new `session_id` whenever > 30 minutes elapsed since the user's previous click!",
        solution: `WITH gaps AS (\n  SELECT user_id, clicked_at,\n         CASE\n           WHEN clicked_at - LAG(clicked_at) OVER (PARTITION BY user_id ORDER BY clicked_at) > INTERVAL '30 minutes'\n             OR LAG(clicked_at) OVER (PARTITION BY user_id ORDER BY clicked_at) IS NULL\n           THEN 1 ELSE 0\n         END AS is_new_session\n  FROM clicks\n)\nSELECT user_id, clicked_at,\n       SUM(is_new_session) OVER (PARTITION BY user_id ORDER BY clicked_at ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_num\nFROM gaps;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How do you split raw user click timestamps into numbered user sessions based on a 30-minute inactivity timeout in PostgreSQL?",
        answer:
          "Use `LAG(clicked_at)` to flag `1` whenever `(clicked_at - prev_at) > INTERVAL '30 minutes'` (or first click), then take a cumulative `SUM(flag) OVER (PARTITION BY user_id ORDER BY clicked_at)` to assign a monotonically increasing `session_id` per user!",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How do you accurately calculate months elapsed between two dates across year boundaries in PostgreSQL?",
        answer:
          "Use `AGE(d2, d1)`: `(EXTRACT(YEAR FROM AGE(d2, d1)) * 12 + EXTRACT(MONTH FROM AGE(d2, d1)))::INT` (using truncated first-of-month dates).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why is `COUNT(DISTINCT user_id) FILTER (WHERE ...)` cleaner than `COUNT(DISTINCT CASE WHEN ... THEN user_id END)`?",
        answer: "Both work, and PostgreSQL's ANSI `FILTER (WHERE ...)` clause is more readable, less error-prone (no missing `ELSE NULL`), and optimizes cleanly.",
      },
      {
        difficulty: "Advanced",
        category: "Query-Writing",
        question: "Write a query finding the top 3 revenue-generating days in each month of 2026 from `orders(order_date, total)`.",
        answer:
          "WITH daily AS (SELECT order_date::DATE AS day, DATE_TRUNC('month', order_date)::DATE AS m, SUM(total) AS rev FROM orders WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01' GROUP BY 1, 2), r AS (SELECT *, DENSE_RANK() OVER (PARTITION BY m ORDER BY rev DESC) AS dr FROM daily) SELECT m, day, rev FROM r WHERE dr <= 3 ORDER BY m, rev DESC;",
      },
    ],
  }),
];
