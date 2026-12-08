import { makeSqlTopic } from "./helper.js";

const MOD = "5. Subqueries & CTE";

export const sqlModule05SubqueriesCte = [
  makeSqlTopic({
    num: 58,
    slug: "subqueries",
    module: MOD,
    title: "Subqueries",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["subqueries", "nested-queries", "derived-tables"],
    simpleAnalogy:
      "A subquery is asking a helper question inside your main question: 'Give me employees earning more than *the company average*'—SQL computes the inner average first, then uses it in the outer query.",
    interviewPitch:
      "A subquery is a `SELECT` query nested inside another query (`WHERE`, `FROM`, or `SELECT` list). In PostgreSQL, subqueries in `FROM` are derived tables and must have an alias; modern SQL often prefers CTEs (`WITH`) or `JOIN`s for readability.",
    definition:
      "A subquery (inner query) is a `SELECT` statement embedded inside an outer `SELECT`, `INSERT`, `UPDATE`, or `DELETE` statement.",
    whyItMatters:
      "Solves multi-step problems—like comparing rows against dynamic averages or filtering based on aggregated totals—in a single SQL query.",
    flowSteps: [
      "Inner query executes (once if non-correlated, per row if correlated)",
      "Result is passed into outer query (scalar, list, or derived table)",
      "Outer query completes evaluation",
    ],
    code: `-- Subquery in WHERE + Subquery in FROM (derived table)
SELECT emp_id, full_name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);

-- Derived table in FROM (alias is mandatory in PostgreSQL!)
SELECT dept, avg_sal
FROM (
  SELECT department AS dept, ROUND(AVG(salary), 2) AS avg_sal
  FROM employees
  GROUP BY department
) AS dept_stats
WHERE avg_sal > 80000;`,
    expectedOutput: ` emp_id |  full_name  |  salary
--------+-------------+----------
      1 | Aarav Mehta | 95000.00
      2 | Priya Nair  | 88000.00`,
    codeWalkthrough: [
      "Always give `FROM (...) AS alias_name` an alias in PostgreSQL.",
      "Subqueries can appear in `SELECT` (scalar only), `FROM` (derived table), and `WHERE`/`HAVING`.",
    ],
    practicalUseCases: [
      "Comparing items against a dynamic benchmark (`> AVG(price)`).",
      "Double-aggregation (e.g., max of monthly sums) via a derived table in `FROM`.",
    ],
    commonMistakes: [
      "Omitting the alias on a `FROM (...)` subquery (`ERROR: subquery in FROM must have an alias`).",
      "Putting a multi-row subquery inside `= (...)` instead of `IN (...)`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all products priced above the average product price.",
        solution: `SELECT product_id, name, price\nFROM products\nWHERE price > (SELECT AVG(price) FROM products);`,
      },
      {
        difficulty: "Intermediate",
        question: "Find the maximum of department average salaries using a subquery in `FROM`.",
        solution: `SELECT MAX(avg_sal) AS highest_dept_avg\nFROM (\n  SELECT AVG(salary) AS avg_sal FROM employees GROUP BY department\n) AS dept_avgs;`,
      },
      {
        difficulty: "Advanced",
        question: "Select each employee's `full_name`, `salary`, and the difference from the overall average salary `(salary - overall_avg)` using a scalar subquery in `SELECT`.",
        solution: `SELECT full_name, salary,\n       ROUND(salary - (SELECT AVG(salary) FROM employees), 2) AS diff_from_avg\nFROM employees;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Where can subqueries be placed inside a `SELECT` statement?",
        answer: "In the `SELECT` list (scalar), the `FROM` clause (derived table), the `JOIN` clause, and the `WHERE` or `HAVING` clauses.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare a non-correlated subquery vs. a correlated subquery.",
        answer:
          "A non-correlated subquery is independent and executes once before the outer query. A correlated subquery references columns from the outer query and logically evaluates per outer row (unless PostgreSQL flattens it into a join).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why does `SELECT * FROM (SELECT id FROM users);` fail in PostgreSQL?",
        answer: "PostgreSQL requires every subquery in `FROM` to have an alias (e.g., `AS sub`).",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query to find orders whose `total` exceeds the average order `total`.",
        answer: "SELECT * FROM orders WHERE total > (SELECT AVG(total) FROM orders);",
      },
    ],
  }),

  makeSqlTopic({
    num: 59,
    slug: "single-row-subquery",
    module: MOD,
    title: "Single Row Subquery",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["subqueries", "scalar-subquery"],
    simpleAnalogy:
      "A Single Row (Scalar) Subquery returns at most one single cell—like looking up 'who earns the highest salary?' and plugging that one number into `WHERE salary = ...`.",
    interviewPitch:
      "A Single Row Subquery returns at most one row and one column (a scalar), allowing standard comparison operators (`=`, `>`, `<`, `>=`, `<>`). If it returns 0 rows, it evaluates to `NULL`; if it unexpectedly returns 2+ rows, PostgreSQL throws `ERROR: more than one row returned by a subquery used as an expression`.",
    definition:
      "A Single Row (Scalar) Subquery returns zero or one row with a single column, usable anywhere a single value expression is valid.",
    whyItMatters:
      "Ideal for comparing rows against dynamic single benchmarks (`MAX`, `MIN`, `AVG`, or a unique lookup).",
    flowSteps: [
      "Ensure subquery guarantees <= 1 row (via aggregate or LIMIT 1 / unique key)",
      "Compare using `=`, `>`, `<`, `>=`, `<=`, `<>`",
      "If 0 rows returned -> NULL; if >= 2 rows -> runtime error!",
    ],
    code: `-- Employees earning the exact maximum salary
SELECT emp_id, full_name, salary
FROM employees
WHERE salary = (SELECT MAX(salary) FROM employees);

-- Employees hired after Aarav Mehta
SELECT emp_id, full_name, hired_at
FROM employees
WHERE hired_at > (
  SELECT hired_at FROM employees WHERE email = 'aarav@corp.com' LIMIT 1
);`,
    expectedOutput: ` emp_id |  full_name  |  salary
--------+-------------+----------
      1 | Aarav Mehta | 95000.00`,
    codeWalkthrough: [
      "Aggregates without `GROUP BY` (like `MAX(salary)`) always return strictly 1 row—making them safe for `=`.",
      "Lookup subqueries on non-unique columns should use `LIMIT 1` or switch to `IN` if multiple rows are possible.",
    ],
    practicalUseCases: [
      "Finding the person(s) tied for the maximum score or salary.",
      "Filtering rows newer than the latest batch timestamp (`WHERE created_at > (SELECT MAX(synced_at) FROM sync_log)`).",
    ],
    commonMistakes: [
      "Using `=` with a subquery on a non-unique column (e.g., `WHERE department = (SELECT department FROM employees WHERE salary > 80000)` throws a runtime error when 2 rows match!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find the employee(s) earning the lowest salary in `employees` using a single-row subquery.",
        solution: `SELECT emp_id, full_name, salary\nFROM employees\nWHERE salary = (SELECT MIN(salary) FROM employees);`,
      },
      {
        difficulty: "Intermediate",
        question: "Find all employees in the same department as `'Priya Nair'` (excluding Priya herself).",
        solution: `SELECT emp_id, full_name, department\nFROM employees\nWHERE department = (\n  SELECT department FROM employees WHERE full_name = 'Priya Nair' LIMIT 1\n)\n  AND full_name <> 'Priya Nair';`,
      },
      {
        difficulty: "Advanced",
        question: "Find the second highest salary using a single-row subquery.",
        solution: `SELECT MAX(salary) AS second_highest_salary\nFROM employees\nWHERE salary < (SELECT MAX(salary) FROM employees);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Which comparison operators are valid with a Single Row Subquery?",
        answer: "Standard scalar operators: `=`, `<>`/`!=`, `>`, `<`, `>=`, `<=`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "What happens if `WHERE salary = (SELECT salary FROM employees WHERE dept = 'Sales')` finds 3 Sales employees?",
        answer: "PostgreSQL throws `ERROR: more than one row returned by a subquery used as an expression`. Use `IN` instead of `=`, or add `LIMIT 1` / an aggregate.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "What does `WHERE price > (SELECT MAX(price) FROM empty_table)` return?",
        answer: "`MAX()` on an empty table returns `NULL`, so `price > NULL` is `UNKNOWN`, returning 0 rows.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query finding all orders placed on the exact same date as the most recent order.",
        answer: "SELECT * FROM orders WHERE order_date = (SELECT MAX(order_date) FROM orders);",
      },
    ],
  }),

  makeSqlTopic({
    num: 60,
    slug: "multiple-row-subquery",
    module: MOD,
    title: "Multiple Row Subquery",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["subqueries", "in", "any", "all"],
    simpleAnalogy:
      "When the inner question returns a *list* of answers instead of one single number (like 'all departments located in Bangalore'), you can't use `=`—you must use `IN`, `ANY`, or `ALL`.",
    interviewPitch:
      "A Multiple Row Subquery returns zero, one, or many rows and must be paired with set operators (`IN`, `NOT IN`, `ANY`/`SOME`, `ALL`, or `EXISTS`). PostgreSQL also supports multi-column tuple comparisons like `WHERE (dept_id, salary) IN (SELECT dept_id, MAX(salary) ...)`!",
    definition:
      "A Multiple Row Subquery returns a list of values (or tuples) evaluated via multi-row operators like `IN`, `ANY`, `ALL`, or `EXISTS`.",
    whyItMatters:
      "Lets you filter against dynamic sets of IDs or find per-group extrema cleanly using tuple `IN`.",
    flowSteps: [
      "Inner query returns 0..N rows",
      "Outer query checks membership with IN, ANY, ALL, or EXISTS",
      "For tuple comparisons: `(col1, col2) IN (SELECT c1, c2 ...)`",
    ],
    code: `-- Single-column multi-row subquery
SELECT emp_id, full_name
FROM employees
WHERE dept_id IN (
  SELECT dept_id FROM departments WHERE location = 'Bengaluru'
);

-- Multi-column tuple subquery: highest earner in each department
SELECT department, full_name, salary
FROM employees
WHERE (department, salary) IN (
  SELECT department, MAX(salary)
  FROM employees
  GROUP BY department
);`,
    expectedOutput: ` department  |  full_name  |  salary
-------------+-------------+----------
 Engineering | Aarav Mehta | 95000.00
 Product     | Priya Nair  | 88000.00`,
    codeWalkthrough: [
      "Tuple `(department, salary) IN (SELECT department, MAX(salary) ...)` is valid PostgreSQL & ANSI SQL syntax and great for per-group max/min queries!",
      "If using `NOT IN`, always filter `WHERE col IS NOT NULL` inside the subquery (or use `NOT EXISTS`).",
    ],
    practicalUseCases: [
      "Filtering records belonging to departments in specific cities.",
      "Fetching the highest-paid employee or latest order per group via tuple `IN`.",
    ],
    commonMistakes: [
      "Using `=` instead of `IN` on a subquery that returns multiple rows.",
      "Using `NOT IN` when the subquery might emit a `NULL`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all `orders` placed by customers whose `country = 'India'` using `IN`.",
        solution: `SELECT order_id, customer_id, total\nFROM orders\nWHERE customer_id IN (SELECT customer_id FROM customers WHERE country = 'India');`,
      },
      {
        difficulty: "Intermediate",
        question: "Find the most expensive product(s) in each `category` using a tuple `(category, price) IN (...)` subquery.",
        solution: `SELECT category, name, price\nFROM products\nWHERE (category, price) IN (\n  SELECT category, MAX(price) FROM products GROUP BY category\n);`,
      },
      {
        difficulty: "Advanced",
        question: "Find employees whose salary is higher than ALL salaries in the `'Sales'` department.",
        solution: `SELECT emp_id, full_name, salary\nFROM employees\nWHERE salary > ALL (\n  SELECT salary FROM employees WHERE department = 'Sales' AND salary IS NOT NULL\n);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Which operators are used with Multiple Row Subqueries?",
        answer: "`IN`, `NOT IN`, `ANY` (`SOME`), `ALL`, and `EXISTS`/`NOT EXISTS`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare `col IN (SELECT ...)` vs. `JOIN`.",
        answer:
          "`IN` tests membership without multiplying outer rows if the subquery has duplicates (semi-join). A regular `JOIN` can duplicate outer rows if the inner table has multiple matches per key.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Does PostgreSQL support multi-column `IN` subqueries like `WHERE (a, b) IN (SELECT x, y FROM ...)`?",
        answer: "Yes! Row-constructor comparisons work natively in PostgreSQL.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query finding customers who placed at least one order over `10000` using a multi-row `IN` subquery.",
        answer: "SELECT customer_id, full_name FROM customers WHERE customer_id IN (SELECT customer_id FROM orders WHERE total > 10000);",
      },
    ],
  }),

  makeSqlTopic({
    num: 61,
    slug: "correlated-subquery",
    module: MOD,
    title: "Correlated Subquery",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["subqueries", "correlated", "execution"],
    simpleAnalogy:
      "A non-correlated subquery computes one number once for everybody. A correlated subquery asks a *custom* question for each row—like 'Does *this* employee earn above the average of *their own department*?'",
    interviewPitch:
      "A correlated subquery references one or more columns from the outer query, making it dependent on the current outer row. Conceptually it runs once per outer row (O(N²) if naive), though PostgreSQL's optimizer often decorrelates it or executes it via an indexed `SubPlan` / `Hash Semi Join`. Usually `EXISTS` or Window Functions (`AVG() OVER (PARTITION BY ...)`) are faster.",
    definition:
      "A correlated subquery is an inner query that references columns from the outer query, conceptually re-evaluating for each candidate row of the outer table.",
    whyItMatters:
      "Solves per-group comparisons and row-level existence checks (`EXISTS`), and knowing when to replace it with a Window Function or `JOIN` avoids slow queries.",
    flowSteps: [
      "Outer query picks a candidate row (e.g., `e`)",
      "Inner query substitutes `e.department` into its WHERE clause",
      "Inner query computes result for that specific row",
      "Outer query keeps or rejects `e`, then moves to next row",
    ],
    code: `-- Employees earning more than their OWN department's average
SELECT e.emp_id, e.full_name, e.department, e.salary
FROM employees e
WHERE e.salary > (
  SELECT AVG(e2.salary)
  FROM employees e2
  WHERE e2.department = e.department
);`,
    expectedOutput: ` emp_id |  full_name  | department  |  salary
--------+-------------+-------------+----------
      1 | Aarav Mehta | Engineering | 95000.00`,
    codeWalkthrough: [
      "Notice `WHERE e2.department = e.department`—that reference to outer alias `e` makes it correlated!",
      "You cannot run the inner query by itself because `e.department` is unknown outside the outer query.",
      "Index `employees(department)` or rewrite with a Window Function (`AVG(salary) OVER (PARTITION BY department)`) so the table is scanned only once!",
    ],
    practicalUseCases: [
      "Finding items above their own category average.",
      "Checking row existence with `EXISTS (SELECT 1 FROM child WHERE child.parent_id = parent.id)`.",
    ],
    commonMistakes: [
      "Using a correlated subquery in `SELECT` on a 1M-row table when a single `GROUP BY` + `LEFT JOIN` or Window Function runs 100× faster.",
      "Forgetting outer aliases (`WHERE department = department` accidentally compares inner `department` to itself!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find products priced higher than the average price of their own `category` using a correlated subquery.",
        solution: `SELECT p.product_id, p.name, p.category, p.price\nFROM products p\nWHERE p.price > (\n  SELECT AVG(p2.price) FROM products p2 WHERE p2.category = p.category\n);`,
      },
      {
        difficulty: "Intermediate",
        question: "For each customer, select `full_name` and their latest `order_date` using a correlated subquery.",
        solution: `SELECT c.full_name,\n       (SELECT MAX(o.order_date) FROM orders o WHERE o.customer_id = c.customer_id) AS last_order\nFROM customers c;`,
      },
      {
        difficulty: "Advanced",
        question: "Rewrite the correlated 'salary > dept average' query using a CTE + Window Function so `employees` is scanned once instead of per-row.",
        solution: `WITH dept_bench AS (\n  SELECT emp_id, full_name, department, salary,\n         AVG(salary) OVER (PARTITION BY department) AS dept_avg\n  FROM employees\n)\nSELECT emp_id, full_name, department, salary\nFROM dept_bench\nWHERE salary > dept_avg;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What distinguishes a correlated subquery from a standard subquery?",
        answer:
          "A correlated subquery references a column from the outer query, so it cannot be executed independently and logically depends on each outer row.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why are Window Functions or `JOIN`s often preferred over correlated subqueries for per-group aggregations?",
        answer:
          "A correlated `AVG(...)` subquery can cause nested-loop re-scans for each outer row on large tables, whereas a Window Function (`AVG() OVER (PARTITION BY ...)`) or pre-aggregated CTE computes all group averages in a single pass.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "What bug happens if you forget table aliases inside `WHERE salary > (SELECT AVG(salary) FROM employees WHERE department = department)`?",
        answer:
          "Inside the subquery, both `department` references resolve to the inner table (`e2.department = e2.department`), turning it into `WHERE TRUE` (global average instead of per-department average)!",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a correlated subquery finding all orders whose `total` exceeds that specific customer's average order total.",
        answer:
          "SELECT o.order_id, o.customer_id, o.total FROM orders o WHERE o.total > (SELECT AVG(o2.total) FROM orders o2 WHERE o2.customer_id = o.customer_id);",
      },
    ],
  }),

  makeSqlTopic({
    num: 62,
    slug: "exists",
    module: MOD,
    title: "EXISTS",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["exists", "semi-join", "subqueries"],
    simpleAnalogy:
      "`EXISTS` is peeking through a window: the moment you spot even ONE matching item inside the room, you immediately shout 'YES!' and move on without counting the rest.",
    interviewPitch:
      "`EXISTS` tests whether a correlated subquery returns at least one row, returning a strict boolean (`TRUE` or `FALSE`, never `UNKNOWN`). PostgreSQL executes `EXISTS` as a Semi-Join—stopping at the very first match per outer row without duplicating outer rows.",
    definition:
      "`EXISTS` is a boolean operator that evaluates to `TRUE` if the subquery returns one or more rows, and `FALSE` if it returns zero rows.",
    whyItMatters:
      "Much cleaner and safer than `JOIN + DISTINCT` (avoids row multiplication) and `IN` when checking relationships across large tables.",
    flowSteps: [
      "Take one outer row",
      "Probe subquery for first matching row",
      "Stop immediately on first match (`TRUE`) -> Semi-Join!",
      "Subquery SELECT list (`SELECT 1`) is ignored",
    ],
    code: `-- Customers who have placed at least one 'paid' order (no duplicates!)
SELECT c.customer_id, c.full_name
FROM customers c
WHERE EXISTS (
  SELECT 1
  FROM orders o
  WHERE o.customer_id = c.customer_id
    AND o.status = 'paid'
);`,
    expectedOutput: ` customer_id |  full_name
-------------+-------------
           1 | Aarav Mehta
           2 | Priya Nair`,
    codeWalkthrough: [
      "Conventionally write `SELECT 1` inside `EXISTS`—PostgreSQL ignores the actual columns selected and only checks row existence.",
      "Even if a customer has 10,000 paid orders, `EXISTS` stops on the 1st order and returns the customer once.",
    ],
    practicalUseCases: [
      "Checking if a parent entity has at least one matching child (`has_paid_order`) without needing `DISTINCT`.",
      "Filtering permissions (`WHERE EXISTS (SELECT 1 FROM user_roles ...)`).",
    ],
    commonMistakes: [
      "Forgetting the correlation predicate `WHERE o.customer_id = c.customer_id` inside `EXISTS`—making it `TRUE` for EVERY customer!",
      "Thinking `SELECT NULL` inside `EXISTS` returns `FALSE` (`EXISTS (SELECT NULL)` returns `TRUE` because 1 row exists!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "List all `departments` that have at least one employee using `EXISTS`.",
        solution: `SELECT d.dept_id, d.dept_name\nFROM departments d\nWHERE EXISTS (SELECT 1 FROM employees e WHERE e.dept_id = d.dept_id);`,
      },
      {
        difficulty: "Intermediate",
        question: "Find customers who placed at least one order in 2026 totaling over `1000` using `EXISTS`.",
        solution: `SELECT c.customer_id, c.full_name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.customer_id\n    AND o.order_date >= '2026-01-01'\n    AND o.total > 1000\n);`,
      },
      {
        difficulty: "Advanced",
        question: "Update `customers.is_vip = TRUE` for customers who have at least 3 `'paid'` orders using `EXISTS`.",
        solution: `UPDATE customers c\nSET is_vip = TRUE\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.customer_id AND o.status = 'paid'\n  GROUP BY o.customer_id\n  HAVING COUNT(*) >= 3\n);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `SELECT * FROM users WHERE EXISTS (SELECT NULL);` return?",
        answer: "All rows from `users`! `EXISTS` checks whether a row exists in the subquery result, not whether its column value is non-null.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare `EXISTS` vs. `INNER JOIN + DISTINCT` for finding customers who have orders.",
        answer:
          "`EXISTS` performs a Semi-Join, stopping on the 1st matching order per customer and avoiding a costly `DISTINCT` sort/hash over multiplied rows.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "In PostgreSQL, is `SELECT 1` inside `EXISTS (...)` faster than `SELECT *`?",
        answer:
          "They perform identically—PostgreSQL's planner explicitly ignores the target `SELECT` list inside `EXISTS` and treats both the same.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write an `EXISTS` query to find all authors who have published at least one book.",
        answer: "SELECT a.id, a.name FROM authors a WHERE EXISTS (SELECT 1 FROM books b WHERE b.author_id = a.id);",
      },
    ],
  }),

  makeSqlTopic({
    num: 63,
    slug: "not-exists",
    module: MOD,
    title: "NOT EXISTS",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["not-exists", "anti-join", "null-safe"],
    simpleAnalogy:
      "`NOT EXISTS` checks each customer and keeps them ONLY if you peek into the `orders` room and find zero matching orders—and unlike `NOT IN`, stray `NULL`s never trick it!",
    interviewPitch:
      "`NOT EXISTS` returns `TRUE` when the correlated subquery yields zero rows. It is strictly superior to `NOT IN (subquery)` because `NOT EXISTS` is completely immune to `NULL` values in the child table and compiles to an efficient PostgreSQL Hash/Merge Anti-Join.",
    definition:
      "`NOT EXISTS` is a boolean operator that evaluates to `TRUE` when its subquery returns zero rows.",
    whyItMatters:
      "The safest, fastest anti-join pattern in SQL for finding missing/unmatched records.",
    flowSteps: [
      "Evaluate outer row",
      "Probe subquery for matching child row",
      "If 0 matches found -> return TRUE (keep outer row)",
      "If >= 1 match found -> stop immediately and reject outer row",
    ],
    code: `-- Customers who have NEVER placed an order (NULL-safe Anti-Join!)
SELECT c.customer_id, c.full_name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1
  FROM orders o
  WHERE o.customer_id = c.customer_id
);`,
    expectedOutput: ` customer_id | full_name
-------------+-----------
           3 | Rohan Das`,
    codeWalkthrough: [
      "Even if `orders.customer_id` has 100 `NULL` rows, `NOT EXISTS` still accurately finds Rohan Das (whereas `NOT IN` would return 0 rows!).",
      "PostgreSQL's planner turns `NOT EXISTS` into a `Hash Anti Join` or `Merge Anti Join`.",
    ],
    practicalUseCases: [
      "Finding orphan-free gaps (products never ordered, users who never logged in).",
      "Idempotent insert/cleanup jobs (`DELETE FROM staging WHERE NOT EXISTS (...)`).",
    ],
    commonMistakes: [
      "Using `NOT IN (SELECT ...)` on nullable columns instead of `NOT EXISTS`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all `departments` that currently have zero employees using `NOT EXISTS`.",
        solution: `SELECT d.dept_id, d.dept_name\nFROM departments d\nWHERE NOT EXISTS (SELECT 1 FROM employees e WHERE e.dept_id = d.dept_id);`,
      },
      {
        difficulty: "Intermediate",
        question: "Find `products` that have never been ordered in 2026 using `NOT EXISTS`.",
        solution: `SELECT p.product_id, p.name\nFROM products p\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM order_items oi\n  JOIN orders o ON oi.order_id = o.order_id\n  WHERE oi.product_id = p.product_id\n    AND o.order_date >= '2026-01-01' AND o.order_date < '2027-01-01'\n);`,
      },
      {
        difficulty: "Advanced",
        question: "Find customers who have placed orders, NONE of which had `status = 'refunded'`, using `EXISTS` and `NOT EXISTS`.",
        solution: `SELECT c.customer_id, c.full_name\nFROM customers c\nWHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)\n  AND NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id AND o.status = 'refunded');`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why is `NOT EXISTS` safer and often better than `NOT IN`?",
        answer:
          "If the subquery in `NOT IN` returns any `NULL`, `NOT IN` evaluates to `UNKNOWN` and returns 0 rows. `NOT EXISTS` only checks row absence (`TRUE`/`FALSE`), never breaks on `NULL`, and uses Anti-Join plans.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare `NOT EXISTS` vs. `LEFT JOIN ... WHERE right.id IS NULL`.",
        answer:
          "In PostgreSQL, the query planner optimizes both into the exact same Anti-Join plan in most cases; `NOT EXISTS` is often clearer in intent because it doesn't introduce right-table columns into scope.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How do you express 'customers who bought EVERY product in category Electronics' using `NOT EXISTS`?",
        answer:
          "Double negation: find customers where there does `NOT EXIST` an Electronics product that does `NOT EXIST` in that customer's purchases!",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a `NOT EXISTS` query to find users who have never posted a comment.",
        answer: "SELECT u.id, u.name FROM users u WHERE NOT EXISTS (SELECT 1 FROM comments c WHERE c.user_id = u.id);",
      },
    ],
  }),

  makeSqlTopic({
    num: 64,
    slug: "any-and-all",
    module: MOD,
    title: "ANY and ALL",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["any", "all", "arrays", "subqueries"],
    simpleAnalogy:
      "`> ANY` means 'beating at least ONE person in the group' (beating the minimum). `> ALL` means 'beating EVERY single person in the group' (beating the maximum).",
    interviewPitch:
      "`ANY` (synonym `SOME`) returns true if the comparison holds for at least one element in a subquery or array; `ALL` returns true only if it holds for every element. In PostgreSQL, `col = ANY($1)` is also the idiomatic way to pass parameterized array lists from Node/Go/Python!",
    definition:
      "`ANY` and `ALL` are quantified comparison operators comparing a scalar expression against a subquery result set or a PostgreSQL array.",
    whyItMatters:
      "Super useful for clean `> ALL` / `< ANY` comparisons and essential in PostgreSQL drivers (`WHERE id = ANY($1::int[])`) since prepared statements can't bind variable-length `IN (...)` lists easily.",
    flowSteps: [
      "`x = ANY(list)` is equivalent to `x IN (list)`",
      "`x > ANY(list)` is true if x > MIN(list)",
      "`x > ALL(list)` is true if x > MAX(list)",
      "Empty subquery/array: `ANY` -> FALSE, `ALL` -> TRUE!",
    ],
    code: `-- Salary higher than ALL Product dept salaries
