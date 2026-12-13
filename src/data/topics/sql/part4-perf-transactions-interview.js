import { makeSqlTopic, sq } from "./helper.js";

export const sqlPart4PerfTransactionsInterview = [
  makeSqlTopic(
    10,
    "views-indexes-performance",
    "Views, Indexes & Performance",
    "Advanced",
    ["views", "indexes", "explain", "performance", "vacuum"],
    [
      sq(
        99,
        "What is the difference between a View and a Materialized View?",
        "A normal View stores only the SQL query and re-runs it every time you select from it. A Materialized View saves the computed result on disk for fast reads, requiring REFRESH MATERIALIZED VIEW to update stale data.",
        {
          headers: ["Feature", "Regular VIEW", "MATERIALIZED VIEW"],
          rows: [
            ["Stores Data on Disk?", "No (virtual query)", "Yes (cached snapshot)"],
            ["Data Freshness", "Always real-time", "Snapshot until REFRESH"],
            ["Read Speed", "Re-runs underlying joins/aggregates", "Very fast (supports indexes!)"],
            ["Best Use Case", "Clean abstraction & column security", "Heavy analytics dashboards"],
          ],
        },
        `CREATE OR REPLACE VIEW active_customers AS
SELECT cust_id, full_name, email FROM customers WHERE is_active = true;

CREATE MATERIALIZED VIEW mv_monthly_revenue AS
SELECT DATE_TRUNC('month', ordered_at) AS month, SUM(amount) AS revenue
FROM orders WHERE status = 'paid' GROUP BY 1;

REFRESH MATERIALIZED VIEW mv_monthly_revenue;`
      ),
      sq(
        100,
        "What is an Index and how does a B-Tree index speed up queries?",
        "An index is a sorted lookup structure (PostgreSQL defaults to B-Tree) separate from the main table heap. Instead of scanning millions of rows sequentially, PostgreSQL traverses the B-Tree in logarithmic time to jump straight to matching row pointers—at the cost of slightly slower writes and extra disk space.",
        `-- Create a B-Tree index on frequently filtered/joined columns
CREATE INDEX idx_orders_cust_id ON orders (cust_id);

-- Drop an unused index without locking table writes (PostgreSQL)
DROP INDEX CONCURRENTLY IF EXISTS idx_orders_cust_id;`
      ),
      sq(
        101,
        "What are Unique, Composite, and Partial Indexes?",
        "Unique indexes enforce uniqueness (created automatically for PRIMARY KEY and UNIQUE constraints). Composite indexes index multiple columns together (leftmost prefix order matters!). Partial indexes include a WHERE clause so they stay small and fast by indexing only hot rows.",
        `-- Composite index (helps queries filtering by status, or status + ordered_at)
CREATE INDEX idx_orders_status_date ON orders (status, ordered_at DESC);

-- Partial index: index only pending orders (tiny, fast queue lookups)
CREATE INDEX idx_orders_pending ON orders (ordered_at)
WHERE status = 'pending';`
      ),
      sq(
        102,
        "What other PostgreSQL index types exist (GIN, GiST, Hash)?",
        "Beyond B-Tree (best for =, <, >, BETWEEN, ORDER BY), PostgreSQL provides GIN indexes for JSONB keys, arrays, and full-text search; GiST indexes for geo coordinates and overlapping ranges; and Hash indexes for simple equality checks.",
        `-- GIN index for fast JSONB containment queries (@>)
CREATE INDEX idx_users_meta_gin ON users USING GIN (metadata);

SELECT user_id FROM users WHERE metadata @> '{"plan": "pro"}';`
      ),
      sq(
        103,
        "What is the difference between EXPLAIN and EXPLAIN ANALYZE?",
        "EXPLAIN displays PostgreSQL's estimated query plan without executing the query. EXPLAIN ANALYZE actually runs the query (wrap DML like DELETE/UPDATE inside BEGIN ... ROLLBACK!) and prints real execution times, actual row counts, and buffer usage.",
        `EXPLAIN (ANALYZE, BUFFERS)
SELECT order_id, amount
FROM orders
WHERE cust_id = 42 AND status = 'paid';`
      ),
      sq(
        104,
        "When does PostgreSQL choose a Sequential Scan over an Index Scan?",
        "PostgreSQL's planner chooses Seq Scan when the table is tiny, when no suitable index exists, when a query retrieves a large fraction of the table (say >15–20%), or when wrapping an indexed column in a function prevents index usage.",
        `-- Bad (non-sargable): function on column disables B-tree index on ordered_at
SELECT * FROM orders WHERE EXTRACT(YEAR FROM ordered_at) = 2026;

-- Good (sargable): range condition uses index on ordered_at
SELECT * FROM orders
WHERE ordered_at >= '2026-01-01' AND ordered_at < '2027-01-01';`
      ),
      sq(
        105,
        "What are the top query optimization best practices in PostgreSQL?",
        "Index foreign keys and high-selectivity WHERE/JOIN columns, select only needed columns instead of SELECT *, keep filter columns unwrapped (sargable), check N+1 queries from backend loops, and prefer EXISTS over IN on large correlated checks.",
        `-- Avoid LIKE '%term' for prefix/exact lookups when B-Tree suffices
-- Good: prefix search can use a standard index with text_pattern_ops
CREATE INDEX idx_users_email_prefix ON users (email text_pattern_ops);
SELECT user_id, email FROM users WHERE email LIKE 'kartik%';`
      ),
      sq(
        106,
        "What do VACUUM and ANALYZE do in PostgreSQL?",
        "Because PostgreSQL keeps old row versions during updates/deletes (MVCC), VACUUM reclaims dead tuple space for reuse, and ANALYZE updates table statistics so the query planner estimates row counts accurately. Autovacuum runs both automatically in the background.",
        `-- Reclaim dead space and refresh planner statistics for orders
VACUUM ANALYZE orders;`
      ),
      sq(
        107,
        "Practice: Design indexes for a high-traffic orders search endpoint.",
        "Task: An API frequently queries `WHERE user_id = $1 AND status = 'paid' ORDER BY created_at DESC LIMIT 20`. Write an optimal partial composite index and verify it with EXPLAIN.",
        `-- Practice Solution:
CREATE INDEX idx_orders_user_paid_recent
ON orders (user_id, created_at DESC)
WHERE status = 'paid';

EXPLAIN ANALYZE
SELECT order_id, amount, created_at
FROM orders
WHERE user_id = 105 AND status = 'paid'
ORDER BY created_at DESC
LIMIT 20;`
      ),
      sq(
        108,
        "Practice: Create a Materialized View for daily sales analytics and index it.",
        "Task: Create mv_daily_sales aggregating paid orders per day, add a unique index on sale_day so concurrent refreshes work without blocking reads, and run REFRESH MATERIALIZED VIEW CONCURRENTLY.",
        `-- Practice Solution:
CREATE MATERIALIZED VIEW mv_daily_sales AS
SELECT ordered_at::DATE AS sale_day, COUNT(*) AS orders_count, SUM(amount) AS total_sales
FROM orders
WHERE status = 'paid'
GROUP BY ordered_at::DATE;

CREATE UNIQUE INDEX idx_mv_daily_sales_day ON mv_daily_sales (sale_day);

REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_sales;`
      ),
    ]
  ),
  makeSqlTopic(
    11,
    "transactions-acid-normalization",
    "Transactions, ACID & Normalization",
    "Advanced",
    ["transactions", "acid", "isolation", "mvcc", "normalization"],
    [
      sq(
        109,
        "How do BEGIN, COMMIT, ROLLBACK, and SAVEPOINT work?",
        "A transaction groups multiple SQL statements into one atomic unit—either all succeed together (COMMIT) or none take effect (ROLLBACK). SAVEPOINT creates a named checkpoint inside a transaction so you can undo part of the work without rolling back everything.",
        `BEGIN;
  UPDATE accounts SET balance = balance - 1000 WHERE account_id = 1;
  SAVEPOINT after_debit;

  UPDATE accounts SET balance = balance + 1000 WHERE account_id = 2;
  -- If an error check triggers: ROLLBACK TO SAVEPOINT after_debit;
COMMIT;`
      ),
      sq(
        110,
        "What are the ACID properties in database transactions?",
        "ACID guarantees reliable transaction processing even during concurrent traffic or unexpected server crashes.",
        {
          headers: ["Property", "Meaning", "Practical Example"],
          rows: [
            ["Atomicity", "All-or-nothing execution", "Debit and credit both succeed, or both roll back"],
            ["Consistency", "Valid state to valid state", "Constraints, triggers, and FK rules stay intact"],
            ["Isolation", "Concurrent transactions don't corrupt each other", "Two users buying the last seat don't both succeed"],
            ["Durability", "Committed changes survive crashes", "PostgreSQL WAL flushes changes safely to disk"],
          ],
        }
      ),
      sq(
        111,
        "What are Transaction Isolation Levels and read anomalies?",
        "Isolation levels balance concurrency speed against anomalies (Dirty Read, Non-Repeatable Read, Phantom Read). PostgreSQL defaults to READ COMMITTED, never permits Dirty Reads even at its lowest level, and uses Snapshot Isolation for REPEATABLE READ.",
        {
          headers: ["Isolation Level", "Dirty Read", "Non-Repeatable Read", "Phantom Read (in PostgreSQL)"],
          rows: [
            ["READ COMMITTED (Default)", "Prevented", "Possible", "Possible"],
            ["REPEATABLE READ", "Prevented", "Prevented", "Prevented (in PostgreSQL!)"],
            ["SERIALIZABLE", "Prevented", "Prevented", "Prevented (strictest)"],
          ],
        },
        `BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ;
SELECT balance FROM accounts WHERE account_id = 1;
COMMIT;`
      ),
      sq(
        112,
        "What is MVCC (Multi-Version Concurrency Control) in PostgreSQL?",
        "MVCC allows readers and writers to run concurrently without blocking each other: readers see a consistent snapshot of committed row versions while writers create new row versions rather than overwriting data in place.",
        `-- Check active transactions and locks in PostgreSQL
SELECT pid, state, wait_event_type, query
FROM pg_stat_activity
WHERE datname = current_database();`
      ),
      sq(
        113,
        "What are Row Locks (SELECT ... FOR UPDATE) and Deadlocks?",
        "SELECT ... FOR UPDATE locks selected rows until COMMIT/ROLLBACK so another concurrent transaction cannot update the same inventory or balance mid-flight. A deadlock occurs when Transaction A waits for Transaction B's lock while B waits for A's—prevent deadlocks by always locking rows in consistent ID order.",
        `BEGIN;
  -- Lock stock row first, then deduct quantity safely
  SELECT stock FROM inventory WHERE product_id = 10 FOR UPDATE;
  UPDATE inventory SET stock = stock - 1 WHERE product_id = 10 AND stock >= 1;
COMMIT;`
      ),
      sq(
        114,
        "What is Database Normalization (1NF, 2NF, 3NF, BCNF)?",
        "Normalization organizes tables to eliminate duplicate data and insert/update/delete anomalies: 1NF requires atomic columns (no comma-separated lists); 2NF removes partial dependencies on part of a composite key; 3NF removes transitive dependencies (non-key depending on another non-key); BCNF ensures every determinant is a candidate key.",
        `-- Bad (violates 1NF & 3NF): orders(order_id, cust_name, cust_city, product_list)
-- Normalized 3NF:
-- customers(cust_id PK, cust_name, cust_city)
-- orders(order_id PK, cust_id FK, ordered_at)
-- order_items(order_id PK/FK, product_id PK/FK, qty)`
      ),
      sq(
        115,
        "When should you intentionally Denormalize a database?",
        "Denormalization duplicates selected columns (like storing order_total on orders or cached product_price on order_items) to avoid expensive multi-table joins on heavy read paths or preserve historical prices even if a catalog changes.",
        `-- Good historical denormalization: store unit_price at time of purchase
CREATE TABLE order_items (
  order_id INT REFERENCES orders(order_id),
  product_id INT REFERENCES products(product_id),
  unit_price NUMERIC(10, 2) NOT NULL,
  quantity INT NOT NULL,
  PRIMARY KEY (order_id, product_id)
);`
      ),
      sq(
        116,
        "How does PostgreSQL JSONB work for semi-structured data?",
        "JSONB stores JSON in a decomposed binary format that supports indexing, -> (returns JSON), ->> (returns TEXT), and @> containment checks—giving schema flexibility without giving up relational integrity.",
        `SELECT
  user_id,
  profile->>'theme' AS theme
FROM user_settings
WHERE profile @> '{"notifications": {"email": true}}';`
      ),
      sq(
        117,
        "Practice: Write an atomic wallet transfer transaction with safety guards.",
        "Task: Transfer 500 from account 101 to account 202 inside a transaction, locking both accounts in ascending ID order and ensuring account 101 has sufficient balance before updating.",
        `-- Practice Solution:
BEGIN;
  -- Lock in consistent ID order (101 then 202) to avoid deadlocks
  SELECT account_id FROM accounts
  WHERE account_id IN (101, 202)
  ORDER BY account_id
  FOR UPDATE;

  UPDATE accounts
  SET balance = balance - 500
  WHERE account_id = 101 AND balance >= 500;

  UPDATE accounts
  SET balance = balance + 500
  WHERE account_id = 202;
COMMIT;`
      ),
      sq(
        118,
        "Practice: Convert an unnormalized table into clean 3NF relational tables.",
        "Task: Split `student_courses(student_id, student_name, dept_name, dept_head, course_id, course_title)` into normalized 3NF tables.",
        `-- Practice Solution:
CREATE TABLE departments (
  dept_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  dept_name VARCHAR(80) NOT NULL UNIQUE,
  dept_head VARCHAR(100) NOT NULL
);

CREATE TABLE students (
  student_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  student_name VARCHAR(100) NOT NULL,
  dept_id INT NOT NULL REFERENCES departments(dept_id)
);

CREATE TABLE courses (
  course_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_title VARCHAR(120) NOT NULL
);

CREATE TABLE enrollments (
  student_id INT REFERENCES students(student_id),
  course_id INT REFERENCES courses(course_id),
  PRIMARY KEY (student_id, course_id)
);`
      ),
    ]
  ),
  makeSqlTopic(
    12,
    "sql-query-practice-interview-problems",
    "SQL Query Practice & Interview Problems",
    "Advanced",
    ["interview", "practice", "queries", "top-n", "deduplication"],
    [
      sq(
        119,
        "Practice Setup: Create a sample schema to run all interview queries locally.",
        "Run this setup once in PostgreSQL (psql or pgAdmin) to practice every query below with realistic data.",
        `CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(50) NOT NULL
);

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  full_name VARCHAR(80) NOT NULL,
  dept_id INT REFERENCES departments(dept_id),
  manager_id INT,
  salary NUMERIC(10, 2) NOT NULL,
  joined_on DATE NOT NULL
);`
      ),
      sq(
        120,
        "How do you find the Second Highest Salary cleanly (handling ties and empty results)?",
        "Using MAX(salary) WHERE salary < (SELECT MAX(salary)) works cleanly and returns NULL instead of crashing if all salaries are identical or fewer than two rows exist.",
        `-- Approach 1: Classic MAX subquery
SELECT MAX(salary) AS second_highest_salary
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);

-- Approach 2: DENSE_RANK (easily adapts to Nth highest)
WITH ranked AS (
  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT MAX(salary) AS second_highest_salary
FROM ranked
WHERE rnk = 2;`
      ),
      sq(
        121,
        "How do you find the Nth Highest Salary (e.g., 3rd highest distinct salary)?",
        "Use DISTINCT with ORDER BY DESC LIMIT 1 OFFSET N-1, or DENSE_RANK() = N in a CTE when you also need the employee names.",
        `-- 3rd highest distinct salary
SELECT DISTINCT salary
FROM employees
ORDER BY salary DESC
LIMIT 1 OFFSET 2;`
      ),
      sq(
        122,
        "How do you find the Top 3 Highest-Paid Employees per Department?",
        "Partition by dept_id and order by salary DESC using DENSE_RANK() (to include ties) or ROW_NUMBER() (for strictly 3 rows per department), then filter rank <= 3 in the outer query.",
        `WITH dept_ranked AS (
  SELECT
    d.dept_name,
    e.full_name,
    e.salary,
    DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk
  FROM employees e
  JOIN departments d ON e.dept_id = d.dept_id
)
SELECT dept_name, full_name, salary, rnk
FROM dept_ranked
WHERE rnk <= 3
ORDER BY dept_name, rnk;`
      ),
      sq(
        123,
        "How do you find duplicate records in a table (e.g., duplicate emails)?",
        "Group by the duplicate column(s) and use HAVING COUNT(*) > 1 to pinpoint every repeated value.",
        `SELECT LOWER(email) AS email, COUNT(*) AS occurrences
FROM users
GROUP BY LOWER(email)
HAVING COUNT(*) > 1;`
      ),
      sq(
        124,
        "How do you delete duplicate rows while keeping the oldest record (lowest ID)?",
        "Use a CTE with ROW_NUMBER() OVER (PARTITION BY duplicate_col ORDER BY id ASC) and delete every row where row_num > 1—this works cleanly even if duplicates appear 3+ times.",
        `WITH numbered_users AS (
  SELECT
    user_id,
    ROW_NUMBER() OVER (PARTITION BY LOWER(email) ORDER BY user_id ASC) AS rn
  FROM users
)
DELETE FROM users
WHERE user_id IN (
  SELECT user_id FROM numbered_users WHERE rn > 1
);`
      ),
      sq(
        125,
        "How do you find Departments with NO employees (or Employees with invalid/missing Department)?",
        "Use a LEFT JOIN and filter WHERE child.key IS NULL (anti-join), or use NOT EXISTS for readability and NULL safety.",
        `-- Departments with zero employees
SELECT d.dept_id, d.dept_name
FROM departments d
LEFT JOIN employees e ON d.dept_id = e.dept_id
WHERE e.emp_id IS NULL;`
      ),
      sq(
        126,
        "How do you find Employees earning more than the average salary of their own department?",
        "You can solve this either with a window function (AVG(salary) OVER (PARTITION BY dept_id), single table scan) or a correlated subquery.",
        `WITH emp_with_dept_avg AS (
  SELECT
    full_name,
    dept_id,
    salary,
    ROUND(AVG(salary) OVER (PARTITION BY dept_id), 2) AS dept_avg
  FROM employees
)
SELECT full_name, dept_id, salary, dept_avg
FROM emp_with_dept_avg
WHERE salary > dept_avg;`
      ),
      sq(
        127,
        "How do you find Customers who placed orders every single month in Q1 2026?",
        "Filter orders to Q1 2026, group by cust_id, and check COUNT(DISTINCT DATE_TRUNC('month', ordered_at)) = 3 (for Jan, Feb, Mar).",
        `SELECT cust_id
FROM orders
WHERE status = 'paid'
  AND ordered_at >= '2026-01-01'
  AND ordered_at < '2026-04-01'
GROUP BY cust_id
HAVING COUNT(DISTINCT DATE_TRUNC('month', ordered_at)) = 3;`
      ),
      sq(
        128,
        "How do you detect 3+ consecutive active login days per user (Gaps & Islands)?",
        "The classic Gaps & Islands trick: subtract ROW_NUMBER() (as days) from each distinct login date. Consecutive dates share the exact same anchor group date!",
        `WITH distinct_logins AS (
  SELECT DISTINCT user_id, login_at::DATE AS login_date
  FROM user_logins
),
grouped AS (
  SELECT
    user_id,
    login_date,
    login_date - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date))::INT AS island_key
  FROM distinct_logins
)
SELECT user_id, MIN(login_date) AS streak_start, MAX(login_date) AS streak_end, COUNT(*) AS streak_days
FROM grouped
GROUP BY user_id, island_key
HAVING COUNT(*) >= 3;`
      ),
      sq(
        129,
        "How do you find Missing IDs or Gaps in a sequential series?",
        "Generate the complete expected sequence using PostgreSQL's generate_series(min_id, max_id) and LEFT JOIN to find missing numbers cleanly.",
        `SELECT s.expected_id AS missing_order_id
FROM generate_series(
  (SELECT MIN(order_id) FROM orders),
  (SELECT MAX(order_id) FROM orders)
) AS s(expected_id)
LEFT JOIN orders o ON o.order_id = s.expected_id
WHERE o.order_id IS NULL
ORDER BY missing_order_id;`
      ),
      sq(
        130,
        "How do you find Customers who ordered last month but did NOT order this month (Churned Users)?",
        "Use two filtered customer sets with EXCEPT (or NOT EXISTS) to isolate users active in the previous window who went quiet in the current window.",
        `SELECT DISTINCT cust_id
FROM orders
WHERE ordered_at >= DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month'
  AND ordered_at < DATE_TRUNC('month', CURRENT_DATE)
EXCEPT
SELECT DISTINCT cust_id
FROM orders
WHERE ordered_at >= DATE_TRUNC('month', CURRENT_DATE);`
      ),
      sq(
        131,
        "How do you find Customers who have purchased EVERY available category (Relational Division)?",
        "Compare each customer's distinct purchased category count against the total count of categories in the catalog.",
        `SELECT o.cust_id
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
JOIN products p ON oi.product_id = p.product_id
WHERE o.status = 'paid'
GROUP BY o.cust_id
HAVING COUNT(DISTINCT p.category_id) = (SELECT COUNT(*) FROM categories);`
      ),
      sq(
        132,
        "How do you pivot rows into columns cleanly in PostgreSQL (Cross-tab Summary)?",
        "Use conditional aggregation with SUM(CASE WHEN ...) or COUNT(*) FILTER (WHERE ...) to turn row values like quarters or statuses into summary columns.",
        `SELECT
  EXTRACT(YEAR FROM ordered_at) AS year,
  COALESCE(SUM(amount) FILTER (WHERE EXTRACT(QUARTER FROM ordered_at) = 1), 0) AS q1_sales,
  COALESCE(SUM(amount) FILTER (WHERE EXTRACT(QUARTER FROM ordered_at) = 2), 0) AS q2_sales,
  COALESCE(SUM(amount) FILTER (WHERE EXTRACT(QUARTER FROM ordered_at) = 3), 0) AS q3_sales,
  COALESCE(SUM(amount) FILTER (WHERE EXTRACT(QUARTER FROM ordered_at) = 4), 0) AS q4_sales
FROM orders
WHERE status = 'paid'
GROUP BY year
ORDER BY year;`
      ),
      sq(
        133,
        "How do you find products that have NEVER been ordered?",
        "Use NOT EXISTS (preferred) or a LEFT JOIN ... WHERE oi.product_id IS NULL to find catalog items with zero sales.",
        `SELECT p.product_id, p.name, p.price
FROM products p
WHERE NOT EXISTS (
  SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id
);`
      ),
      sq(
        134,
        "Practice Challenge: Write a query to return each Customer's First Order Date, Latest Order Date, and Lifetime Value.",
        "Task: Include ALL customers (even those with 0 orders, showing 0 lifetime value) by combining LEFT JOIN, COALESCE, MIN, MAX, and SUM on paid orders.",
        `-- Practice Solution:
SELECT
  c.cust_id,
  c.full_name,
  COUNT(o.order_id) AS paid_orders,
  MIN(o.ordered_at)::DATE AS first_order_date,
  MAX(o.ordered_at)::DATE AS latest_order_date,
  COALESCE(SUM(o.amount), 0) AS lifetime_value
FROM customers c
LEFT JOIN orders o
  ON c.cust_id = o.cust_id
  AND o.status = 'paid'
GROUP BY c.cust_id, c.full_name
ORDER BY lifetime_value DESC;`
      ),
      sq(
        135,
        "Practice Challenge: Find the Median Salary per Department in PostgreSQL.",
        "Task: PostgreSQL provides ordered-set aggregate `PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY col)`! Use it to compute the median salary per department alongside headcount.",
        `-- Practice Solution:
SELECT
  d.dept_name,
  COUNT(e.emp_id) AS headcount,
  ROUND(AVG(e.salary), 2) AS mean_salary,
  PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY e.salary) AS median_salary
FROM departments d
LEFT JOIN employees e ON d.dept_id = e.dept_id
GROUP BY d.dept_id, d.dept_name
ORDER BY median_salary DESC NULLS LAST;`
      ),
    ]
  ),
];
