import { makeSqlTopic, sq } from "./helper.js";

export const sqlPart2SelectAggregatesJoins = [
  makeSqlTopic(
    4,
    "select-filtering-sorting",
    "SELECT, Filtering & Sorting",
    "Beginner",
    ["select", "where", "order by", "limit", "filtering"],
    [
      sq(
        33,
        "What is SQL execution order vs written query order?",
        "We write SELECT first, but SQL executes clauses in a logical pipeline starting from FROM and WHERE before SELECT and ORDER BY. Knowing this explains why column aliases from SELECT work in ORDER BY, not in WHERE.",
        {
          headers: ["Order", "Clause", "Purpose"],
          rows: [
            ["1", "FROM / JOIN", "Identifies tables and joins rows"],
            ["2", "WHERE", "Filters individual rows before grouping"],
            ["3", "GROUP BY", "Groups matching rows into buckets"],
            ["4", "HAVING", "Filters grouped buckets"],
            ["5", "SELECT", "Computes expressions, aliases, window functions"],
            ["6", "DISTINCT", "Removes duplicate output rows"],
            ["7", "ORDER BY", "Sorts the result set"],
            ["8", "LIMIT / OFFSET", "Slices the final page of rows"],
          ],
        }
      ),
      sq(
        34,
        "How do you select specific columns and use column aliases (AS)?",
        "Always list the exact columns you need instead of SELECT * in production code—it reduces network transfer and avoids breaking apps when columns change. Use AS to give computed expressions clear names.",
        `SELECT
  emp_id,
  full_name AS employee_name,
  salary AS monthly_salary,
  salary * 12 AS annual_ctc
FROM employees;`
      ),
      sq(
        35,
        "How does WHERE work with comparison and logical operators?",
        "WHERE filters rows using comparison (=, <>, !=, >, >=, <, <=) and logical operators (AND, OR, NOT). Use parentheses when mixing AND and OR because AND has higher precedence than OR.",
        `SELECT full_name, department, salary
FROM employees
WHERE (department = 'Engineering' OR department = 'Product')
  AND salary >= 80000
  AND NOT is_terminated;`
      ),
      sq(
        36,
        "How do BETWEEN and NOT BETWEEN work?",
        "BETWEEN checks whether a value lies inside an inclusive range (both lower and upper bounds are included). For timestamps, prefer >= start AND < next_day to avoid missing end-of-day times.",
        `SELECT full_name, salary, joined_on
FROM employees
WHERE salary BETWEEN 70000 AND 95000
  AND joined_on BETWEEN '2025-01-01' AND '2025-12-31';`
      ),
      sq(
        37,
        "How do IN and NOT IN work, and what is the NULL trap with NOT IN?",
        "IN matches any value inside a list cleanly instead of writing multiple OR conditions. Beware of NOT IN: if the list or subquery contains even one NULL value, NOT IN returns zero rows because SQL evaluates x <> NULL as UNKNOWN.",
        `-- Safe IN filter
SELECT full_name, department
FROM employees
WHERE department IN ('Engineering', 'Design', 'Data');

-- Trap: returns 0 rows if any department in subquery is NULL!
-- Prefer NOT EXISTS or filter out NULLs inside subquery:
SELECT full_name
FROM employees
WHERE emp_id NOT IN (
  SELECT manager_id FROM departments WHERE manager_id IS NOT NULL
);`
      ),
      sq(
        38,
        "What is the difference between LIKE, ILIKE, and wildcards (% and _)?",
        "LIKE matches string patterns case-sensitively, while PostgreSQL's ILIKE matches case-insensitively. The % wildcard matches zero or more characters, and _ matches exactly one character.",
        `-- Starts with 'A' (case-sensitive)
SELECT full_name FROM employees WHERE full_name LIKE 'A%';

-- Contains 'sharma' regardless of uppercase/lowercase (PostgreSQL)
SELECT full_name FROM employees WHERE full_name ILIKE '%sharma%';

-- Exactly 5-character code starting with 'DEV'
SELECT code FROM projects WHERE code LIKE 'DEV__';`
      ),
      sq(
        39,
        "Why must you use IS NULL and IS NOT NULL instead of = NULL?",
        "In SQL, NULL means 'unknown' or 'missing', not zero or an empty string. Because unknown cannot equal unknown, comparisons like col = NULL or col <> NULL always evaluate to UNKNOWN (falsy). Always use IS NULL or IS NOT NULL.",
        `-- Find employees with no manager assigned
SELECT emp_id, full_name
FROM employees
WHERE manager_id IS NULL;

-- Find employees who have a phone number
SELECT emp_id, full_name
FROM employees
WHERE phone IS NOT NULL;`
      ),
      sq(
        40,
        "What does DISTINCT do and how does PostgreSQL's DISTINCT ON work?",
        "SELECT DISTINCT removes duplicate rows across all selected columns. PostgreSQL also provides DISTINCT ON (col), which keeps only the first row per group according to ORDER BY—great for getting the latest order per customer.",
        `-- Unique department names
SELECT DISTINCT department FROM employees;

-- Latest order for each customer (PostgreSQL feature)
SELECT DISTINCT ON (cust_id) cust_id, order_id, amount, ordered_at
FROM orders
ORDER BY cust_id, ordered_at DESC;`
      ),
      sq(
        41,
        "How does ORDER BY sort rows, including NULLS FIRST and NULLS LAST?",
        "ORDER BY sorts results ascending (ASC, default) or descending (DESC) across one or more columns. In PostgreSQL, NULLs sort highest (last in ASC, first in DESC), so use NULLS LAST or NULLS FIRST to control placement explicitly.",
        `SELECT full_name, department, salary
FROM employees
ORDER BY department ASC, salary DESC NULLS LAST;`
      ),
      sq(
        42,
        "How do LIMIT and OFFSET work for pagination?",
        "LIMIT caps how many rows are returned, and OFFSET skips a number of rows first. For very large tables (deep pages), keyset pagination using WHERE id > last_seen_id is much faster than large OFFSET values.",
        `-- Page 2 with 10 rows per page (skip first 10, take next 10)
SELECT order_id, amount, ordered_at
FROM orders
ORDER BY ordered_at DESC, order_id DESC
LIMIT 10 OFFSET 10;`
      ),
      sq(
        43,
        "Practice: Filter and sort an orders table for a reporting dashboard.",
        "Task: Fetch the top 5 paid orders over 2000 from January 2026 onward, sorted by highest amount first, showing order_id, cust_id, amount, and ordered_at.",
        `-- Practice Solution:
SELECT order_id, cust_id, amount, ordered_at
FROM orders
WHERE status = 'paid'
  AND amount > 2000
  AND ordered_at >= '2026-01-01'
ORDER BY amount DESC, ordered_at DESC
LIMIT 5;`
      ),
      sq(
        44,
        "Practice: Search users safely with ILIKE, NULL handling, and pagination.",
        "Task: Find active users whose email ends with '@gmail.com' (case-insensitive) and who have verified_at NOT NULL, sorted alphabetically by name, returning page 1 (first 20 rows).",
        `-- Practice Solution:
SELECT user_id, full_name, email
FROM users
WHERE is_active = true
  AND email ILIKE '%@gmail.com'
  AND verified_at IS NOT NULL
ORDER BY full_name ASC
LIMIT 20 OFFSET 0;`
      ),
    ]
  ),
  makeSqlTopic(
    5,
    "aggregates-group-by-having",
    "Aggregate Functions, GROUP BY & HAVING",
    "Beginner",
    ["aggregates", "group by", "having", "case", "coalesce"],
    [
      sq(
        45,
        "What is the difference between COUNT(*), COUNT(column), and COUNT(DISTINCT column)?",
        "Aggregate functions ignore NULL values—except COUNT(*), which counts every row in the group even if columns are NULL.",
        {
          headers: ["Expression", "Counts NULLs?", "Counts Duplicates?", "Meaning"],
          rows: [
            ["COUNT(*)", "Yes", "Yes", "Total number of rows"],
            ["COUNT(bonus)", "No", "Yes", "Rows where bonus is NOT NULL"],
            ["COUNT(DISTINCT dept)", "No", "No", "Number of unique non-null departments"],
          ],
        },
        `SELECT
  COUNT(*) AS total_employees,
  COUNT(bonus) AS employees_with_bonus,
  COUNT(DISTINCT department) AS active_departments
FROM employees;`
      ),
      sq(
        46,
        "How do SUM, AVG, MIN, and MAX work?",
        "SUM adds numeric values, AVG computes the arithmetic mean (ignoring NULLs), and MIN/MAX return the smallest and largest values for numbers, dates, or strings.",
        `SELECT
  SUM(salary) AS total_payroll,
  ROUND(AVG(salary), 2) AS avg_salary,
  MIN(salary) AS lowest_salary,
  MAX(salary) AS highest_salary,
  MIN(joined_on) AS earliest_hire
FROM employees;`
      ),
      sq(
        47,
        "How does GROUP BY work and what is the golden rule of GROUP BY?",
        "GROUP BY collapses rows sharing the same key values into one summary row per group. The golden rule: every non-aggregated column in your SELECT list must appear in the GROUP BY clause.",
        `SELECT
  department,
  COUNT(*) AS headcount,
  ROUND(AVG(salary), 2) AS avg_salary
FROM employees
GROUP BY department
ORDER BY headcount DESC;`
      ),
      sq(
        48,
        "What is HAVING and how is it different from WHERE?",
        "WHERE filters individual rows before grouping, whereas HAVING filters entire groups after GROUP BY and aggregation have run.",
        {
          headers: ["Feature", "WHERE", "HAVING"],
          rows: [
            ["Runs When?", "Before GROUP BY", "After GROUP BY"],
            ["Filters What?", "Individual rows", "Grouped summary rows"],
            ["Allows SUM()/COUNT()?", "No (causes error)", "Yes"],
            ["Can Use Without GROUP BY?", "Yes", "Rarely (treats whole table as 1 group)"],
          ],
        },
        `-- Departments with average salary > 85000 among active employees
SELECT department, COUNT(*) AS team_size, ROUND(AVG(salary), 2) AS avg_sal
FROM employees
WHERE is_active = true
GROUP BY department
HAVING COUNT(*) >= 3 AND AVG(salary) > 85000;`
      ),
      sq(
        49,
        "How do you use the CASE WHEN statement (including conditional aggregation)?",
        "CASE works like if/else inside SQL queries. Combining CASE inside SUM or COUNT lets you calculate multiple conditional metrics in a single table scan instead of running separate queries.",
        `SELECT
  department,
  COUNT(*) AS total,
  SUM(CASE WHEN salary >= 90000 THEN 1 ELSE 0 END) AS senior_count,
  SUM(CASE WHEN salary < 90000 THEN 1 ELSE 0 END) AS junior_mid_count
FROM employees
GROUP BY department;`
      ),
      sq(
        50,
        "What is COALESCE and how do you handle NULLs in calculations?",
        "COALESCE(a, b, c) returns the first non-NULL value from its arguments. It prevents expressions like salary + bonus from becoming NULL when bonus is NULL.",
        `SELECT
  full_name,
  salary,
  COALESCE(bonus, 0) AS bonus,
  salary + COALESCE(bonus, 0) AS total_compensation
FROM employees;`
      ),
      sq(
        51,
        "What is NULLIF and why is it useful to prevent division-by-zero errors?",
        "NULLIF(a, b) returns NULL if a equals b, otherwise it returns a. Wrapping denominators in NULLIF(total, 0) prevents runtime division-by-zero crashes by returning NULL cleanly.",
        `-- Safe conversion rate calculation (never crashes when visits = 0)
SELECT
  campaign_name,
  ROUND((signups * 100.0) / NULLIF(visits, 0), 2) AS conversion_pct
FROM marketing_stats;`
      ),
      sq(
        52,
        "How does PostgreSQL FILTER (WHERE ...) simplify conditional aggregates?",
        "PostgreSQL supports the standard SQL FILTER (WHERE condition) clause on aggregate functions, which reads even cleaner than SUM(CASE WHEN ... END).",
        `SELECT
  COUNT(*) AS all_orders,
  COUNT(*) FILTER (WHERE status = 'paid') AS paid_orders,
  COALESCE(SUM(amount) FILTER (WHERE status = 'paid'), 0) AS paid_revenue
FROM orders;`
      ),
      sq(
        53,
        "Practice: Group order revenue by customer and find high-value buyers.",
        "Task: For paid orders only, show each cust_id, total orders, and total spent, keeping only customers who placed at least 2 paid orders and spent over 5000, sorted highest spend first.",
        `-- Practice Solution:
SELECT
  cust_id,
  COUNT(*) AS order_count,
  SUM(amount) AS total_spent
FROM orders
WHERE status = 'paid'
GROUP BY cust_id
HAVING COUNT(*) >= 2 AND SUM(amount) > 5000
ORDER BY total_spent DESC;`
      ),
      sq(
        54,
        "Practice: Classify employees into salary bands and count each band.",
        "Task: Categorize employees into 'High' (>= 100000), 'Mid' (60000–99999), and 'Entry' (< 60000) using CASE, and return the employee count and average salary per band.",
        `-- Practice Solution:
SELECT
  CASE
    WHEN salary >= 100000 THEN 'High'
    WHEN salary >= 60000 THEN 'Mid'
    ELSE 'Entry'
  END AS salary_band,
  COUNT(*) AS employee_count,
  ROUND(AVG(salary), 2) AS avg_salary
FROM employees
GROUP BY salary_band
ORDER BY avg_salary DESC;`
      ),
    ]
  ),
  makeSqlTopic(
    6,
    "joins-and-set-operators",
    "SQL Joins & Set Operators",
    "Intermediate",
    ["joins", "inner join", "left join", "self join", "union"],
    [
      sq(
        55,
        "What are the types of table relationships (1:1, 1:N, M:N)?",
        "One-to-One (1:1) maps one row to at most one row (e.g., user -> user_profile with a UNIQUE foreign key). One-to-Many (1:N) maps one parent row to many child rows (e.g., department -> employees). Many-to-Many (M:N) connects both sides through a junction table (e.g., students <-> enrollments <-> courses).",
        `-- 1:N: one customer has many orders (cust_id FK in orders)
-- M:N: orders <-> order_items <-> products
SELECT o.order_id, p.name, oi.qty
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
JOIN products p ON oi.product_id = p.product_id;`
      ),
      sq(
        56,
        "How does INNER JOIN work?",
        "INNER JOIN (or simply JOIN) returns only the rows where matching values exist in both tables according to the ON condition. Unmatched rows from either table are excluded.",
        `SELECT e.emp_id, e.full_name, d.dept_name
FROM employees e
INNER JOIN departments d
  ON e.dept_id = d.dept_id;`
      ),
      sq(
        57,
        "How does LEFT JOIN work, and how do you find unmatched rows (anti-join)?",
        "LEFT JOIN keeps every row from the left table and attaches matching rows from the right table; where no match exists, right-table columns become NULL. Adding WHERE right.key IS NULL finds left rows that have zero matches.",
        `-- All customers, even those who never placed an order
SELECT c.cust_id, c.full_name, o.order_id
FROM customers c
LEFT JOIN orders o ON c.cust_id = o.cust_id;

-- Only customers who have ZERO orders (anti-join)
SELECT c.cust_id, c.full_name
FROM customers c
LEFT JOIN orders o ON c.cust_id = o.cust_id
WHERE o.order_id IS NULL;`
      ),
      sq(
        58,
        "How do RIGHT JOIN and FULL OUTER JOIN work?",
        "RIGHT JOIN is the mirror of LEFT JOIN—it keeps all rows from the right table and NULL-fills missing left rows (most teams rewrite RIGHT JOIN as LEFT JOIN for readability). FULL OUTER JOIN keeps all rows from both tables, filling NULLs wherever either side has no match.",
        `-- FULL OUTER JOIN: show all employees and all departments, matched or unmatched
SELECT e.full_name, d.dept_name
FROM employees e
FULL OUTER JOIN departments d
  ON e.dept_id = d.dept_id;`
      ),
      sq(
        59,
        "What is a CROSS JOIN and when is it actually useful?",
        "CROSS JOIN returns the Cartesian product: every row of table A paired with every row of table B (if A has 5 rows and B has 4 rows, output has 20 rows). It is useful for generating combinations like sizes × colors or months × stores.",
        `-- Generate all size and color SKU combinations
SELECT s.size_label, c.color_name
FROM sizes s
CROSS JOIN colors c;`
      ),
      sq(
        60,
        "What is a SELF JOIN and how do you query an employee-manager hierarchy?",
        "A SELF JOIN joins a table to itself using two different table aliases. It is the standard pattern for hierarchical or parent-child data inside the same table, such as employees and their managers.",
        `SELECT
  e.full_name AS employee,
  COALESCE(m.full_name, 'Top Management') AS manager
FROM employees e
LEFT JOIN employees m
  ON e.manager_id = m.emp_id;`
      ),
      sq(
        61,
        "Why does putting a right-table filter in WHERE break a LEFT JOIN?",
        "In a LEFT JOIN, unmatched right-table rows have NULL columns. If you filter on the right table in WHERE (e.g., WHERE o.status = 'paid'), NULL <> 'paid' drops all unmatched left rows and silently turns your LEFT JOIN into an INNER JOIN. Put right-table conditions in the ON clause instead.",
        `-- Keep ALL customers, showing count of ONLY their paid orders
SELECT c.full_name, COUNT(o.order_id) AS paid_orders
FROM customers c
LEFT JOIN orders o
  ON c.cust_id = o.cust_id
  AND o.status = 'paid'
GROUP BY c.cust_id, c.full_name;`
      ),
      sq(
        62,
        "How do you join three or more tables cleanly?",
        "Chain JOIN clauses step by step using short, meaningful table aliases and join each table on its indexed foreign/primary key.",
        `SELECT
  o.order_id,
  c.full_name AS customer,
  p.name AS product,
  oi.quantity,
  oi.quantity * p.price AS line_total
FROM orders o
JOIN customers c ON o.cust_id = c.cust_id
JOIN order_items oi ON o.order_id = oi.order_id
JOIN products p ON oi.product_id = p.product_id
WHERE o.status = 'paid';`
      ),
      sq(
        63,
        "What is the difference between UNION and UNION ALL?",
        "Both stack rows vertically from two SELECT queries that have the same number and compatible types of columns. UNION removes duplicate rows (requiring a sort/hash step), whereas UNION ALL keeps every row and is noticeably faster.",
        {
          headers: ["Feature", "UNION", "UNION ALL"],
          rows: [
            ["Duplicate Rows", "Removed", "Kept"],
            ["Performance", "Slower (deduplicates)", "Faster (no deduplication)"],
            ["When to Use", "Need unique combined rows", "Rows are already distinct or duplicates wanted"],
          ],
        },
        `SELECT email FROM newsletter_users
UNION ALL
SELECT email FROM registered_customers;`
      ),
      sq(
        64,
        "How do INTERSECT and EXCEPT work?",
        "INTERSECT returns rows that appear in both query results, while EXCEPT returns rows from the first query that do not appear in the second query.",
        `-- Customers who ordered in BOTH 2025 and 2026
SELECT cust_id FROM orders_2025
INTERSECT
SELECT cust_id FROM orders_2026;

-- Customers who ordered in 2025 but NOT in 2026
SELECT cust_id FROM orders_2025
EXCEPT
SELECT cust_id FROM orders_2026;`
      ),
      sq(
        65,
        "Practice: List every department with its employee count and total payroll (including empty departments).",
        "Task: Write a query returning dept_name, employee_count, and total_salary for every department—even departments with 0 employees should appear with 0 instead of NULL.",
        `-- Practice Solution:
SELECT
  d.dept_name,
  COUNT(e.emp_id) AS employee_count,
  COALESCE(SUM(e.salary), 0) AS total_salary
FROM departments d
LEFT JOIN employees e ON d.dept_id = e.dept_id
GROUP BY d.dept_id, d.dept_name
ORDER BY total_salary DESC;`
      ),
      sq(
        66,
        "Practice: Find employees who earn more than their own manager.",
        "Task: Using a self join on employees(emp_id, full_name, salary, manager_id), return each employee whose salary exceeds their manager's salary.",
        `-- Practice Solution:
SELECT
  e.full_name AS employee,
  e.salary AS employee_salary,
  m.full_name AS manager,
  m.salary AS manager_salary
FROM employees e
JOIN employees m ON e.manager_id = m.emp_id
WHERE e.salary > m.salary;`
      ),
    ]
  ),
];
