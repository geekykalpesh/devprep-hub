import { makeSqlTopic } from "./helper.js";

const MOD = "2. SQL Filtering & Functions";

export const sqlModule02FilteringFunctions = [
  makeSqlTopic({
    num: 18,
    slug: "null-values",
    module: MOD,
    title: "NULL Values",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["null", "is-null", "three-valued-logic"],
    simpleAnalogy:
      "`NULL` is not zero or an empty string—it's a sealed mystery envelope meaning 'value unknown or missing'. Asking if two mystery envelopes hold the same thing (`NULL = NULL`) gives 'unknown', not 'yes'.",
    interviewPitch:
      "`NULL` represents a missing or unknown value in SQL. Because SQL uses three-valued logic (TRUE, FALSE, UNKNOWN), `col = NULL` never evaluates to TRUE—you must use `IS NULL`, `IS NOT NULL`, or `IS DISTINCT FROM`.",
    definition:
      "`NULL` is a special marker in SQL denoting the absence of a data value (not `0`, `false`, or `''`).",
    whyItMatters:
      "Incorrect `NULL` comparisons (`= NULL`, `!= NULL`, `NOT IN` with `NULL`) silently drop rows and break business logic.",
    flowSteps: [
      "Identify nullable columns (missing middle_name, deleted_at)",
      "Check presence using `IS NULL` or `IS NOT NULL`",
      "Understand `NULL + 10` or `NULL = 'a'` yields `NULL` (UNKNOWN)",
      "Note: Aggregate functions (COUNT(col), SUM) ignore NULLs",
    ],
    code: `-- Correct NULL checks in PostgreSQL
SELECT emp_id, full_name, manager_id
FROM employees
WHERE manager_id IS NULL;

-- Safe equality including NULLs
SELECT * FROM employees WHERE department IS NOT DISTINCT FROM NULL;`,
    expectedOutput: ` emp_id |  full_name  | manager_id
--------+-------------+------------
      1 | Aarav Mehta |       NULL`,
    codeWalkthrough: [
      "`WHERE manager_id = NULL` always returns 0 rows because `NULL = NULL` evaluates to `UNKNOWN`.",
      "`COUNT(*)` counts all rows (including NULLs), whereas `COUNT(col)` counts only non-NULL values.",
    ],
    practicalUseCases: [
      "Filtering soft-deleted records (`WHERE deleted_at IS NULL`).",
      "Finding top-level managers (`WHERE manager_id IS NULL`).",
    ],
    commonMistakes: [
      "Using `= NULL` or `<> NULL` instead of `IS NULL` / `IS NOT NULL`.",
      "Treating empty string `''` and `NULL` as identical (PostgreSQL keeps them distinct, unlike Oracle).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all employees whose `phone_number` is missing (`NULL`).",
        solution: `SELECT emp_id, full_name FROM employees WHERE phone_number IS NULL;`,
      },
      {
        difficulty: "Intermediate",
        question: "Count total rows vs rows with a non-NULL `bonus` in `employees`.",
        solution: `SELECT COUNT(*) AS total_rows, COUNT(bonus) AS with_bonus FROM employees;`,
      },
      {
        difficulty: "Advanced",
        question: "Select all products whose `discount` is NOT equal to `10` (including products where `discount` is `NULL`).",
        solution: `SELECT id, name, discount FROM products WHERE discount IS DISTINCT FROM 10;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `NULL` mean in SQL, and is it equal to 0 or an empty string?",
        answer: "`NULL` means unknown or absent value. It is distinct from `0`, `false`, and empty string `''`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between `COUNT(*)` and `COUNT(column_name)`?",
        answer: "`COUNT(*)` counts every row in the group including rows with `NULL`s; `COUNT(column_name)` skips rows where `column_name` is `NULL`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "A table has 5 rows: 3 have `status = 'open'`, 1 has `'closed'`, and 1 has `NULL`. What does `WHERE status != 'closed'` return?",
        answer: "Only 3 rows (`'open'`). The `NULL` row evaluates `NULL != 'closed'` to `UNKNOWN` and is excluded.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to retrieve all active users where `deleted_at` is `NULL`.",
        answer: "SELECT id, email FROM users WHERE deleted_at IS NULL;",
      },
    ],
  }),

  makeSqlTopic({
    num: 19,
    slug: "between",
    module: MOD,
    title: "BETWEEN",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["between", "range", "dates"],
    simpleAnalogy:
      "`BETWEEN 10 AND 20` is like standing between two goalposts and counting both goalposts too—both endpoints are included!",
    interviewPitch:
      "`BETWEEN low AND high` is shorthand for `col >= low AND col <= high` (inclusive on both ends). For `TIMESTAMPTZ` ranges, avoid `BETWEEN` on date strings because `'2026-12-31'` means midnight `00:00:00`, missing afternoon events—use half-open `>=` and `<` instead.",
    definition:
      "`BETWEEN` is a range comparison operator that returns true when a value is greater than or equal to the lower bound and less than or equal to the upper bound.",
    whyItMatters:
      "Makes numeric and date filtering concise, though understanding endpoint inclusivity prevents off-by-one timestamp bugs.",
    flowSteps: [
      "Specify `expr BETWEEN lower AND upper`",
      "Lower bound MUST be <= upper bound (otherwise returns false)",
      "Both endpoints are inclusive (`>= lower AND <= upper`)",
      "Use `NOT BETWEEN` to match outside the range",
    ],
    code: `-- Inclusive numeric range
SELECT full_name, salary
FROM employees
WHERE salary BETWEEN 70000 AND 95000;

-- Safer half-open range for timestamps (avoids missing 23:59:59)
SELECT id, created_at FROM orders
WHERE created_at >= '2026-12-01' AND created_at < '2026-12-08';`,
    expectedOutput: `  full_name  |  salary
-------------+----------
 Aarav Mehta | 95000.00
 Priya Nair  | 88000.00
 Rohan Das   | 72000.00`,
    codeWalkthrough: [
      "`BETWEEN 70000 AND 95000` includes both `70000` and `95000`.",
      "Using `BETWEEN '2026-12-01' AND '2026-12-07'` on a `TIMESTAMPTZ` misses everything after `2026-12-07 00:00:00`!",
    ],
    practicalUseCases: [
      "Price-slider filtering (`WHERE price BETWEEN 500 AND 2000`).",
      "Filtering pure `DATE` columns across fiscal quarters.",
    ],
    commonMistakes: [
      "Using `BETWEEN '2026-01-01' AND '2026-01-31'` on `TIMESTAMP`/`TIMESTAMPTZ` columns and silently losing Jan 31 daytime rows.",
      "Reversing bounds (`BETWEEN 100 AND 50`), which always evaluates to FALSE.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all products priced between `100` and `500` inclusive.",
        solution: `SELECT name, price FROM products WHERE price BETWEEN 100 AND 500;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find employees hired in the year `2025` (assuming `hired_at` is a `DATE` column) using `BETWEEN`.",
        solution: `SELECT emp_id, full_name, hired_at\nFROM employees\nWHERE hired_at BETWEEN '2025-01-01' AND '2025-12-31';`,
      },
      {
        difficulty: "Advanced",
        question: "Find employees whose salary is outside `50000` to `100000` using `NOT BETWEEN`.",
        solution: `SELECT emp_id, full_name, salary\nFROM employees\nWHERE salary NOT BETWEEN 50000 AND 100000;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Are the boundary values included in SQL's `BETWEEN` operator?",
        answer: "Yes, `BETWEEN a AND b` is inclusive and equivalent to `>= a AND <= b`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "When should you prefer `>= AND <` over `BETWEEN`?",
        answer:
          "For `TIMESTAMP`/`TIMESTAMPTZ` columns, `BETWEEN '2026-01-01' AND '2026-01-31'` stops at `2026-01-31 00:00:00`. Using `>= '2026-01-01' AND < '2026-02-01'` captures every microsecond of January 31.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "What does `SELECT * FROM items WHERE price BETWEEN 500 AND 100;` return?",
        answer: "Zero rows, because PostgreSQL translates `BETWEEN 500 AND 100` into `price >= 500 AND price <= 100`, which is impossible (unless `BETWEEN SYMMETRIC` is used).",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to select orders with `total_amount` between `1000` and `5000`.",
        answer: "SELECT * FROM orders WHERE total_amount BETWEEN 1000 AND 5000;",
      },
    ],
  }),

  makeSqlTopic({
    num: 20,
    slug: "in-and-not-in",
    module: MOD,
    title: "IN and NOT IN",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["in", "not-in", "null-trap"],
    simpleAnalogy:
      "`IN ('A', 'B', 'C')` is a VIP guest list check—is your name on this list? Beware `NOT IN`: if the list contains a blank unknown (`NULL`), SQL says 'I can't be 100% sure you're not that unknown person' and rejects everyone!",
    interviewPitch:
      "`IN` checks whether a value matches any value in a list or subquery (`col = v1 OR col = v2`). The classic SQL trap is `NOT IN (subquery)`: if the subquery returns even a single `NULL`, `NOT IN` returns **zero rows**—making `NOT EXISTS` much safer.",
    definition:
      "`IN` tests membership against a fixed list of values or single-column subquery; `NOT IN` tests non-membership.",
    whyItMatters:
      "Replaces verbose chains of `OR` conditions and avoids the infamous `NOT IN` + `NULL` empty-result bug.",
    flowSteps: [
      "Evaluate left-hand expression",
      "Compare against list/subquery elements",
      "For `IN`: TRUE if any element equals value",
      "For `NOT IN`: UNKNOWN (0 rows!) if any element is NULL and no match found",
    ],
    code: `-- Clean multi-value filter with IN
SELECT full_name, department
FROM employees
WHERE department IN ('Engineering', 'Product', 'Design');

-- Safe exclusion when subquery might contain NULL
SELECT id, name FROM departments d
WHERE NOT EXISTS (
  SELECT 1 FROM employees e WHERE e.dept_id = d.id
);`,
    expectedOutput: `  full_name  | department
-------------+-------------
 Aarav Mehta | Engineering
 Priya Nair  | Product`,
    codeWalkthrough: [
      "`IN ('A', 'B')` is cleaner and easier for the optimizer than repeating `OR` clauses.",
      "With `NOT IN (1, 2, NULL)`, checking `3 NOT IN (1, 2, NULL)` evaluates `3 != 1 AND 3 != 2 AND 3 != NULL`, which becomes `UNKNOWN` -> row excluded!",
    ],
    practicalUseCases: [
      "Filtering orders by multiple statuses: `WHERE status IN ('paid', 'shipped')`.",
      "PostgreSQL array alternative: `WHERE id = ANY(ARRAY[1, 2, 3])`.",
    ],
    commonMistakes: [
      "Using `WHERE id NOT IN (SELECT manager_id FROM employees)` when `manager_id` contains a `NULL`—returns 0 rows silently!",
      "Passing an empty list `IN ()` (syntax error in SQL).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all employees whose `department` is either `'Sales'`, `'HR'`, or `'Finance'`.",
        solution: `SELECT emp_id, full_name, department\nFROM employees\nWHERE department IN ('Sales', 'HR', 'Finance');`,
      },
      {
        difficulty: "Intermediate",
        question: "Find all employees whose `department` is NOT `'Sales'` and NOT `'HR'`.",
        solution: `SELECT emp_id, full_name, department\nFROM employees\nWHERE department NOT IN ('Sales', 'HR');`,
      },
      {
        difficulty: "Advanced",
        question: "Find employees who are NOT managers (`emp_id` does not appear in `manager_id`), safely handling `NULL` `manager_id` values.",
        solution: `SELECT e.emp_id, e.full_name\nFROM employees e\nWHERE e.emp_id NOT IN (\n  SELECT manager_id FROM employees WHERE manager_id IS NOT NULL\n);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does the `IN` operator simplify?",
        answer: "It simplifies multiple `OR` equality conditions on the same column (e.g., `status = 'a' OR status = 'b'` becomes `status IN ('a', 'b')`).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why is `NOT EXISTS` generally preferred over `NOT IN` when using a subquery?",
        answer:
          "If the subquery returns even a single `NULL`, `NOT IN` evaluates to `UNKNOWN` for every row and returns an empty result set. `NOT EXISTS` handles `NULL`s safely and often uses anti-join optimizations.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "`SELECT * FROM users WHERE id NOT IN (1, 2, NULL);` returns 0 rows even when user `id = 5` exists. Why?",
        answer:
          "`5 NOT IN (1, 2, NULL)` expands to `5 <> 1 AND 5 <> 2 AND 5 <> NULL` -> `TRUE AND TRUE AND UNKNOWN` -> `UNKNOWN`, which `WHERE` rejects.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to fetch orders with `status` in `'pending'`, `'processing'`, or `'packed'`.",
        answer: "SELECT * FROM orders WHERE status IN ('pending', 'processing', 'packed');",
      },
    ],
  }),

  makeSqlTopic({
    num: 21,
    slug: "like-and-not-like",
    module: MOD,
    title: "LIKE and NOT LIKE",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["like", "ilike", "pattern-matching"],
    simpleAnalogy:
      "`LIKE` is Ctrl+F pattern matching for text: instead of matching a whole exact word, you match prefixes (`'A%'`), suffixes (`'%@gmail.com'`), or substrings (`'%dev%'`).",
    interviewPitch:
      "`LIKE` performs case-sensitive pattern matching using `%` (zero or more chars) and `_` (exactly one char). PostgreSQL also provides `ILIKE` for case-insensitive matching, while `NOT LIKE` inverts the match.",
    definition:
      "`LIKE` and `NOT LIKE` match string columns against a simple wildcard pattern; PostgreSQL adds `ILIKE` for case-insensitive matching.",
    whyItMatters:
      "Powering search bars, email domain filters, and SKU prefix lookups—and knowing leading `%` disables regular B-tree index usage.",
    flowSteps: [
      "Define pattern using literal characters + `%` or `_`",
      "Use `LIKE` (case-sensitive) or `ILIKE` (case-insensitive in Postgres)",
      "Prefix patterns (`'abc%'`) can use text_pattern_ops / C-locale indexes",
      "Contains patterns (`'%abc%'`) need pg_trgm GIN indexes for speed",
    ],
    code: `-- Case-sensitive prefix match
SELECT full_name, email FROM employees WHERE full_name LIKE 'Aa%';

-- PostgreSQL case-insensitive domain match
SELECT full_name, email FROM employees WHERE email ILIKE '%@CORP.COM';

-- Exclude test emails
SELECT email FROM employees WHERE email NOT ILIKE '%test%';`,
    expectedOutput: `  full_name  |     email
-------------+----------------
 Aarav Mehta | aarav@corp.com`,
    codeWalkthrough: [
      "`LIKE` is case-sensitive in PostgreSQL (unlike MySQL's default collation).",
      "`ILIKE` is PostgreSQL's built-in case-insensitive `LIKE`.",
      "Leading wildcards (`'%corp.com'`) cannot use a standard B-tree index—use `pg_trgm` GIN index for large tables.",
    ],
    practicalUseCases: [
      "Autocomplete search (`WHERE name ILIKE 'kart%'`).",
      "Filtering corporate vs consumer email domains (`email LIKE '%@gmail.com'`).",
    ],
    commonMistakes: [
      "Assuming `LIKE` is case-insensitive in PostgreSQL (use `ILIKE` when case shouldn't matter).",
      "Using `= '%abc%'` instead of `LIKE '%abc%'`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all employees whose `full_name` starts with `'P'` (case-sensitive).",
        solution: `SELECT emp_id, full_name FROM employees WHERE full_name LIKE 'P%';`,
      },
      {
        difficulty: "Intermediate",
        question: "Find all users whose `email` contains `'dev'` anywhere, case-insensitively, using PostgreSQL `ILIKE`.",
        solution: `SELECT id, email FROM users WHERE email ILIKE '%dev%';`,
      },
      {
        difficulty: "Advanced",
        question: "Find products whose `sku` starts with `'PRO-'` and does NOT end with `'-OLD'`.",
        solution: `SELECT sku, name FROM products\nWHERE sku LIKE 'PRO-%'\n  AND sku NOT LIKE '%-OLD';`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `LIKE` and `ILIKE` in PostgreSQL?",
        answer: "`LIKE` is case-sensitive; `ILIKE` is PostgreSQL's case-insensitive equivalent.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why is `LIKE 'john%'` much faster than `LIKE '%john%'` on an indexed column?",
        answer:
          "A prefix pattern `'john%'` can use a B-tree index (with `text_pattern_ops` or C collation) via range lookup, whereas a leading wildcard `'%john%'` forces a full scan unless a trigram (`pg_trgm`) GIN/GiST index exists.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Your search query `WHERE name LIKE '%aaron%'` works locally on 100 rows, but takes 3 seconds on 5 million rows. How do you speed it up in PostgreSQL?",
        answer: "Enable the `pg_trgm` extension and create a GIN index: `CREATE INDEX idx_name_trgm ON users USING GIN (name gin_trgm_ops);`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a PostgreSQL query to find all users with a `@gmail.com` email (case-insensitive).",
        answer: "SELECT * FROM users WHERE email ILIKE '%@gmail.com';",
      },
    ],
  }),

  makeSqlTopic({
    num: 22,
    slug: "wildcards",
    module: MOD,
    title: "Wildcards",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["wildcards", "escape", "regex"],
    simpleAnalogy:
      "Wildcards are blank Scrabble tiles: `%` can stand in for an entire word (or nothing at all), while `_` stands in for strictly one single letter tile.",
    interviewPitch:
      "SQL `LIKE` uses two wildcards: `%` (0 or more characters) and `_` (any 1 character). If you need to match a literal `%` or `_` (like `'50%'` or `'user_1'`), escape it with `ESCAPE '\\'`, or use PostgreSQL POSIX regex (`~`, `~*`) for complex patterns.",
    definition:
      "Wildcards are placeholder characters inside pattern expressions (`%` and `_` in `LIKE`) used to represent unknown characters.",
    whyItMatters:
      "Allows flexible matching on fixed-format codes (`A_01`) and prevents bugs when searching strings containing literal underscores or percent signs.",
    flowSteps: [
      "`%` matches 0, 1, or many characters",
      "`_` matches exactly 1 single character",
      "`ESCAPE '\\'` treats `\\%` or `\\_` as literal characters",
      "For complex patterns, use PostgreSQL regex `~` / `~*`",
    ],
    code: `-- Match 4-letter codes starting with 'A' and ending with '9'
SELECT code FROM coupons WHERE code LIKE 'A__9';

-- Match a literal '%' character (e.g. '50% OFF')
SELECT title FROM promos WHERE title LIKE '%50\\%%' ESCAPE '\\';`,
    expectedOutput: ` code
------
 AB19

     title
---------------
 Flat 50% OFF`,
    codeWalkthrough: [
      "`'A__9'` has two underscores, matching `'AB19'` or `'A009'`, but NOT `'A9'` or `'ABC19'`.",
      "Without `ESCAPE`, `'%50%%'` treats the middle `%` as a wildcard matching `'500'`, `'50abc'`, etc.",
    ],
    practicalUseCases: [
      "Validating fixed-width SKU/invoice patterns (`INV-____`).",
      "Safely escaping user search terms containing `_` (like `first_name`) before passing to `ILIKE`.",
    ],
    commonMistakes: [
      "Forgetting that `_` in `LIKE 'user_%'` matches `user1`, `userA`, etc., because `_` is a wildcard—not a literal underscore!",
      "Using `*` or `?` instead of `%` and `_` in SQL `LIKE`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all employees whose `full_name` has `'a'` as the second letter.",
        solution: `SELECT full_name FROM employees WHERE full_name LIKE '_a%';`,
      },
      {
        difficulty: "Intermediate",
        question: "Find all `promo_code` rows that are exactly 5 characters long and start with `'VIP'`.",
        solution: `SELECT promo_code FROM promos WHERE promo_code LIKE 'VIP__';`,
      },
      {
        difficulty: "Advanced",
        question: "Search `notes` for strings containing a literal underscore `_` (`'v1_final'`) using `ESCAPE`.",
        solution: `SELECT id, notes FROM docs WHERE notes LIKE '%\\_final%' ESCAPE '\\';`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `%` and `_` wildcards in SQL?",
        answer: "`%` matches zero or more characters of any length, while `_` matches exactly one single character.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You want to find database tables starting with `app_` via `WHERE table_name LIKE 'app_%'`, and it also returns `apple`. Why?",
        answer:
          "Because `_` is a single-character wildcard, so `'app_%'` matches `'app'` + any character (including `'l'`) + anything. Escape it: `LIKE 'app\\_%' ESCAPE '\\'`.",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "What regex operators does PostgreSQL provide beyond `LIKE` wildcards?",
        answer: "`~` (case-sensitive POSIX regex), `~*` (case-insensitive), `!~` (not matching), and `!~*`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to find 3-character country codes starting with `'I'` and ending with `'D'`.",
        answer: "SELECT code FROM countries WHERE code LIKE 'I_D';",
      },
    ],
  }),

  makeSqlTopic({
    num: 23,
    slug: "aliases",
    module: MOD,
    title: "Aliases",
    difficulty: "Beginner",
    readTime: "3 min",
    tags: ["alias", "as", "readability"],
    simpleAnalogy:
      "An alias is a short nickname: instead of calling someone 'The_Senior_Account_Manager_From_Regional_Branch' in every sentence, you call them `m` or `mgr`.",
    interviewPitch:
      "Aliases (`AS`) assign temporary names to columns or tables for the duration of a query. Column aliases improve output readability (and JSON/API mapping), while table aliases are essential in multi-table joins and mandatory in self-joins.",
    definition:
      "An alias is a temporary, query-scoped name given to a table, subquery, or projected column expression using `AS` (optional for tables).",
    whyItMatters:
      "Prevents ambiguous column errors in joins, shortens complex queries, and names computed expressions clearly.",
    flowSteps: [
      "Column alias: `expr AS alias_name` (use double quotes only if spaces needed)",
      "Table alias: `FROM employees e` (AS optional in Postgres)",
      "Table aliases are available in WHERE, JOIN, GROUP BY, SELECT, ORDER BY",
      "Column aliases are ONLY available in ORDER BY (not WHERE/GROUP BY in standard SQL)",
    ],
    code: `SELECT
  e.emp_id AS id,
  e.full_name AS employee_name,
  ROUND(e.salary * 12, 2) AS annual_salary
FROM employees AS e
ORDER BY annual_salary DESC;`,
    expectedOutput: ` id | employee_name | annual_salary
----+---------------+---------------
  1 | Aarav Mehta   |    1140000.00
  2 | Priya Nair    |    1056000.00`,
    codeWalkthrough: [
      "`AS` is recommended for column aliases for clarity, and optional (often omitted) for table aliases like `FROM employees e`.",
      "Snake_case aliases (`annual_salary`) avoid needing double quotes in PostgreSQL.",
    ],
    practicalUseCases: [
      "Disambiguating `u.id` vs `o.id` when joining `users` and `orders`.",
      "Labeling aggregate metrics (`COUNT(*) AS total_orders`).",
    ],
    commonMistakes: [
      "Using single quotes `'alias'` for an alias instead of unquoted identifier or double quotes `\"Alias Name\"`.",
      "Referencing a `SELECT` column alias in the `WHERE` clause.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Select `full_name` aliased as `name` and `salary` aliased as `monthly_pay` from `employees`.",
        solution: `SELECT full_name AS name, salary AS monthly_pay FROM employees;`,
      },
      {
        difficulty: "Intermediate",
        question: "Give `employees` the table alias `e`, select `e.emp_id`, and compute `e.salary * 1.2` aliased as `projected_salary`, sorted by `projected_salary DESC`.",
        solution: `SELECT e.emp_id, e.salary * 1.2 AS projected_salary\nFROM employees e\nORDER BY projected_salary DESC;`,
      },
      {
        difficulty: "Advanced",
        question: "Compute `COUNT(*)` as `headcount` and `AVG(salary)` as `avg_sal` per department, ordered by `avg_sal DESC`.",
        solution: `SELECT department, COUNT(*) AS headcount, ROUND(AVG(salary), 2) AS avg_sal\nFROM employees\nGROUP BY department\nORDER BY avg_sal DESC;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What is the scope of a SQL alias—does it rename the column in the database permanently?",
        answer: "No. An alias exists only for the lifetime of that single query and does not modify the table schema.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Where can a table alias be referenced vs. a `SELECT` column alias?",
        answer:
          "A table alias defined in `FROM`/`JOIN` is visible everywhere (`WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`). A `SELECT` column alias is only visible in `ORDER BY` (not `WHERE` or `HAVING`).",
      },
      {
        difficulty: "Beginner",
        category: "Scenario",
        question: "When is a table alias strictly mandatory rather than optional?",
        answer: "In a `SELF JOIN` (joining a table to itself) and on subqueries inside `FROM (...) AS sub` in PostgreSQL.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query aliasing `COUNT(*)` as `total_users` from table `users`.",
        answer: "SELECT COUNT(*) AS total_users FROM users;",
      },
    ],
  }),

  makeSqlTopic({
    num: 24,
    slug: "aggregate-functions",
    module: MOD,
    title: "Aggregate Functions",
    difficulty: "Beginner",
    readTime: "5 min",
    tags: ["aggregates", "count", "sum", "avg", "filter"],
    simpleAnalogy:
      "Aggregate functions are a blender for rows: you pour 1,000 individual salary slips into `AVG(salary)` or `SUM(salary)` and out comes one single summary number.",
    interviewPitch:
      "Aggregate functions (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, `STRING_AGG`, `ARRAY_AGG`) compute a single summary value from multiple rows. They ignore `NULL`s (except `COUNT(*)`), and PostgreSQL supports conditional aggregation cleanly via `FILTER (WHERE ...)`.",
    definition:
      "Aggregate functions take a collection of rows and collapse them into one scalar summary value.",
    whyItMatters:
      "Power every dashboard KPI, revenue total, user count, and statistical metric in SQL.",
    flowSteps: [
      "Filter candidate rows using WHERE",
      "Feed values into aggregate function (skipping NULLs)",
      "PostgreSQL `FILTER (WHERE ...)` allows per-aggregate conditions",
      "Return single summary row (or one per group with GROUP BY)",
    ],
    code: `SELECT
  COUNT(*) AS total_employees,
  COUNT(bonus) AS employees_with_bonus,
  SUM(salary) AS total_payroll,
  ROUND(AVG(salary), 2) AS avg_salary,
  MIN(salary) AS min_salary,
  MAX(salary) AS max_salary,
  COUNT(*) FILTER (WHERE department = 'Engineering') AS eng_count
FROM employees;`,
    expectedOutput: ` total_employees | employees_with_bonus | total_payroll | avg_salary | min_salary | max_salary | eng_count
-----------------+----------------------+---------------+------------+------------+------------+-----------
               3 |                    2 |     255000.00 |   85000.00 |   72000.00 |   95000.00 |         2`,
    codeWalkthrough: [
      "`COUNT(*)` counts rows; `COUNT(col)` counts non-NULL values; `COUNT(DISTINCT col)` counts unique non-NULL values.",
      "`AVG(col)` divides the sum by the non-NULL count—watch out if you expected `NULL`s to count as `0` (`AVG(COALESCE(col, 0))`).",
      "`FILTER (WHERE ...)` is PostgreSQL's super-clean syntax for conditional sums/counts without `CASE WHEN`.",
    ],
    practicalUseCases: [
      "E-commerce KPI summary cards (total revenue, average order value, refunded count).",
      "Concatenating tags per post with `STRING_AGG(tag, ', ')`.",
    ],
    commonMistakes: [
      "Forgetting that `AVG(bonus)` skips `NULL` rows, inflating the average compared to treating `NULL` as `0`.",
      "Putting an aggregate inside a `WHERE` clause (`WHERE SUM(amount) > 100` is invalid—use `HAVING`).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find the total revenue (`SUM(amount)`) and total count of orders (`COUNT(*)`) from `orders`.",
        solution: `SELECT COUNT(*) AS total_orders, SUM(amount) AS total_revenue FROM orders;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find the `MIN`, `MAX`, and rounded `AVG` salary of employees in `'Engineering'`.",
        solution: `SELECT MIN(salary) AS min_sal, MAX(salary) AS max_sal, ROUND(AVG(salary), 2) AS avg_sal\nFROM employees\nWHERE department = 'Engineering';`,
      },
      {
        difficulty: "Advanced",
        question: "In one query on `orders`, count total orders, paid orders, and cancelled orders using PostgreSQL's `FILTER (WHERE ...)` clause.",
        solution: `SELECT\n  COUNT(*) AS total_orders,\n  COUNT(*) FILTER (WHERE status = 'paid') AS paid_orders,\n  COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled_orders\nFROM orders;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "How do `SUM()`, `AVG()`, `MIN()`, and `MAX()` treat `NULL` values?",
        answer: "They all ignore `NULL` values. If every value in the input is `NULL`, they return `NULL` (whereas `COUNT(col)` returns `0`).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare `AVG(bonus)` vs. `AVG(COALESCE(bonus, 0))`.",
        answer:
          "`AVG(bonus)` divides total bonus only by employees who have a non-NULL bonus. `AVG(COALESCE(bonus, 0))` counts `NULL` bonuses as `0` and divides across all employees.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You want to compute total paid revenue and total refunded revenue in a single table scan of `orders`. How?",
        answer:
          "Use conditional aggregation with PostgreSQL's `FILTER`: `SUM(amount) FILTER (WHERE status = 'paid')` and `SUM(amount) FILTER (WHERE status = 'refunded')`.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query to calculate the number of distinct customers and total revenue from `orders`.",
        answer: "SELECT COUNT(DISTINCT customer_id) AS unique_customers, SUM(amount) AS revenue FROM orders;",
      },
    ],
  }),

  makeSqlTopic({
    num: 25,
    slug: "group-by",
    module: MOD,
    title: "GROUP BY",
    difficulty: "Beginner",
    readTime: "5 min",
    tags: ["group-by", "aggregation", "buckets"],
    simpleAnalogy:
      "`GROUP BY department` sorts all employee cards into separate buckets—one bucket per department—and then runs `COUNT` or `AVG` inside each bucket separately.",
    interviewPitch:
      "`GROUP BY` partitions rows sharing identical grouping values into summary buckets so aggregate functions operate per group. In strict SQL (like PostgreSQL), every non-aggregated column in `SELECT` must appear in `GROUP BY` (or be functionally dependent on a Primary Key in `GROUP BY`).",
    definition:
      "`GROUP BY` groups rows that share the same values in specified columns into summary rows, typically paired with aggregate functions.",
    whyItMatters:
      "Essential for breakdowns like 'sales per month', 'users per country', and 'average salary per department'.",
    flowSteps: [
      "Filter rows first via WHERE",
      "Assign each row to a group bucket (NULLs share one NULL bucket)",
      "Compute aggregate values per bucket",
      "Emit 1 output row per group",
    ],
    code: `-- Department headcount and average salary
SELECT
  department,
  COUNT(*) AS headcount,
  ROUND(AVG(salary), 2) AS avg_salary
FROM employees
GROUP BY department
ORDER BY headcount DESC;`,
    expectedOutput: ` department  | headcount | avg_salary
-------------+-----------+------------
 Engineering |         2 |   83500.00
 Product     |         1 |   88000.00`,
    codeWalkthrough: [
      "All `NULL` values in the `GROUP BY` column are grouped together into a single `NULL` bucket.",
      "PostgreSQL throws `must appear in the GROUP BY clause or be used in an aggregate function` if you select an ungrouped column.",
      "You can group by multiple columns (`GROUP BY department, role`) or expressions (`DATE_TRUNC('month', created_at)`).",
    ],
    practicalUseCases: [
      "Monthly revenue breakdown (`GROUP BY DATE_TRUNC('month', order_date)`).",
      "Per-customer order counts and lifetime spend.",
    ],
    commonMistakes: [
      "Selecting a column not included in `GROUP BY` and not wrapped in an aggregate function.",
      "Using `WHERE` when you actually want to filter on the grouped aggregate (use `HAVING` instead).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Count how many employees work in each `department`.",
        solution: `SELECT department, COUNT(*) AS emp_count\nFROM employees\nGROUP BY department;`,
      },
      {
        difficulty: "Intermediate",
        question: "Show total order revenue (`SUM(amount)`) and order count per `status` in `orders`, sorted by revenue descending.",
        solution: `SELECT status, COUNT(*) AS order_count, SUM(amount) AS total_revenue\nFROM orders\nGROUP BY status\nORDER BY total_revenue DESC;`,
      },
      {
        difficulty: "Advanced",
        question: "Calculate monthly total revenue for 2026 from `orders(order_date, amount)` using `DATE_TRUNC('month', order_date)`.",
        solution: `SELECT DATE_TRUNC('month', order_date)::DATE AS month,\n       SUM(amount) AS monthly_revenue\nFROM orders\nWHERE order_date >= '2026-01-01' AND order_date < '2027-01-01'\nGROUP BY 1\nORDER BY 1;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "How does `GROUP BY` treat `NULL` values?",
        answer: "Even though `NULL = NULL` is `UNKNOWN` in `WHERE`, `GROUP BY` groups all `NULL` values together into a single group.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What happens if you select a column that is not in `GROUP BY` in PostgreSQL vs. older MySQL?",
        answer:
          "PostgreSQL strictly rejects it (unless the column is functionally dependent on a Primary Key in `GROUP BY`). Older MySQL versions with `ONLY_FULL_GROUP_BY` disabled returned an arbitrary row's value.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You want to group sales by `user_id` and also display `users.name`. Do you need `users.name` in `GROUP BY`?",
        answer:
          "If `users.id` is the `PRIMARY KEY` and you `GROUP BY users.id`, PostgreSQL knows `users.name` is functionally dependent on `users.id` and allows selecting `users.name` without listing it in `GROUP BY`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to find the total number of orders placed by each `customer_id`.",
        answer: "SELECT customer_id, COUNT(*) AS total_orders FROM orders GROUP BY customer_id;",
      },
    ],
  }),

  makeSqlTopic({
    num: 26,
    slug: "having",
    module: MOD,
    title: "HAVING",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["having", "group-by", "filtering"],
    simpleAnalogy:
      "`WHERE` inspects individual players before they join a team; `HAVING` inspects the whole team's combined score *after* the teams are formed.",
    interviewPitch:
      "`HAVING` filters groups created by `GROUP BY` based on aggregate conditions (like `HAVING COUNT(*) > 5`). Putting non-aggregate filters in `WHERE` and aggregate filters in `HAVING` maximizes query performance.",
    definition:
      "`HAVING` is a clause that filters grouped rows after `GROUP BY` and aggregate calculations have been evaluated.",
    whyItMatters:
      "Allows answering questions like 'which customers spent over $1,000 total' or 'which emails appear more than once (duplicates)'.",
    flowSteps: [
      "WHERE filters raw rows before grouping",
      "GROUP BY forms groups and calculates aggregates",
      "HAVING keeps only groups satisfying aggregate condition",
      "SELECT & ORDER BY format remaining groups",
    ],
    code: `-- Departments with average salary > 85,000 (excluding interns via WHERE)
SELECT
  department,
  COUNT(*) AS headcount,
  ROUND(AVG(salary), 2) AS avg_salary
FROM employees
WHERE role <> 'Intern'
GROUP BY department
HAVING COUNT(*) >= 2 AND AVG(salary) > 80000;`,
    expectedOutput: ` department  | headcount | avg_salary
-------------+-----------+------------
 Engineering |         2 |   83500.00`,
    codeWalkthrough: [
      "Put row-level filters (`role <> 'Intern'`) in `WHERE` so unneeded rows are discarded before grouping.",
      "Put group-level filters (`COUNT(*) >= 2`) in `HAVING`.",
      "Note: You can technically use `HAVING` without `GROUP BY` to filter a whole-table aggregate.",
    ],
    practicalUseCases: [
      "Detecting duplicate emails: `SELECT email FROM users GROUP BY email HAVING COUNT(*) > 1`.",
      "Finding high-value VIP customers whose `SUM(order_total) > 10000`.",
    ],
    commonMistakes: [
      "Using `HAVING` for a row-level condition like `HAVING department = 'Engineering'` (works if grouped, but slower than `WHERE` and impossible if `department` isn't grouped).",
      "Trying to reference a `SELECT` alias inside `HAVING` in PostgreSQL (`HAVING total > 100` fails—repeat `SUM(amount) > 100`).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find departments that have more than 5 employees.",
        solution: `SELECT department, COUNT(*) AS emp_count\nFROM employees\nGROUP BY department\nHAVING COUNT(*) > 5;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find duplicate `email` values in the `users` table and how many times each appears.",
        solution: `SELECT email, COUNT(*) AS occurrences\nFROM users\nGROUP BY email\nHAVING COUNT(*) > 1;`,
      },
      {
        difficulty: "Advanced",
        question: "Find `customer_id`s who placed at least 3 `'paid'` orders in 2026 with a total spend exceeding `5000`.",
        solution: `SELECT customer_id, COUNT(*) AS paid_orders, SUM(amount) AS total_spend\nFROM orders\nWHERE status = 'paid'\n  AND order_date >= '2026-01-01' AND order_date < '2027-01-01'\nGROUP BY customer_id\nHAVING COUNT(*) >= 3 AND SUM(amount) > 5000;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the key difference between `WHERE` and `HAVING`?",
        answer:
          "`WHERE` filters individual rows before `GROUP BY` and cannot use aggregate functions. `HAVING` filters groups after `GROUP BY` and is meant for aggregate predicates.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "If a condition like `country = 'IN'` can be placed in either `WHERE` or `HAVING` (when grouping by `country`), which is better and why?",
        answer:
          "`WHERE` is much better because PostgreSQL filters out non-Indian rows *before* building hash/sort groups (and can leverage an index on `country`).",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query to find all duplicate `phone` numbers in a `contacts` table.",
        answer: "SELECT phone, COUNT(*) FROM contacts GROUP BY phone HAVING COUNT(*) > 1;",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Can `HAVING` be used without a `GROUP BY` clause?",
        answer: "Yes—when omitted, the entire table is treated as one single group, and `HAVING` filters that aggregate summary row.",
      },
    ],
  }),

  makeSqlTopic({
    num: 27,
    slug: "string-functions",
    module: MOD,
    title: "String Functions",
    difficulty: "Beginner",
    readTime: "5 min",
    tags: ["strings", "trim", "substring", "split-part"],
    simpleAnalogy:
      "String functions are text scissors, erasers, and formatters built directly into PostgreSQL—trimming messy spaces, lowercasing emails, or extracting domain names without pulling rows into backend code first.",
    interviewPitch:
      "PostgreSQL provides rich built-in string manipulation functions: `LOWER`/`UPPER`, `TRIM`, `LENGTH`/`CHAR_LENGTH`, `SUBSTRING`, `REPLACE`, `SPLIT_PART`, `CONCAT_WS`, and `REGEXP_REPLACE`. Note that `CONCAT_WS` gracefully skips `NULL`s unlike `||`.",
    definition:
      "String functions transform, measure, extract, or normalize character data (`TEXT`, `VARCHAR`) directly inside SQL queries.",
    whyItMatters:
      "Cleans messy user inputs (trailing whitespace, inconsistent casing) and formats display text cleanly in reports and migrations.",
    flowSteps: [
      "Normalize casing with LOWER() / UPPER() / INITCAP()",
      "Strip whitespace with TRIM() / BTRIM()",
      "Extract parts with SUBSTRING() or SPLIT_PART()",
      "Combine safely with CONCAT() or CONCAT_WS() (NULL-safe)",
    ],
    code: `SELECT
  TRIM('  Kartik Upadhyay  ') AS clean_name,
  LOWER('User@Email.COM') AS clean_email,
  SPLIT_PART('aarav@corp.com', '@', 2) AS email_domain,
  CONCAT_WS(' ', 'Mr.', NULL, 'Mehta') AS greeting,
  SUBSTRING('PG-2026-009' FROM 4 FOR 4) AS year_part;`,
    expectedOutput: `   clean_name    |  clean_email   | email_domain | greeting  | year_part
-----------------+----------------+--------------+-----------+-----------
 Kartik Upadhyay | user@email.com | corp.com     | Mr. Mehta | 2026`,
    codeWalkthrough: [
      "`'a' || NULL` yields `NULL` in SQL, whereas `CONCAT('a', NULL)` and `CONCAT_WS(' ', 'a', NULL, 'b')` ignore `NULL`s cleanly!",
      "`SPLIT_PART(str, delimiter, index)` (1-based) is a PostgreSQL favorite for parsing emails, paths, or CSV strings.",
    ],
    practicalUseCases: [
      "Normalizing email addresses before uniqueness checks (`LOWER(TRIM(email))`).",
      "Extracting domains (`SPLIT_PART(email, '@', 2)`) to group signups by company.",
    ],
    commonMistakes: [
      "Concatenating nullable middle names with `first || ' ' || middle || ' ' || last` (wipes out the entire string to `NULL` if `middle` is `NULL`).",
      "Expecting 0-based indexing in `SUBSTRING` or `SPLIT_PART` (SQL strings are 1-indexed!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Return trimmed and lowercased `email` along with its character length from `employees`.",
        solution: `SELECT LOWER(TRIM(email)) AS normalized_email, LENGTH(TRIM(email)) AS len FROM employees;`,
      },
      {
        difficulty: "Intermediate",
        question: "Extract the domain portion after `'@'` from every `email` in `employees` and count employees per domain.",
        solution: `SELECT SPLIT_PART(email, '@', 2) AS domain, COUNT(*) AS users\nFROM employees\nGROUP BY 1;`,
      },
      {
        difficulty: "Advanced",
        question: "Safely build `display_name` from `(first_name, middle_name, last_name)` in `users` without producing extra spaces or `NULL` when `middle_name` is `NULL`.",
        solution: `SELECT CONCAT_WS(' ', first_name, middle_name, last_name) AS display_name FROM users;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `||` concatenation and `CONCAT()` / `CONCAT_WS()` in PostgreSQL?",
        answer:
          "If any operand in `||` is `NULL`, the whole result becomes `NULL`. `CONCAT()` and `CONCAT_WS()` treat `NULL` arguments as empty/ignored.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Is string indexing in PostgreSQL `SUBSTRING` and `POSITION` 0-based or 1-based?",
        answer: "1-based! The first character is at index `1`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Users accidentally sign up with `'Alice@Example.com '` and `'alice@example.com'`, creating duplicate accounts. How do you prevent this in PostgreSQL?",
        answer: "Create a unique expression index on `LOWER(TRIM(email))` or use PostgreSQL's `citext` / case-insensitive collation.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a PostgreSQL query to mask all characters of a phone number except the last 4 digits (e.g. `'******7890'`).",
        answer: "SELECT LPAD(RIGHT(phone, 4), LENGTH(phone), '*') AS masked_phone FROM users;",
      },
    ],
  }),

  makeSqlTopic({
    num: 28,
    slug: "numeric-functions",
    module: MOD,
    title: "Numeric Functions",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["numeric", "math", "round", "integer-division"],
    simpleAnalogy:
      "Numeric functions are PostgreSQL's built-in scientific calculator—handling rounding, remainders (`MOD`), and absolute differences right next to your data.",
    interviewPitch:
      "PostgreSQL includes standard math functions (`ROUND`, `CEIL`, `FLOOR`, `TRUNC`, `ABS`, `MOD`, `POWER`, `SQRT`, `RANDOM`). A crucial PostgreSQL gotcha: dividing two integers (`5 / 2`) performs **integer division** (`2`), so cast at least one operand to `NUMERIC` (`5.0 / 2` or `5::NUMERIC / 2`).",
    definition:
      "Numeric functions perform mathematical calculations, rounding, truncation, and precision adjustments on numeric SQL expressions.",
    whyItMatters:
      "Prevents subtle integer-truncation bugs in percentages, ratios, and billing calculations.",
    flowSteps: [
      "Ensure decimal precision (cast INT to NUMERIC before dividing)",
      "Apply ROUND(val, decimals), CEIL(), or FLOOR()",
      "Use ABS() for positive deltas and MOD(a, b) or % for remainders",
    ],
    code: `SELECT
  5 / 2 AS int_division,                -- 2 (truncated!)
  ROUND(5::NUMERIC / 2, 2) AS exact_div,-- 2.50
  CEIL(4.1) AS rounded_up,              -- 5
  FLOOR(4.9) AS rounded_down,           -- 4
  TRUNC(4.89, 1) AS truncated,          -- 4.8
  ABS(-150) AS absolute_val;            -- 150`,
    expectedOutput: ` int_division | exact_div | rounded_up | rounded_down | truncated | absolute_val
--------------+-----------+------------+--------------+-----------+--------------
            2 |      2.50 |          5 |            4 |       4.8 |          150`,
    codeWalkthrough: [
      "`ROUND(x, n)` with 2 arguments requires `NUMERIC` in PostgreSQL (`ROUND(float_val::numeric, 2)`).",
      "`TRUNC(4.89, 1)` chops off digits without rounding (`4.8`), whereas `ROUND(4.89, 1)` rounds to `4.9`.",
      "Integer division `5 / 2 = 2` silently drops `.5` unless cast to `NUMERIC` or multiplied by `1.0`.",
    ],
    practicalUseCases: [
      "Calculating conversion percentages (`ROUND(100.0 * conversions / total_visits, 2)`).",
      "Calculating pagination total pages (`CEIL(total_items::NUMERIC / page_size)`).",
    ],
    commonMistakes: [
      "Writing `SELECT completed / total * 100` where both are `INTEGER` columns—always returns `0` when `completed < total`!",
      "Passing a `DOUBLE PRECISION` value to 2-argument `ROUND(val, 2)` in PostgreSQL (throws a function signature error; cast `val::NUMERIC` first).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Calculate `17 / 4` as an exact decimal rounded to 2 decimal places in PostgreSQL.",
        solution: `SELECT ROUND(17::NUMERIC / 4, 2) AS result;`,
      },
      {
        difficulty: "Intermediate",
        question: "Compute the percentage of `'paid'` orders out of total orders rounded to 1 decimal place.",
        solution: `SELECT ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'paid') / NULLIF(COUNT(*), 0), 1) AS paid_pct\nFROM orders;`,
      },
      {
        difficulty: "Advanced",
        question: "Calculate how many pages are needed for `103` items at `10` items per page using `CEIL`.",
        solution: `SELECT CEIL(103::NUMERIC / 10) AS total_pages;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `ROUND(4.6)`, `FLOOR(4.6)`, `CEIL(4.6)`, and `TRUNC(4.6)`?",
        answer: "`ROUND` gives `5` (nearest), `FLOOR` gives `4` (down), `CEIL` gives `5` (up), and `TRUNC` gives `4` (cuts fractional part toward zero).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why does `SELECT (3 / 10) * 100;` return `0` in PostgreSQL instead of `30`?",
        answer:
          "Because both `3` and `10` are integers, PostgreSQL performs integer division (`3 / 10 = 0`), then `0 * 100 = 0`. Writing `3.0 / 10 * 100` fixes it.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why does `ROUND(3.14159::float8, 2)` fail in PostgreSQL?",
        answer:
          "The two-argument `ROUND(numeric, int)` function only accepts `NUMERIC`, not `DOUBLE PRECISION` (`float8`). Cast it first: `ROUND(val::NUMERIC, 2)`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to find rows in `items` with an even `id` using the modulo operator.",
        answer: "SELECT * FROM items WHERE MOD(id, 2) = 0;",
      },
    ],
  }),

  makeSqlTopic({
    num: 29,
    slug: "date-and-time-functions",
    module: MOD,
    title: "Date and Time Functions",
    difficulty: "Intermediate",
    readTime: "6 min",
    tags: ["dates", "interval", "date-trunc", "extract"],
    simpleAnalogy:
      "Date functions let you zoom in or out on time: `EXTRACT` reads a single dial (just the month or hour), `DATE_TRUNC` snaps timestamps down to the start of a bucket (e.g. start of month), and `INTERVAL` adds or subtracts human durations like `'7 days'`.",
    interviewPitch:
      "PostgreSQL has first-class temporal tools: `NOW()` / `CURRENT_TIMESTAMP`, `INTERVAL` arithmetic (`NOW() - INTERVAL '7 days'`), `DATE_TRUNC('month', ts)` for time-series grouping, `EXTRACT(field FROM ts)`, and `AGE()` for human-readable durations.",
    definition:
      "Date and time functions inspect, truncate, format, and perform calendar arithmetic on `DATE`, `TIME`, `TIMESTAMPTZ`, and `INTERVAL` types.",
    whyItMatters:
      "Powers every cohort report, billing cycle, retention calculation, and time-series dashboard.",
    flowSteps: [
      "NOW() / CURRENT_DATE grabs current instant",
      "INTERVAL adds/subtracts exact calendar units ('1 month', '2 hours')",
      "DATE_TRUNC('unit', ts) buckets timestamps for GROUP BY",
      "EXTRACT(field FROM ts) pulls integer year/month/dow",
    ],
    code: `SELECT
  NOW() AS right_now,
  NOW() - INTERVAL '7 days' AS seven_days_ago,
  DATE_TRUNC('month', CURRENT_DATE)::DATE AS month_start,
  EXTRACT(YEAR FROM CURRENT_DATE) AS yr,
  AGE(CURRENT_DATE, DATE '2020-05-15') AS tenure,
  TO_CHAR(NOW(), 'YYYY-MM-DD HH24:MI') AS formatted;`,
    expectedOutput: `           right_now           |        seven_days_ago         | month_start |  yr  |      tenure      |    formatted
-------------------------------+-------------------------------+-------------+------+------------------+------------------
 2026-12-07 14:20:00+05:30     | 2026-11-30 14:20:00+05:30     | 2026-12-01  | 2026 | 6 years 6 mons.. | 2026-12-07 14:20`,
    codeWalkthrough: [
      "`DATE_TRUNC('month', ts)` keeps the year and month and resets day/time to the 1st at `00:00:00`—ideal for grouping monthly data across multiple years!",
      "`EXTRACT(MONTH FROM ts)` returns `1..12` regardless of year (careful when spanning 2025 & 2026!).",
      "`NOW()` returns the start time of the current transaction; `clock_timestamp()` returns wall-clock time mid-transaction.",
    ],
    practicalUseCases: [
      "Generating daily/weekly/monthly active user (DAU/WAU/MAU) charts via `DATE_TRUNC`.",
      "Expiring trials (`WHERE trial_ends_at < NOW()`).",
    ],
    commonMistakes: [
      "Grouping multi-year charts by `EXTRACT(MONTH FROM created_at)` instead of `DATE_TRUNC('month', created_at)` (merges Jan 2025 and Jan 2026 together!).",
      "Confusing `NOW()` (transaction start time) with `clock_timestamp()` inside long batch jobs.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Fetch all orders placed in the last 30 days using `INTERVAL`.",
        solution: `SELECT id, order_date, amount\nFROM orders\nWHERE order_date >= NOW() - INTERVAL '30 days';`,
      },
      {
        difficulty: "Intermediate",
        question: "Group `orders` by month (preserving year) and return the monthly order count.",
        solution: `SELECT DATE_TRUNC('month', order_date)::DATE AS month, COUNT(*) AS orders_count\nFROM orders\nGROUP BY 1\nORDER BY 1;`,
      },
      {
        difficulty: "Advanced",
        question: "Generate a continuous series of all dates in December 2026 using PostgreSQL's `generate_series`.",
        solution: `SELECT gs::DATE AS day\nFROM generate_series('2026-12-01'::DATE, '2026-12-31'::DATE, '1 day') AS gs;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between `DATE_TRUNC('month', dt)` and `EXTRACT(MONTH FROM dt)`?",
        answer:
          "`DATE_TRUNC('month', dt)` returns a full timestamp truncated to the 1st of that specific year+month (e.g., `2026-12-01`). `EXTRACT(MONTH FROM dt)` returns just the integer `12`, losing the year.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "In PostgreSQL, what is the difference between `NOW()` and `clock_timestamp()`?",
        answer:
          "`NOW()` (and `CURRENT_TIMESTAMP`) returns the timestamp when the current transaction began, staying constant within a transaction. `clock_timestamp()` returns the actual real-time wall clock at each evaluation.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How do you count daily signups for the last 7 days including days that had 0 signups?",
        answer:
          "Generate the 7 calendar days with `generate_series(CURRENT_DATE - 6, CURRENT_DATE, '1 day')` and `LEFT JOIN` your `users` table grouped by `DATE(created_at)`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to calculate each employee's tenure in years/months/days from `hired_at`.",
        answer: "SELECT full_name, AGE(CURRENT_DATE, hired_at) AS tenure FROM employees;",
      },
    ],
  }),

  makeSqlTopic({
    num: 30,
    slug: "case-statement",
    module: MOD,
    title: "CASE Statement",
    difficulty: "Beginner",
    readTime: "5 min",
    tags: ["case", "conditional", "pivoting"],
    simpleAnalogy:
      "`CASE WHEN ... THEN ... ELSE ... END` is SQL's `if / else if / else` statement—returning a different label or number for each condition.",
    interviewPitch:
      "`CASE` adds conditional `if/else` branching inside SQL expressions (`SELECT`, `WHERE`, `ORDER BY`, `UPDATE`). It short-circuits at the first true `WHEN` branch and returns `NULL` if no `ELSE` is specified.",
    definition:
      "`CASE` is SQL's conditional expression that evaluates a sequence of conditions and returns the corresponding result expression.",
    whyItMatters:
      "Lets you bucket numeric values into tiers, build custom sort priorities, and pivot rows into summary columns.",
    flowSteps: [
      "Evaluate WHEN conditions top-to-bottom",
      "Stop and return result at the FIRST TRUE branch",
      "If none match, return ELSE value (or NULL if ELSE omitted)",
      "Close block with END",
    ],
    code: `-- Bucketing salaries into tiers + custom ordering
SELECT
  full_name,
  salary,
  CASE
    WHEN salary >= 90000 THEN 'Senior Band'
    WHEN salary >= 75000 THEN 'Mid Band'
    ELSE 'Junior Band'
  END AS compensation_band
FROM employees
ORDER BY CASE department WHEN 'Engineering' THEN 1 WHEN 'Product' THEN 2 ELSE 3 END;`,
    expectedOutput: `  full_name  |  salary  | compensation_band
-------------+----------+-------------------
 Aarav Mehta | 95000.00 | Senior Band
 Priya Nair  | 88000.00 | Mid Band
 Rohan Das   | 72000.00 | Junior Band`,
    codeWalkthrough: [
      "Searched `CASE WHEN cond THEN ...` supports arbitrary conditions (`salary >= 90000`); Simple `CASE col WHEN val THEN ...` only checks equality.",
      "Because `CASE` short-circuits top-to-bottom, put the highest/strictest thresholds first.",
      "Always include `ELSE` unless `NULL` is genuinely desired.",
    ],
    practicalUseCases: [
      "Bucketing ages, scores, or prices into categories (`Low`, `Medium`, `High`).",
      "Conditional batch updates (e.g., applying different raise % by department in a single `UPDATE`).",
    ],
    commonMistakes: [
      "Putting `WHEN salary >= 75000` before `WHEN salary >= 90000` (causes 95000 to match the first branch and never reach Senior Band!).",
      "Checking `CASE col WHEN NULL` in simple CASE syntax—in SQL `col = NULL` is always UNKNOWN! Use searched `CASE WHEN col IS NULL`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Label each product as `'Expensive'` if `price >= 1000`, `'Moderate'` if `price >= 200`, otherwise `'Budget'`.",
        solution: `SELECT name, price,\n  CASE\n    WHEN price >= 1000 THEN 'Expensive'\n    WHEN price >= 200 THEN 'Moderate'\n    ELSE 'Budget'\n  END AS price_tier\nFROM products;`,
      },
      {
        difficulty: "Intermediate",
        question: "Use `CASE` inside an `ORDER BY` so `'urgent'` tickets appear first, `'high'` second, and all others third.",
        solution: `SELECT id, priority, title\nFROM tickets\nORDER BY CASE priority\n  WHEN 'urgent' THEN 1\n  WHEN 'high' THEN 2\n  ELSE 3\nEND, id ASC;`,
      },
      {
        difficulty: "Advanced",
        question: "In one single `UPDATE` on `employees`, give `'Engineering'` a 10% raise and `'Product'` a 7% raise, leaving others unchanged.",
        solution: `UPDATE employees\nSET salary = CASE department\n  WHEN 'Engineering' THEN salary * 1.10\n  WHEN 'Product' THEN salary * 1.07\n  ELSE salary\nEND\nWHERE department IN ('Engineering', 'Product');`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What happens if none of the `WHEN` conditions match in a `CASE` expression and `ELSE` is omitted?",
        answer: "The `CASE` expression returns `NULL`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between Simple `CASE` and Searched `CASE`?",
        answer:
          "Simple `CASE` (`CASE col WHEN 'a' ...`) tests one expression for equality against constants and cannot check `IS NULL` or `>`. Searched `CASE` (`CASE WHEN x > 5 AND y IS NULL ...`) allows full boolean predicates.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How do you swap `'M'` and `'F'` values in a `gender` column using a single `UPDATE` query without a temporary variable?",
        answer: "`UPDATE users SET gender = CASE WHEN gender = 'M' THEN 'F' WHEN gender = 'F' THEN 'M' ELSE gender END;`",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query returning count of orders per status as separate columns (`paid_cnt`, `pending_cnt`) using `SUM(CASE ...)`.",
        answer:
          "SELECT SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_cnt, SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_cnt FROM orders;",
      },
    ],
  }),

  makeSqlTopic({
    num: 31,
    slug: "coalesce-and-nullif",
    module: MOD,
    title: "COALESCE and NULLIF",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["coalesce", "nullif", "null-handling"],
    simpleAnalogy:
      "`COALESCE` is a fallback chain: 'give me mobile phone; if missing, try home phone; if still missing, say N/A'. `NULLIF` is a safety breaker: 'if the divisor is 0, turn it into NULL so division doesn't crash with Division by Zero'.",
    interviewPitch:
      "`COALESCE(a, b, ...)` returns the first non-NULL argument (short-circuiting left to right). `NULLIF(a, b)` returns `NULL` if `a = b`, otherwise returns `a`—most famously combined as `x / NULLIF(y, 0)` to prevent division-by-zero errors.",
    definition:
      "`COALESCE` provides fallback values for `NULL` expressions, while `NULLIF` converts a specific sentinel value (like `0` or `''`) into `NULL`.",
    whyItMatters:
      "Bulletproofs math calculations against divide-by-zero crashes and prevents `NULL`s from poisoning calculations or UI labels.",
    flowSteps: [
      "COALESCE(v1, v2, default): evaluates left-to-right, stops at first non-NULL",
      "NULLIF(a, b): returns NULL when a = b, else returns a",
      "Combine both: `COALESCE(val / NULLIF(denom, 0), 0)`",
    ],
    code: `-- Fallback display name & safe division-by-zero protection
SELECT
  full_name,
  COALESCE(phone, secondary_phone, 'Not Provided') AS contact,
  COALESCE(ROUND(bonus / NULLIF(salary, 0) * 100, 2), 0) AS bonus_pct
FROM employees;`,
    expectedOutput: `  full_name  |   contact    | bonus_pct
-------------+--------------+-----------
 Aarav Mehta | 9876543210   |      5.00
 Priya Nair  | Not Provided |      0.00`,
    codeWalkthrough: [
      "All arguments to `COALESCE` must share a compatible data type (don't mix `INT` and `'N/A'` without casting).",
      "`NULLIF(salary, 0)` turns `0` into `NULL`, so `bonus / NULL` cleanly evaluates to `NULL` instead of throwing `ERROR: division by zero`.",
    ],
    practicalUseCases: [
      "Safe click-through rate calculation: `clicks::NUMERIC / NULLIF(impressions, 0)`.",
      "Turning blank CSV strings into real `NULL`s during import: `NULLIF(TRIM(col), '')`.",
    ],
    commonMistakes: [
      "Mixing incompatible types inside `COALESCE(age, 'Unknown')` without `age::TEXT`.",
      "Writing `COALESCE(a, b)` when `a` is an empty string `''`—`COALESCE` only replaces `NULL`, not `''` (combine with `NULLIF(a, '')`).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Return `full_name` and `bonus`, substituting `0` whenever `bonus` is `NULL`.",
        solution: `SELECT full_name, COALESCE(bonus, 0) AS bonus FROM employees;`,
      },
      {
        difficulty: "Intermediate",
        question: "Calculate `revenue / NULLIF(units_sold, 0)` safely so rows with `0` units sold return `0` instead of crashing.",
        solution: `SELECT product_id, COALESCE(ROUND(revenue / NULLIF(units_sold, 0), 2), 0) AS unit_price\nFROM sales_summary;`,
      },
      {
        difficulty: "Advanced",
        question: "Given `nickname` might be `NULL` OR an empty string `''` (or spaces), return `nickname` if non-blank, otherwise `full_name`.",
        solution: `SELECT COALESCE(NULLIF(TRIM(nickname), ''), full_name) AS display_name FROM users;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "How does `COALESCE(a, b, c)` work?",
        answer:
          "It evaluates arguments from left to right and returns the first argument that is not `NULL`. If all arguments are `NULL`, it returns `NULL`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Does `COALESCE` short-circuit evaluation in PostgreSQL?",
        answer:
          "Yes—once a non-NULL value is found, subsequent arguments (including expensive functions) are not evaluated.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "An analytics query crashes in production with `ERROR: division by zero` on days with zero orders. How do you fix it cleanly?",
        answer: "Wrap the denominator with `NULLIF(denom, 0)`, e.g. `COALESCE(revenue / NULLIF(order_count, 0), 0)`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a PostgreSQL expression that converts empty string `''` in `bio` to `NULL`.",
        answer: "SELECT NULLIF(bio, '') FROM users;",
      },
    ],
  }),

  makeSqlTopic({
    num: 32,
    slug: "cast-and-type-conversion",
    module: MOD,
    title: "CAST and Type Conversion",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["cast", "type-conversion", "postgresql"],
    simpleAnalogy:
      "`CAST` is converting currencies at an airport kiosk: turning text `'123'` into an actual number `123` so you can add tax, or a `TIMESTAMPTZ` into a plain `DATE`.",
    interviewPitch:
      "Type conversion changes a value from one SQL data type to another. PostgreSQL supports both ANSI-standard `CAST(expr AS type)` and the idiomatic shorthand `expr::type` (plus formatting functions `TO_CHAR`, `TO_DATE`, `TO_NUMBER`).",
    definition:
      "`CAST` (and PostgreSQL's `::` operator) explicitly converts an expression's data type into another compatible data type.",
    whyItMatters:
      "Fixes integer-division errors, parses JSON/string inputs cleanly, and ensures type compatibility in `UNION` or `COALESCE`.",
    flowSteps: [
      "Standard SQL syntax: `CAST(value AS target_type)`",
      "PostgreSQL shorthand: `value::target_type`",
      "For custom date/number patterns: `TO_DATE` / `TO_CHAR` / `TO_TIMESTAMP`",
      "Invalid formats throw a runtime conversion error",
    ],
    code: `SELECT
  CAST('42' AS INTEGER) + 8 AS standard_cast,
  '2026-12-07'::DATE AS shorthand_date,
  NOW()::DATE AS today_only,
  TO_DATE('07/12/2026', 'DD/MM/YYYY') AS parsed_custom_date,
  (metadata->>'price')::NUMERIC(10, 2) AS json_price
FROM (SELECT '{"price": "199.50"}'::JSONB AS metadata) t;`,
    expectedOutput: ` standard_cast | shorthand_date | today_only | parsed_custom_date | json_price
---------------+----------------+------------+--------------------+------------
            50 | 2026-12-07     | 2026-12-07 | 2026-12-07         |     199.50`,
    codeWalkthrough: [
      "`expr::type` is PostgreSQL's concise cast syntax (`'42'::INT`), whereas `CAST(expr AS type)` is portable across SQL engines.",
      "Because `->>` extracts JSONB fields as `TEXT`, casting `(metadata->>'price')::NUMERIC` is essential before sorting or summing.",
    ],
    practicalUseCases: [
      "Extracting typed numbers/booleans from `JSONB` payloads.",
      "Casting `INTEGER` to `NUMERIC` before division (`wins::NUMERIC / games`).",
    ],
    commonMistakes: [
      "Using `::` inside parameter placeholders like `$1::int` without checking driver syntax (it works in Postgres, though `CAST($1 AS INT)` is clearer).",
      "Casting non-numeric dirty text like `'100px'::INT`, which throws `invalid input syntax for type integer`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Cast the string `'2026-12-07'` to a `DATE` using both `CAST` and PostgreSQL's `::` shorthand.",
        solution: `SELECT CAST('2026-12-07' AS DATE) AS d1, '2026-12-07'::DATE AS d2;`,
      },
      {
        difficulty: "Intermediate",
        question: "Parse the string `'25-12-2026'` (DD-MM-YYYY) into a PostgreSQL `DATE` using `TO_DATE`.",
        solution: `SELECT TO_DATE('25-12-2026', 'DD-MM-YYYY') AS parsed_date;`,
      },
      {
        difficulty: "Advanced",
        question: "From `events(payload JSONB)`, extract `payload->>'amount'`, cast it to `NUMERIC(10,2)`, and sum it.",
        solution: `SELECT SUM((payload->>'amount')::NUMERIC(10, 2)) AS total_amount FROM events;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `CAST(x AS INT)` and `x::INT`?",
        answer:
          "They do the exact same conversion in PostgreSQL. `CAST()` is ANSI SQL standard (works in MySQL/SQL Server/Postgres), while `::` is PostgreSQL-specific shorthand.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You stored prices inside a `JSONB` column as `{\"amount\": \"99.5\"}` and `ORDER BY payload->>'amount' DESC` puts `'99.5'` above `'100.0'`. Why?",
        answer:
          "`->>` returns `TEXT`, so PostgreSQL sorts lexicographically (`'9' > '1'`). Cast it to numeric: `ORDER BY (payload->>'amount')::NUMERIC DESC`.",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "When should you use `TO_DATE()` or `TO_TIMESTAMP()` instead of `::DATE`?",
        answer:
          "When input strings are not in ISO-8601 format (`YYYY-MM-DD`), such as `'07/12/2026'` (`DD/MM/YYYY`) or `'Dec 07, 2026'`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to cast an integer column `emp_id` to `TEXT` and prefix it with `'EMP-'`.",
        answer: "SELECT 'EMP-' || emp_id::TEXT AS emp_code FROM employees;",
      },
    ],
  }),
];