SELECT full_name, salary
FROM employees
WHERE salary > ALL (
  SELECT salary FROM employees WHERE department = 'Product' AND salary IS NOT NULL
);

-- PostgreSQL parameterized array check (great for Node/Python/Go!)
SELECT emp_id, full_name
FROM employees
WHERE department = ANY(ARRAY['Engineering', 'Design']);`,
    expectedOutput: `  full_name  |  salary
-------------+----------
 Aarav Mehta | 95000.00

 emp_id |  full_name
--------+-------------
      1 | Aarav Mehta`,
    codeWalkthrough: [
      "Remember the edge case: if the subquery returns 0 rows, `x > ALL (empty)` returns **TRUE** (vacuously true), while `x > ANY (empty)` returns **FALSE**.",
      "Using `WHERE id = ANY($1::bigint[])` lets you pass an array parameter in a single prepared statement instead of building dynamic `IN ($1, $2, ...)` SQL strings.",
    ],
    practicalUseCases: [
      "Passing dynamic arrays cleanly from backend APIs (`WHERE id = ANY($1)`).",
      "Checking if a product is cheaper than all competitors (`price < ALL (...)`).",
    ],
    commonMistakes: [
      "Writing `x <> ANY (...)` thinking it excludes a list (`'a' <> ANY('a', 'b')` is `TRUE` because `'a' <> 'b'`! Use `x <> ALL (...)` or `NOT (x = ANY(...))`).",
      "Forgetting `NULL` inside `> ALL (subquery)`—one `NULL` causes `ALL` to return `UNKNOWN`!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Select employees whose `department` matches `ANY(ARRAY['Engineering', 'Product'])`.",
        solution: `SELECT emp_id, full_name, department\nFROM employees\nWHERE department = ANY(ARRAY['Engineering', 'Product']);`,
      },
      {
        difficulty: "Intermediate",
        question: "Find employees earning more than *at least one* employee in `'Engineering'` using `> ANY`.",
        solution: `SELECT emp_id, full_name, salary\nFROM employees\nWHERE salary > ANY (\n  SELECT salary FROM employees WHERE department = 'Engineering' AND salary IS NOT NULL\n);`,
      },
      {
        difficulty: "Advanced",
        question: "Explain why `WHERE department <> ANY(ARRAY['HR', 'Sales'])` fails to exclude HR and Sales, and write the correct query using `ALL`.",
        solution: `SELECT emp_id, full_name, department\nFROM employees\nWHERE department <> ALL(ARRAY['HR', 'Sales']);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `salary > ANY (...)` and `salary > ALL (...)`?",
        answer:
          "`> ANY` is true if `salary` is greater than *at least one* value (i.e., `> MIN`). `> ALL` is true only if `salary` is greater than *every* value (i.e., `> MAX`).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why do PostgreSQL backend drivers prefer `WHERE id = ANY($1)` over `WHERE id IN ($1, $2, ...)`?",
        answer:
          "`ANY($1)` takes a single typed array parameter regardless of list length, enabling one cached prepared statement plan and avoiding SQL-string concatenation.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "What happens if `WHERE status <> ANY(ARRAY['draft', 'archived'])` runs on a row with `status = 'draft'`?",
        answer:
          "It returns `TRUE`! Because `'draft' <> 'archived'` is `TRUE`, satisfying 'at least one'. Always use `<> ALL(...)` or `NOT (status = ANY(...))` for exclusion.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `ALL` return when the subquery produces zero rows?",
        answer: "`TRUE` (vacuously true), whereas `ANY` returns `FALSE`.",
      },
    ],
  }),

  makeSqlTopic({
    num: 65,
    slug: "cte-with",
    module: MOD,
    title: "CTE (WITH)",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["cte", "with", "readability", "materialized"],
    simpleAnalogy:
      "A CTE (`WITH`) is like chopping your vegetables into labeled bowls *before* cooking—instead of cramming deeply nested subqueries inside parentheses, you name each clean step at the top and read the final query top-to-bottom.",
    interviewPitch:
      "A Common Table Expression (`WITH cte AS (...)`) defines a temporary named result set scoped to a single statement (`SELECT`, `INSERT`, `UPDATE`, `DELETE`). Since PostgreSQL 12, non-recursive CTEs referenced once are **inlined** by the optimizer by default (no optimization fence unless you explicitly write `AS MATERIALIZED`).",
    definition:
      "A CTE (`WITH` clause) is a temporary named query block defined prior to the main SQL statement to structure complex multi-step transformations cleanly.",
    whyItMatters:
      "Transforms unreadable 100-line nested subqueries into clean, self-documenting, testable steps—and even supports data-modifying CTEs (`WITH deleted AS (DELETE ... RETURNING *) INSERT INTO archive ...`) in PostgreSQL!",
    flowSteps: [
      "Define named step(s) with `WITH step1 AS (...), step2 AS (...)`",
      "Later CTEs can reference earlier CTEs",
      "PG 12+: single-use CTEs are inlined into planner automatically",
      "Main SELECT / INSERT / UPDATE / DELETE consumes CTEs",
    ],
    code: `WITH dept_totals AS (
  SELECT
    department,
    COUNT(*) AS headcount,
    ROUND(AVG(salary), 2) AS avg_salary
  FROM employees
  GROUP BY department
)
SELECT
  e.full_name,
  e.department,
  e.salary,
  d.avg_salary
FROM employees e
JOIN dept_totals d ON e.department = d.department
WHERE e.salary >= d.avg_salary;`,
    expectedOutput: `  full_name  | department  |  salary  | avg_salary
-------------+-------------+----------+------------
 Aarav Mehta | Engineering | 95000.00 |   83500.00
 Priya Nair  | Product     | 88000.00 |   88000.00`,
    codeWalkthrough: [
      "Multiple CTEs are separated by commas `,` (never repeat the `WITH` keyword!).",
      "PostgreSQL supports data-modifying CTEs: `WITH moved AS (DELETE FROM active_jobs ... RETURNING *) INSERT INTO archived_jobs SELECT * FROM moved;`.",
      "Use `WITH cte AS MATERIALIZED (...)` if a CTE is expensive and referenced multiple times so it runs once.",
    ],
    practicalUseCases: [
      "Multi-stage analytics pipelines (clean → aggregate → rank → join).",
      "Atomic row archival using `DELETE ... RETURNING *` inside a `WITH` clause.",
    ],
    commonMistakes: [
      "Writing `WITH a AS (...), WITH b AS (...)` (only write `WITH` once!).",
      "Thinking CTEs are persisted across multiple separate queries (they live only for one statement; use a Temp Table or View if needed across queries).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Write a CTE `high_earners` selecting employees with `salary > 85000`, then query `COUNT(*)` from it.",
        solution: `WITH high_earners AS (\n  SELECT emp_id, full_name, salary FROM employees WHERE salary > 85000\n)\nSELECT COUNT(*) AS high_earner_count FROM high_earners;`,
      },
      {
        difficulty: "Intermediate",
        question: "Chain two CTEs: `customer_spend` (total spend per customer) and `vip_customers` (spend > 5000), then join `customers` to get their names.",
        solution: `WITH customer_spend AS (\n  SELECT customer_id, SUM(total) AS total_spent FROM orders GROUP BY customer_id\n),\nvip_customers AS (\n  SELECT customer_id, total_spent FROM customer_spend WHERE total_spent > 5000\n)\nSELECT c.full_name, v.total_spent\nFROM vip_customers v\nJOIN customers c ON v.customer_id = c.customer_id;`,
      },
      {
        difficulty: "Advanced",
        question: "Move all `orders` with `status = 'archived'` from `orders` into `orders_archive` atomically using a PostgreSQL data-modifying CTE.",
        solution: `WITH moved_rows AS (\n  DELETE FROM orders\n  WHERE status = 'archived'\n  RETURNING *\n)\nINSERT INTO orders_archive\nSELECT * FROM moved_rows;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What is a CTE and what is its lifetime?",
        answer: "A Common Table Expression (`WITH`) is a temporary named result set whose scope lasts strictly for the single SQL statement that follows it.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "How did PostgreSQL 12 change CTE performance (`MATERIALIZED` vs. `NOT MATERIALIZED`)?",
        answer:
          "Before PG 12, CTEs were always optimization fences (materialized independently, blocking index pushdowns from the outer query). Since PG 12, non-recursive CTEs referenced once are inlined (`NOT MATERIALIZED`) by default.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare a CTE vs. a Temporary Table vs. a View.",
        answer:
          "A CTE exists for 1 query. A Temporary Table persists for the current session/transaction and can be indexed. A View is a saved query definition stored permanently in the database.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a CTE query to find the department with the highest total payroll.",
        answer:
          "WITH dept_pay AS (SELECT department, SUM(salary) AS payroll FROM employees GROUP BY department) SELECT department, payroll FROM dept_pay ORDER BY payroll DESC LIMIT 1;",
      },
    ],
  }),

  makeSqlTopic({
    num: 66,
    slug: "recursive-cte",
    module: MOD,
    title: "Recursive CTE",
    difficulty: "Advanced",
    readTime: "6 min",
    tags: ["cte", "recursive", "trees", "graphs"],
    simpleAnalogy:
      "A Recursive CTE is climbing down a family tree: start at the Root ancestor (anchor query), then repeatedly find 'all children of the people we just found' until nobody new is left!",
    interviewPitch:
      "`WITH RECURSIVE` lets a CTE reference itself to traverse arbitrary-depth trees, org charts, bills of materials, or generate sequences. It consists of an **anchor (base) member**, `UNION ALL`, and a **recursive member**—and you should always guard cyclic graphs with a `depth` cap or visited-path array (`CYCLE` in PG 14+).",
    definition:
      "A Recursive CTE (`WITH RECURSIVE`) is a self-referencing CTE that iteratively executes a recursive query over the working rows produced by the previous iteration until no new rows are produced.",
    whyItMatters:
      "Standard joins can only traverse fixed depth; `WITH RECURSIVE` traverses unlimited hierarchy depth (categories, comments, org trees, graphs) in one SQL query.",
    flowSteps: [
      "1. Anchor Member executes once -> initial working table",
      "2. Recursive Member runs against working table -> produces new rows",
      "3. Append new rows via UNION ALL (or UNION to deduplicate)",
      "4. Repeat step 2–3 until recursive member returns 0 rows",
    ],
    code: `-- Walk org chart top-down from CEO (manager_id IS NULL)
WITH RECURSIVE org_tree AS (
  -- Base / Anchor member
  SELECT emp_id, full_name, manager_id, 1 AS level, full_name::TEXT AS path
  FROM employees
  WHERE manager_id IS NULL

  UNION ALL

  -- Recursive member
  SELECT e.emp_id, e.full_name, e.manager_id, ot.level + 1, ot.path || ' -> ' || e.full_name
  FROM employees e
  JOIN org_tree ot ON e.manager_id = ot.emp_id
)
SELECT emp_id, level, path FROM org_tree ORDER BY level, emp_id;`,
    expectedOutput: ` emp_id | level |             path
--------+-------+-------------------------------
      1 |     1 | Aarav Mehta
      2 |     2 | Aarav Mehta -> Priya Nair
      3 |     2 | Aarav Mehta -> Rohan Das`,
    codeWalkthrough: [
      "`UNION ALL` is faster than `UNION`; use `UNION` (or PG 14's `CYCLE` clause) if your graph might contain loops!",
      "Every recursive branch must eventually hit a stopping condition (`0 rows`) or a `WHERE level < 20` safeguard so infinite loops don't hang.",
    ],
    practicalUseCases: [
      "Nested category breadcrumbs (`Electronics > Laptops > Gaming`).",
      "Org charts & multi-level nested comment threads.",
      "Generating missing date calendars without `generate_series`.",
    ],
    commonMistakes: [
      "Forgetting `RECURSIVE` keyword after `WITH`.",
      "Running a recursive CTE on cyclic data (`A -> B -> A`) without cycle detection (`NOT e.emp_id = ANY(path)` or PG 14 `CYCLE`), causing an infinite loop!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Generate numbers from `1` to `10` using `WITH RECURSIVE`.",
        solution: `WITH RECURSIVE nums AS (\n  SELECT 1 AS n\n  UNION ALL\n  SELECT n + 1 FROM nums WHERE n < 10\n)\nSELECT n FROM nums;`,
      },
      {
        difficulty: "Intermediate",
        question: "Given `categories(id, name, parent_id)`, retrieve all descendants (subcategories at any depth) of root category `id = 1`.",
        solution: `WITH RECURSIVE subcats AS (\n  SELECT id, name, parent_id, 0 AS depth FROM categories WHERE id = 1\n  UNION ALL\n  SELECT c.id, c.name, c.parent_id, s.depth + 1\n  FROM categories c\n  JOIN subcats s ON c.parent_id = s.id\n)\nSELECT * FROM subcats;`,
      },
      {
        difficulty: "Advanced",
        question: "Traverse `employees(emp_id, manager_id)` safely with cycle protection using an integer array `visited` (`WHERE NOT e.emp_id = ANY(visited)`).",
        solution: `WITH RECURSIVE tree AS (\n  SELECT emp_id, full_name, ARRAY[emp_id] AS visited\n  FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.emp_id, e.full_name, t.visited || e.emp_id\n  FROM employees e\n  JOIN tree t ON e.manager_id = t.emp_id\n  WHERE NOT e.emp_id = ANY(t.visited)\n)\nSELECT * FROM tree;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "What are the two mandatory parts of a Recursive CTE?",
        answer: "1) The non-recursive **anchor (base)** query, and 2) the **recursive** query joined via `UNION` or `UNION ALL` that references the CTE itself.",
      },
      {
        difficulty: "Advanced",
        category: "Scenario",
        question: "Your `employees` table has bad data where Employee A manages B and B manages A. How do you prevent an infinite loop in PostgreSQL?",
        answer:
          "Track an array of visited IDs (`ARRAY[id]`) and filter `WHERE NOT e.id = ANY(visited)`, cap `depth < 50`, or use PostgreSQL 14+'s built-in `CYCLE id SET is_cycle USING path` clause.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between using `UNION` vs `UNION ALL` inside `WITH RECURSIVE`?",
        answer:
          "`UNION ALL` keeps all paths and doesn't deduplicate (fast, standard for trees). `UNION` deduplicates visited rows at each step, which prevents infinite loops in cyclic graphs.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a recursive CTE generating all dates from `'2026-12-01'` to `'2026-12-07'`.",
        answer:
          "WITH RECURSIVE days AS (SELECT DATE '2026-12-01' AS d UNION ALL SELECT (d + 1)::DATE FROM days WHERE d < DATE '2026-12-07') SELECT d FROM days;",
      },
    ],
  }),
];
