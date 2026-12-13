import { makeSqlTopic, sq } from "./helper.js";

export const sqlPart3FunctionsSubqueriesWindows = [
  makeSqlTopic(
    7,
    "string-date-type-functions",
    "String, Numeric, Date & Type Functions",
    "Intermediate",
    ["strings", "dates", "numeric", "casting", "functions"],
    [
      sq(
        67,
        "What are the most common PostgreSQL string functions?",
        "PostgreSQL provides rich string helpers for cleaning and formatting text: LOWER/UPPER change case, TRIM strips whitespace, LENGTH counts characters, SUBSTRING extracts slices, REPLACE swaps text, and || or CONCAT joins strings (CONCAT ignores NULLs safely).",
        `SELECT
  UPPER(TRIM('  kartik upadhyay  ')) AS clean_name,
  LOWER('User@Mail.COM') AS normalized_email,
  SUBSTRING('DEV-2026-99' FROM 1 FOR 3) AS prefix,
  REPLACE('2026/05/01', '/', '-') AS formatted_date,
  CONCAT('Order #', 101) AS label;`
      ),
      sq(
        68,
        "How do SPLIT_PART and STRING_AGG work in PostgreSQL?",
        "SPLIT_PART splits a string by a delimiter and returns the Nth token (1-indexed)—handy for extracting email domains. STRING_AGG combines multiple rows in a group into one comma-separated string.",
        `-- Extract domain from email
SELECT email, SPLIT_PART(email, '@', 2) AS domain
FROM users;

-- List all employee names per department in one row
SELECT
  department,
  STRING_AGG(full_name, ', ' ORDER BY full_name) AS members
FROM employees
GROUP BY department;`
      ),
      sq(
        69,
        "Which numeric functions are most useful in SQL queries?",
        "Use ROUND(val, digits) for rounding decimals, CEIL/FLOOR for rounding up or down to whole integers, ABS for distance/magnitude, and MOD (or %) for remainder checks.",
        `SELECT
  ROUND(1499.678, 2) AS rounded_price,
  CEIL(4.2) AS rounded_up,
  FLOOR(4.9) AS rounded_down,
  ABS(-250) AS absolute_diff,
  MOD(17, 5) AS remainder;`
      ),
      sq(
        70,
        "How do NOW(), CURRENT_DATE, and INTERVAL arithmetic work?",
        "NOW() returns the current transaction timestamp with timezone, CURRENT_DATE returns today's date, and INTERVAL lets you add or subtract durations like '7 days', '3 months', or '1 hour' naturally.",
        `SELECT
  CURRENT_DATE AS today,
  NOW() AS current_ts,
  NOW() - INTERVAL '30 days' AS thirty_days_ago;

-- Orders placed in the last 7 days
SELECT order_id, amount, ordered_at
FROM orders
WHERE ordered_at >= NOW() - INTERVAL '7 days';`
      ),
      sq(
        71,
        "What is the difference between DATE_TRUNC and EXTRACT in PostgreSQL?",
        "DATE_TRUNC rounds a timestamp down to a calendar boundary (like the start of the month or day), which preserves the year and is ideal for grouping time series. EXTRACT pulls out a single numeric piece (like month 5 or day-of-week 1), ignoring the year.",
        `SELECT
  DATE_TRUNC('month', ordered_at) AS month_start,
  COUNT(*) AS orders_in_month,
  SUM(amount) AS monthly_revenue
FROM orders
GROUP BY month_start
ORDER BY month_start;

-- Pull specific parts (0=Sunday .. 6=Saturday for dow)
SELECT EXTRACT(YEAR FROM ordered_at) AS yr,
       EXTRACT(MONTH FROM ordered_at) AS mth
FROM orders;`
      ),
      sq(
        72,
        "How do you format dates and calculate durations with TO_CHAR and AGE?",
        "TO_CHAR formats dates, timestamps, or numbers into custom display strings, while AGE(end_ts, start_ts) returns a human-readable years/months/days interval between two dates.",
        `SELECT
  full_name,
  TO_CHAR(joined_on, 'DD Mon YYYY') AS joined_label,
  AGE(CURRENT_DATE, joined_on) AS tenure
FROM employees;`
      ),
      sq(
        73,
        "How do CAST and PostgreSQL's :: shorthand convert data types?",
        "CAST(expr AS type) is standard SQL, while expr::type is PostgreSQL's concise shorthand. Converting integers to NUMERIC before dividing prevents truncated integer division (e.g., 5 / 2 = 2 instead of 2.5).",
        `SELECT
  '42'::INTEGER + 8 AS int_math,
  CAST('2026-05-15' AS DATE) AS parsed_date,
  5::NUMERIC / 2 AS decimal_division;`
      ),
      sq(
        74,
        "How do REGEXP_REPLACE and regex matching (~) clean dirty strings?",
        "PostgreSQL supports POSIX regex operators (~ case-sensitive, ~* case-insensitive) and REGEXP_REPLACE for pattern-based cleanup, such as stripping non-digit characters from phone numbers.",
        `-- Keep only digits in a phone string
SELECT REGEXP_REPLACE('+91 (987) 654-3210', '[^0-9]', '', 'g') AS digits_only;

-- Match valid alphanumeric usernames
SELECT username FROM users WHERE username ~ '^[a-zA-Z0-9_]{3,20}$';`
      ),
      sq(
        75,
        "Practice: Generate a monthly revenue report formatted neatly by month.",
        "Task: Group paid orders by month using DATE_TRUNC, format the month as 'YYYY-MM' with TO_CHAR, and calculate total orders and rounded average order value.",
        `-- Practice Solution:
SELECT
  TO_CHAR(DATE_TRUNC('month', ordered_at), 'YYYY-MM') AS month_key,
  COUNT(*) AS paid_orders,
  SUM(amount) AS total_revenue,
  ROUND(AVG(amount), 2) AS avg_order_value
FROM orders
WHERE status = 'paid'
GROUP BY DATE_TRUNC('month', ordered_at)
ORDER BY DATE_TRUNC('month', ordered_at);`
      ),
      sq(
        76,
        "Practice: Normalize customer emails and count signups per email domain.",
        "Task: Trim whitespace, convert emails to lowercase, extract the domain using SPLIT_PART, and return domains with at least 2 customers sorted by count descending.",
        `-- Practice Solution:
SELECT
  SPLIT_PART(LOWER(TRIM(email)), '@', 2) AS email_domain,
  COUNT(*) AS user_count
FROM customers
GROUP BY email_domain
HAVING COUNT(*) >= 2
ORDER BY user_count DESC;`
      ),
    ]
  ),
  makeSqlTopic(
    8,
    "subqueries-and-ctes",
    "Subqueries & CTEs (WITH)",
    "Intermediate",
    ["subqueries", "cte", "with", "exists", "recursive"],
    [
      sq(
        77,
        "What is a Subquery and where can you place one?",
        "A subquery is a query nested inside parentheses within an outer SELECT, INSERT, UPDATE, or DELETE statement. You can use a subquery inside WHERE (filtering), FROM (derived table), or SELECT (scalar column).",
        `-- Subquery in WHERE: employees earning above the company average
SELECT full_name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);`
      ),
      sq(
        78,
        "What is the difference between single-row and multi-row subqueries (IN, ANY, ALL)?",
        "Single-row subqueries return at most one value and work with =, >, or <. Multi-row subqueries return multiple rows and require operators like IN, ANY (matches at least one), or ALL (must satisfy every value).",
        `-- Multi-row subquery with IN
SELECT full_name
FROM employees
WHERE dept_id IN (
  SELECT dept_id FROM departments WHERE location = 'Bengaluru'
);

-- Earn more than EVERY employee in Support
SELECT full_name, salary
FROM employees
WHERE salary > ALL (
  SELECT salary FROM employees WHERE department = 'Support'
);`
      ),
      sq(
        79,
        "What is a Correlated Subquery and how does it run?",
        "A correlated subquery references a column from the outer query, so conceptually it runs once per outer row to check row-specific conditions.",
        `-- Employees earning above THEIR OWN department's average salary
SELECT e.full_name, e.department, e.salary
FROM employees e
WHERE e.salary > (
  SELECT AVG(e2.salary)
  FROM employees e2
  WHERE e2.department = e.department
);`
      ),
      sq(
        80,
        "How do EXISTS and NOT EXISTS work, and why are they preferred over IN / NOT IN?",
        "EXISTS checks whether the subquery finds at least one matching row and stops immediately on the first hit (short-circuiting). Unlike NOT IN, NOT EXISTS never breaks when the subquery table contains NULL values.",
        {
          headers: ["Aspect", "EXISTS / NOT EXISTS", "IN / NOT IN"],
          rows: [
            ["NULL Safety", "Safe even if subquery has NULLs", "NOT IN returns 0 rows if any NULL exists"],
            ["Short-Circuit?", "Yes, stops at first match", "Usually evaluates full list/hash"],
            ["Select Columns", "SELECT 1 (ignores values)", "Must return exact matching column"],
          ],
        },
        `-- Customers who placed at least one paid order
SELECT c.cust_id, c.full_name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o
  WHERE o.cust_id = c.cust_id AND o.status = 'paid'
);`
      ),
      sq(
        81,
        "What is a CTE (WITH clause) and why is it better than nested subqueries?",
        "A Common Table Expression (CTE) created with WITH defines a temporary named result set for a single query. Instead of nesting subqueries 3 levels deep inside FROM, CTEs let you read complex logic top-to-bottom like clean steps.",
        `WITH high_earners AS (
  SELECT emp_id, full_name, department, salary
  FROM employees
  WHERE salary >= 90000
)
SELECT department, COUNT(*) AS senior_count, ROUND(AVG(salary), 2) AS avg_sal
FROM high_earners
GROUP BY department;`
      ),
      sq(
        82,
        "How do you chain multiple CTEs in one query?",
        "Separate multiple CTEs with commas after a single WITH keyword. Each CTE can query any CTE defined above it, making multi-stage analytics pipelines modular and easy to debug.",
        `WITH paid_orders AS (
  SELECT cust_id, amount FROM orders WHERE status = 'paid'
),
customer_totals AS (
  SELECT cust_id, SUM(amount) AS total_spent
  FROM paid_orders
  GROUP BY cust_id
)
SELECT c.full_name, ct.total_spent
FROM customer_totals ct
JOIN customers c ON ct.cust_id = c.cust_id
WHERE ct.total_spent >= 10000;`
      ),
      sq(
        83,
        "What is a Recursive CTE (WITH RECURSIVE) and when do you use it?",
        "A Recursive CTE calls itself repeatedly to walk hierarchies (org charts, category trees, folder paths) or generate sequences. It always has an anchor member (starting rows), UNION ALL, and a recursive member with a stopping WHERE condition.",
        `-- Walk organization hierarchy starting from CEO (manager_id IS NULL)
WITH RECURSIVE org_tree AS (
  SELECT emp_id, full_name, manager_id, 1 AS level
  FROM employees
  WHERE manager_id IS NULL

  UNION ALL

  SELECT e.emp_id, e.full_name, e.manager_id, t.level + 1
  FROM employees e
  JOIN org_tree t ON e.manager_id = t.emp_id
)
SELECT * FROM org_tree ORDER BY level, full_name;`
      ),
      sq(
        84,
        "Can you use a CTE together with UPDATE or DELETE in PostgreSQL?",
        "Yes! PostgreSQL allows data-modifying CTEs so you can select target IDs cleanly (for example, the oldest rows or duplicates) and delete/archive them in one statement.",
        `WITH expired_sessions AS (
  SELECT session_id
  FROM user_sessions
  WHERE expires_at < NOW()
  LIMIT 500
)
DELETE FROM user_sessions
WHERE session_id IN (SELECT session_id FROM expired_sessions);`
      ),
      sq(
        85,
        "Practice: Find departments whose total payroll exceeds the average department payroll.",
        "Task: Using a CTE, first calculate each department's total payroll, then return only departments whose total payroll is greater than the average across all departments.",
        `-- Practice Solution:
WITH dept_payroll AS (
  SELECT department, SUM(salary) AS total_payroll
  FROM employees
  GROUP BY department
)
SELECT department, total_payroll
FROM dept_payroll
WHERE total_payroll > (SELECT AVG(total_payroll) FROM dept_payroll)
ORDER BY total_payroll DESC;`
      ),
      sq(
        86,
        "Practice: Generate a 7-day date series using a Recursive CTE.",
        "Task: Write a Recursive CTE that produces every date from '2026-05-01' through '2026-05-07' without using a calendar table.",
        `-- Practice Solution:
WITH RECURSIVE calendar_days AS (
  SELECT DATE '2026-05-01' AS day_date
  UNION ALL
  SELECT (day_date + INTERVAL '1 day')::DATE
  FROM calendar_days
  WHERE day_date < DATE '2026-05-07'
)
SELECT day_date FROM calendar_days;`
      ),
    ]
  ),
  makeSqlTopic(
    9,
    "window-functions",
    "Window Functions",
    "Intermediate",
    ["window functions", "over", "partition by", "rank", "lag"],
    [
      sq(
        87,
        "What is a Window Function and how does it differ from GROUP BY?",
        "Window functions compute rankings, totals, or comparisons across related rows while keeping every original row intact. GROUP BY collapses rows into one output row per group.",
        {
          headers: ["Feature", "GROUP BY", "Window Function (OVER)"],
          rows: [
            ["Row Count", "Collapses to 1 row per group", "Keeps all individual rows"],
            ["Detail Columns", "Only grouped/aggregated columns", "Can show detail + aggregate together"],
            ["Ranking / Prev Row", "Cannot rank rows or read previous row", "Supports ROW_NUMBER, RANK, LAG, LEAD"],
          ],
        }
      ),
      sq(
        88,
        "How do OVER() and PARTITION BY work?",
        "OVER() defines the window of rows a function sees. Leaving OVER() empty scans the whole result set; adding PARTITION BY splits rows into independent groups (like department), and ORDER BY sets the row order inside each partition.",
        `SELECT
  full_name,
  department,
  salary,
  ROUND(AVG(salary) OVER (PARTITION BY department), 2) AS dept_avg_salary,
  salary - ROUND(AVG(salary) OVER (PARTITION BY department), 2) AS diff_from_dept_avg
FROM employees;`
      ),
      sq(
        89,
        "What is the difference between ROW_NUMBER(), RANK(), and DENSE_RANK()?",
        "All three assign numbers within an ordered partition, differing only when ties (equal values) occur.",
        {
          headers: ["Salary", "ROW_NUMBER()", "RANK()", "DENSE_RANK()"],
          rows: [
            ["100000", "1", "1", "1"],
            ["90000", "2", "2", "2"],
            ["90000 (tie)", "3", "2", "2"],
            ["80000", "4", "4 (skips 3!)", "3 (no gap)"],
          ],
        },
        `SELECT
  full_name,
  department,
  salary,
  ROW_NUMBER() OVER (PARTITION BY department ORDER BY salary DESC) AS row_num,
  RANK()       OVER (PARTITION BY department ORDER BY salary DESC) AS rnk,
  DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS dense_rnk
FROM employees;`
      ),
      sq(
        90,
        "How do LAG() and LEAD() compare current rows with previous or next rows?",
        "LAG(col, offset, default) reads a column from a previous row in the same partition, and LEAD(col, offset, default) reads from a subsequent row—ideal for day-over-day growth or event gaps without self joins.",
        `SELECT
  order_date,
  revenue,
  LAG(revenue, 1, 0) OVER (ORDER BY order_date) AS prev_day_revenue,
  revenue - LAG(revenue, 1, revenue) OVER (ORDER BY order_date) AS daily_change
FROM daily_sales;`
      ),
      sq(
        91,
        "How do FIRST_VALUE() and LAST_VALUE() work (watch the default frame trap!)?",
        "FIRST_VALUE returns the first value in the window frame. Be careful with LAST_VALUE: by default in SQL, an ORDER BY inside OVER() sets the frame to stop at CURRENT ROW, so add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING to see the true last row.",
        `SELECT
  full_name,
  department,
  salary,
  FIRST_VALUE(full_name) OVER (
    PARTITION BY department ORDER BY salary DESC
  ) AS highest_paid_in_dept,
  LAST_VALUE(full_name) OVER (
    PARTITION BY department ORDER BY salary DESC
    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
  ) AS lowest_paid_in_dept
FROM employees;`
      ),
      sq(
        92,
        "What does NTILE(n) do?",
        "NTILE(n) divides an ordered partition into n roughly equal buckets (for example, NTILE(4) for quartiles or NTILE(100) for percentiles).",
        `-- Group employees into 4 salary quartiles (1 = top 25%)
SELECT
  full_name,
  salary,
  NTILE(4) OVER (ORDER BY salary DESC) AS salary_quartile
FROM employees;`
      ),
      sq(
        93,
        "How do you calculate a Running Total (Cumulative Sum)?",
        "Use SUM(col) OVER (ORDER BY sort_col) with an optional PARTITION BY. Make sure the ORDER BY column is unique (add a tie-breaker like id) or specify ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW so tied dates don't jump together.",
        `SELECT
  order_id,
  ordered_at::DATE AS order_day,
  amount,
  SUM(amount) OVER (
    ORDER BY ordered_at, order_id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total
FROM orders
WHERE status = 'paid';`
      ),
      sq(
        94,
        "How do you calculate a 3-Day or 7-Day Moving Average?",
        "Use a sliding window frame with ROWS BETWEEN N PRECEDING AND CURRENT ROW inside AVG(...) OVER (...).",
        `-- 7-day rolling average revenue (current day + previous 6 days)
SELECT
  sale_date,
  revenue,
  ROUND(
    AVG(revenue) OVER (
      ORDER BY sale_date
      ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ),
    2
  ) AS rolling_7d_avg
FROM daily_sales;`
      ),
      sq(
        95,
        "Why can't you filter a window function directly in WHERE?",
        "Because WHERE runs before window functions are calculated in SELECT! Wrap your window query in a CTE (or subquery), then filter on the ranked/windowed column in the outer WHERE.",
        `-- Filter Top 1 latest order per customer using a CTE
WITH ranked_orders AS (
  SELECT
    order_id,
    cust_id,
    ordered_at,
    ROW_NUMBER() OVER (PARTITION BY cust_id ORDER BY ordered_at DESC) AS rn
  FROM orders
)
SELECT order_id, cust_id, ordered_at
FROM ranked_orders
WHERE rn = 1;`
      ),
      sq(
        96,
        "What is PostgreSQL's QUALIFY workaround (and named WINDOW clause)?",
        "Unlike Snowflake/BigQuery, PostgreSQL does not support QUALIFY yet—use a CTE instead. However, PostgreSQL supports a named WINDOW w AS (...) clause at the bottom so you don't repeat the same OVER(...) definition multiple times.",
        `SELECT
  full_name,
  department,
  salary,
  ROUND(AVG(salary) OVER dept_win, 2) AS dept_avg,
  DENSE_RANK() OVER dept_win AS salary_rank
FROM employees
WINDOW dept_win AS (PARTITION BY department ORDER BY salary DESC);`
      ),
      sq(
        97,
        "Practice: Find the top 2 highest-paid employees in each department.",
        "Task: Write a query using a CTE and DENSE_RANK() so tied top salaries are included cleanly for every department.",
        `-- Practice Solution:
WITH dept_ranks AS (
  SELECT
    full_name,
    department,
    salary,
    DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT department, full_name, salary, rnk
FROM dept_ranks
WHERE rnk <= 2
ORDER BY department, rnk;`
      ),
      sq(
        98,
        "Practice: Calculate month-over-month revenue growth percentage.",
        "Task: Given monthly_sales(month_start, revenue), use LAG() to display previous month's revenue and percentage growth rounded to 2 decimal places.",
        `-- Practice Solution:
WITH monthly_with_prev AS (
  SELECT
    month_start,
    revenue,
    LAG(revenue) OVER (ORDER BY month_start) AS prev_revenue
  FROM monthly_sales
)
SELECT
  month_start,
  revenue,
  prev_revenue,
  ROUND(((revenue - prev_revenue) * 100.0) / NULLIF(prev_revenue, 0), 2) AS mom_growth_pct
FROM monthly_with_prev
ORDER BY month_start;`
      ),
    ]
  ),
];
