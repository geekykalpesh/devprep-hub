import { makeSqlTopic } from "./helper.js";

const MOD = "3. SQL Joins";

export const sqlModule03Joins = [
  makeSqlTopic({
    num: 33,
    slug: "database-relationships",
    module: MOD,
    title: "Database Relationships",
    difficulty: "Beginner",
    readTime: "5 min",
    tags: ["relationships", "erd", "relational-model"],
    simpleAnalogy:
      "Instead of writing a customer's full address on every single Amazon invoice, you give each customer an ID card (#42) and only stamp `customer_id = 42` onto their orders.",
    interviewPitch:
      "Relational databases split data into normalized tables connected via keys across three cardinalities: One-to-One (1:1), One-to-Many (1:N), and Many-to-Many (M:N via a junction table). Joins reassemble these connected entities at query time.",
    definition:
      "Database relationships define logical links between tables using shared key columns (Primary Key in parent, Foreign Key in child).",
    whyItMatters:
      "Eliminates duplicate data updates (update a customer's address once, reflected across all orders) and enforces referential integrity.",
    flowSteps: [
      "Identify entities (Customers, Orders, Products)",
      "Determine cardinality: 1:1, 1:N, or M:N",
      "Place Foreign Key on the 'Many' side (or junction table for M:N)",
      "Recombine rows dynamically using SQL JOINs",
    ],
    code: `CREATE TABLE departments (
  dept_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  dept_name TEXT UNIQUE NOT NULL
);

CREATE TABLE staff (
  staff_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name TEXT NOT NULL,
  dept_id INT REFERENCES departments(dept_id) -- 1:N relationship
);`,
    expectedOutput: `CREATE TABLE
CREATE TABLE`,
    codeWalkthrough: [
      "One department can have many staff members (`1:N`), so `dept_id` lives on the `staff` table.",
      "Relationships are enforced at write time by Foreign Keys and queried at read time by `JOIN`s.",
    ],
    practicalUseCases: [
      "Users → Orders (1:N), Users ↔ Roles (M:N), Users → Profiles (1:1).",
      "Designing clean ER diagrams before writing migrations.",
    ],
    commonMistakes: [
      "Putting the Foreign Key on the 'One' side instead of the 'Many' side.",
      "Storing arrays of foreign IDs (`order_ids INT[]`) instead of proper normalized relational tables when referential integrity is needed.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Identify the relationship type for: (a) Country ↔ Capital City, (b) Author ↔ Books, (c) Students ↔ Courses.",
        solution: `-- (a) One-to-One (1:1)\n-- (b) One-to-Many (1:N)\n-- (c) Many-to-Many (M:N via enrollments junction table)`,
      },
      {
        difficulty: "Intermediate",
        question: "Write `CREATE TABLE` DDL for `authors` and `books` representing a 1:N relationship.",
        solution: `CREATE TABLE authors (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name TEXT NOT NULL);\nCREATE TABLE books (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, title TEXT NOT NULL, author_id INT REFERENCES authors(id));`,
      },
      {
        difficulty: "Advanced",
        question: "Write DDL for `students`, `courses`, and an `enrollments` junction table modeling an M:N relationship without duplicate enrollments.",
        solution: `CREATE TABLE students (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name TEXT NOT NULL);\nCREATE TABLE courses (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, title TEXT NOT NULL);\nCREATE TABLE enrollments (\n  student_id INT REFERENCES students(id) ON DELETE CASCADE,\n  course_id INT REFERENCES courses(id) ON DELETE CASCADE,\n  PRIMARY KEY (student_id, course_id)\n);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What are the three main types of relationships in relational databases?",
        answer: "One-to-One (1:1), One-to-Many (1:N), and Many-to-Many (M:N).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Which table holds the Foreign Key in a 1:N relationship vs. an M:N relationship?",
        answer:
          "In 1:N, the 'Many' (child) table holds the Foreign Key referencing the 'One' (parent) table. In M:N, a third junction/bridge table holds two Foreign Keys referencing both parent tables.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You want to allow an order to contain multiple products and a product to belong to multiple orders, plus track quantity. How do you model this?",
        answer: "Create an `order_items(order_id, product_id, quantity, unit_price)` junction table with composite PK `(order_id, product_id)`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query joining `staff` and `departments` on `dept_id`.",
        answer: "SELECT s.full_name, d.dept_name FROM staff s JOIN departments d ON s.dept_id = d.dept_id;",
      },
    ],
  }),

  makeSqlTopic({
    num: 34,
    slug: "primary-key",
    module: MOD,
    title: "Primary Key",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["primary-key", "constraints", "identity", "uuid"],
    simpleAnalogy:
      "A Primary Key is your passport number—no two citizens can have the same one, nobody can leave it blank (`NOT NULL`), and it never changes.",
    interviewPitch:
      "A Primary Key uniquely identifies every row in a table by combining `UNIQUE` and `NOT NULL`. Every table has at most one Primary Key, and PostgreSQL automatically creates a unique B-tree index on it. Surrogate keys (`BIGINT IDENTITY` or `UUIDv7`) are usually preferred over mutable natural keys like `email`.",
    definition:
      "A `PRIMARY KEY` is a table constraint guaranteeing that a column (or column combination) uniquely identifies each row and contains no `NULL` values.",
    whyItMatters:
      "Enables reliable row updates/deletes, fast B-tree lookups, and Foreign Key references from child tables.",
    flowSteps: [
      "Enforces NOT NULL on PK column(s)",
      "Enforces UNIQUE across all rows in the table",
      "Automatically builds a unique B-tree index",
      "Allows Foreign Keys in other tables to reference this key",
    ],
    code: `-- Surrogate Identity Primary Key (PostgreSQL recommended)
CREATE TABLE customers (
  customer_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL
);`,
    expectedOutput: `CREATE TABLE`,
    codeWalkthrough: [
      "`PRIMARY KEY` = `UNIQUE` + `NOT NULL` + automatic B-tree index.",
      "A table can have multiple `UNIQUE` columns, but only ONE `PRIMARY KEY`.",
      "Avoid using mutable personal data (like `email` or `phone`) as a Primary Key—use an immutable surrogate ID instead.",
    ],
    practicalUseCases: [
      "Sequential `BIGINT GENERATED ALWAYS AS IDENTITY` for internal relational efficiency.",
      "`UUID` (`gen_random_uuid()` or UUIDv7) when generating IDs across distributed services.",
    ],
    commonMistakes: [
      "Using `email` as a Primary Key—when a user updates their email, every referencing child table has to cascade updates!",
      "Using 32-bit `INT` instead of `BIGINT` on fast-growing event/log tables (overflows at ~2.14 billion).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a `categories` table with `cat_id` as an auto-increment identity Primary Key and `name` (`TEXT NOT NULL`).",
        solution: `CREATE TABLE categories (\n  cat_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  name TEXT NOT NULL\n);`,
      },
      {
        difficulty: "Intermediate",
        question: "Add a Primary Key constraint named `pk_products` to an existing `products(product_id)` table.",
        solution: `ALTER TABLE products ADD CONSTRAINT pk_products PRIMARY KEY (product_id);`,
      },
      {
        difficulty: "Advanced",
        question: "Create an `api_keys` table using a `UUID` Primary Key defaulted to `gen_random_uuid()`.",
        solution: `CREATE TABLE api_keys (\n  key_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  owner_id BIGINT NOT NULL,\n  created_at TIMESTAMPTZ DEFAULT NOW()\n);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What two constraints does a `PRIMARY KEY` enforce automatically?",
        answer: "`UNIQUE` and `NOT NULL` (plus PostgreSQL creates an underlying unique B-tree index).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between a `PRIMARY KEY` and a `UNIQUE` constraint?",
        answer:
          "A table can have only one `PRIMARY KEY` and it forbids `NULL`s. A table can have multiple `UNIQUE` constraints, and in SQL `UNIQUE` columns allow `NULL` values (multiple `NULL`s unless `NULLS NOT DISTINCT` is specified in PG 15+).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why is `BIGINT IDENTITY` often faster as a Primary Key index than a random `UUIDv4`?",
        answer:
          "Sequential `BIGINT` inserts append cleanly at the right edge of the B-tree index (8 bytes). Random `UUIDv4` (16 bytes) inserts scatter across random B-tree leaf pages, causing page splits and cache misses (UUIDv7 solves this).",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write an `ALTER TABLE` statement to set `id` as the Primary Key on table `invoices`.",
        answer: "ALTER TABLE invoices ADD PRIMARY KEY (id);",
      },
    ],
  }),

  makeSqlTopic({
    num: 35,
    slug: "foreign-key",
    module: MOD,
    title: "Foreign Key",
    difficulty: "Beginner",
    readTime: "5 min",
    tags: ["foreign-key", "referential-integrity", "indexes"],
    simpleAnalogy:
      "A Foreign Key is a security guard checking every order's `customer_id`: if Customer #999 doesn't exist in the `customers` table, the guard blocks the orphan order from being saved.",
    interviewPitch:
      "A Foreign Key links a child column to a parent table's Primary Key (or Unique Key), guaranteeing referential integrity so no orphan records can exist. Important PostgreSQL fact: PostgreSQL indexes the parent PK automatically, **not** the child Foreign Key column—so you should index FK columns yourself!",
    definition:
      "A `FOREIGN KEY` is a constraint enforcing that values in one table's column(s) must match existing values in a referenced table's unique/primary key (or be `NULL`).",
    whyItMatters:
      "Prevents orphan child records, keeps relational graphs consistent, and simplifies parent cleanup with `ON DELETE` rules.",
    flowSteps: [
      "Child row INSERT/UPDATE supplies `parent_id`",
      "PostgreSQL checks parent table for matching PK/UNIQUE value",
      "If found (or NULL when nullable) → write succeeds",
      "If missing → fails with foreign key violation error",
    ],
    code: `CREATE TABLE orders (
  order_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES customers(customer_id) ON DELETE RESTRICT,
  total NUMERIC(10, 2) NOT NULL
);

-- Best practice in PostgreSQL: manually index Foreign Key columns!
CREATE INDEX idx_orders_customer_id ON orders (customer_id);`,
    expectedOutput: `CREATE TABLE
CREATE INDEX`,
    codeWalkthrough: [
      "Unlike Primary Keys, PostgreSQL does NOT automatically create an index on a Foreign Key column in the child table.",
      "Indexing `orders(customer_id)` speeds up both `JOIN`s and parent `DELETE` checks.",
      "Foreign Keys can reference a `PRIMARY KEY` or any `UNIQUE` constraint.",
    ],
    practicalUseCases: [
      "Ensuring every `order` points to a real `customer`.",
      "Ensuring every `comment` belongs to an existing `post`.",
    ],
    commonMistakes: [
      "Assuming PostgreSQL auto-indexes Foreign Key columns (it doesn't—leading to slow parent deletes and joins!).",
      "Matching incompatible types (e.g. `INT` FK pointing to `BIGINT` PK—keep types identical).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create an `addresses` table with `user_id` referencing `users(id)`.",
        solution: `CREATE TABLE addresses (\n  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  user_id BIGINT NOT NULL REFERENCES users(id),\n  city TEXT NOT NULL\n);`,
      },
      {
        difficulty: "Intermediate",
        question: "Add a named Foreign Key `fk_orders_customer` to an existing `orders(customer_id)` referencing `customers(customer_id)` and create an index on `customer_id`.",
        solution: `ALTER TABLE orders ADD CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(customer_id);\nCREATE INDEX idx_orders_customer ON orders (customer_id);`,
      },
      {
        difficulty: "Advanced",
        question: "Explain in a SQL comment + DDL how a self-referencing Foreign Key models an employee→manager hierarchy on `employees(emp_id, manager_id)`.",
        solution: `CREATE TABLE employees (\n  emp_id INT PRIMARY KEY,\n  full_name TEXT NOT NULL,\n  manager_id INT REFERENCES employees(emp_id) ON DELETE SET NULL\n);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What is referential integrity and how does a Foreign Key enforce it?",
        answer:
          "Referential integrity ensures relationships between tables stay valid—a child Foreign Key cannot point to a non-existent parent row, and a parent cannot be deleted in a way that leaves dangling orphans.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Does PostgreSQL automatically create an index on a `FOREIGN KEY` column?",
        answer:
          "No! PostgreSQL auto-indexes `PRIMARY KEY` and `UNIQUE` constraints on the parent, but does NOT auto-index the child's Foreign Key column. You should manually create an index on FK columns used in joins or parent deletes.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Can a Foreign Key column contain `NULL` values?",
        answer: "Yes, unless the column also has a `NOT NULL` constraint (e.g., optional `manager_id` for the CEO).",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write an `ALTER TABLE` command adding a Foreign Key on `payments(order_id)` referencing `orders(order_id)`.",
        answer: "ALTER TABLE payments ADD CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(order_id);",
      },
    ],
  }),

  makeSqlTopic({
    num: 36,
    slug: "inner-join",
    module: MOD,
    title: "INNER JOIN",
    difficulty: "Beginner",
    readTime: "5 min",
    tags: ["joins", "inner-join", "on"],
    simpleAnalogy:
      "`INNER JOIN` is a Venn diagram intersection: it returns ONLY the pairs where both tables have a matching ID—unmatched rows on either side are left out.",
    interviewPitch:
      "`INNER JOIN` (or simply `JOIN`) combines rows from two tables where the `ON` join condition matches. Rows without a match in the other table are excluded. PostgreSQL's planner picks Nested Loop, Hash Join, or Merge Join depending on table sizes and indexes.",
    definition:
      "`INNER JOIN` returns the intersection of two tables containing only rows where the join predicate evaluates to true on both sides.",
    whyItMatters:
      "The most common join in SQL—used whenever you enrich child records with parent details (e.g., attaching customer name to orders).",
    flowSteps: [
      "Read rows from left table A and right table B",
      "Evaluate join condition `A.key = B.key`",
      "Keep only pairs where condition is TRUE",
      "Apply optional WHERE filter on joined result",
    ],
    code: `-- Fetch orders together with their customer's name
SELECT
  o.order_id,
  c.full_name,
  o.total_amount
FROM orders o
INNER JOIN customers c
  ON o.customer_id = c.customer_id
WHERE o.total_amount > 100;`,
    expectedOutput: ` order_id |  full_name  | total_amount
----------+-------------+--------------
      101 | Aarav Mehta |       450.00
      102 | Priya Nair  |       220.00`,
    codeWalkthrough: [
      "`INNER JOIN` and `JOIN` are identical in SQL.",
      "If a customer has 3 orders, that customer appears 3 times in the result (one per matching order).",
      "Always qualify columns (`o.order_id`, `c.full_name`) to prevent ambiguous column errors.",
    ],
    practicalUseCases: [
      "Displaying order history with customer & product info.",
      "Filtering records that must exist in both tables.",
    ],
    commonMistakes: [
      "Using comma-separated `FROM a, b WHERE a.id = b.a_id` old-style syntax instead of explicit `INNER JOIN ... ON`.",
      "Accidentally dropping users with 0 orders when you actually wanted `LEFT JOIN`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "List `emp_id`, `full_name`, and `dept_name` by inner joining `employees` and `departments` on `dept_id`.",
        solution: `SELECT e.emp_id, e.full_name, d.dept_name\nFROM employees e\nINNER JOIN departments d ON e.dept_id = d.dept_id;`,
      },
      {
        difficulty: "Intermediate",
        question: "Fetch `order_id`, `customer_name`, and `total` for orders placed in 2026 over `500`.",
        solution: `SELECT o.order_id, c.full_name AS customer_name, o.total\nFROM orders o\nINNER JOIN customers c ON o.customer_id = c.customer_id\nWHERE o.order_date >= '2026-01-01' AND o.total > 500;`,
      },
      {
        difficulty: "Advanced",
        question: "Calculate total revenue per `dept_name` by inner joining `orders`, `employees`, and `departments`.",
        solution: `SELECT d.dept_name, SUM(o.total) AS revenue\nFROM orders o\nINNER JOIN employees e ON o.sales_rep_id = e.emp_id\nINNER JOIN departments d ON e.dept_id = d.dept_id\nGROUP BY d.dept_name\nORDER BY revenue DESC;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `INNER JOIN` return when a row in the left table has no matching row in the right table?",
        answer: "That row is excluded from the result set completely.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What are the three physical join algorithms PostgreSQL uses to execute an `INNER JOIN`?",
        answer:
          "Nested Loop Join (best for small sets or indexed lookups), Hash Join (best for large unsorted tables with equality `=`), and Merge Join (best when both inputs are already sorted on the join key).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Table A has 3 rows with key `[1, 1, NULL]` and Table B has 2 rows with key `[1, NULL]`. How many rows does `A INNER JOIN B ON A.k = B.k` return?",
        answer: "2 rows! Both `1`s in A match the `1` in B (`2 × 1 = 2`), while `NULL = NULL` is `UNKNOWN` so `NULL`s never match in an `INNER JOIN`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write an `INNER JOIN` between `books(author_id)` and `authors(id)` to display book title and author name.",
        answer: "SELECT b.title, a.name FROM books b INNER JOIN authors a ON b.author_id = a.id;",
      },
    ],
  }),

  makeSqlTopic({
    num: 37,
    slug: "left-join",
    module: MOD,
    title: "LEFT JOIN",
    difficulty: "Beginner",
    readTime: "5 min",
    tags: ["joins", "left-join", "anti-join"],
    simpleAnalogy:
      "`LEFT JOIN` keeps EVERY guest from the left table at the party—if they brought a matching record from the right table, great; if not, their right-hand columns simply show `NULL`.",
    interviewPitch:
      "`LEFT OUTER JOIN` returns all rows from the left table and matching rows from the right table (filling `NULL` where no match exists). Crucial trap: filtering right-table columns in `WHERE` (like `WHERE o.status = 'paid'`) turns a `LEFT JOIN` into an `INNER JOIN`—put right-table filters inside the `ON` clause instead!",
    definition:
      "`LEFT JOIN` (`LEFT OUTER JOIN`) preserves every row from the left table and attaches matched rows from the right table, returning `NULL`s when no match is found.",
    whyItMatters:
      "Essential for finding 'users with 0 orders' (anti-join with `WHERE right.id IS NULL`) and reporting metrics where zero-activity items must still appear.",
    flowSteps: [
      "Keep all rows from the LEFT table",
      "Attach matching rows from the RIGHT table via ON",
      "If no match exists, pad RIGHT columns with NULL",
      "Check right-table filter placement (ON preserves left; WHERE drops NULLs)",
    ],
    code: `-- All customers + order count (including 0-order customers!)
SELECT
  c.customer_id,
  c.full_name,
  COUNT(o.order_id) AS total_orders
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id
GROUP BY c.customer_id, c.full_name;

-- Anti-join pattern: Find customers who NEVER placed an order
SELECT c.customer_id, c.full_name
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL;`,
    expectedOutput: ` customer_id |  full_name  | total_orders
-------------+-------------+--------------
           1 | Aarav Mehta |            2
           2 | Priya Nair  |            1
           3 | Rohan Das   |            0`,
    codeWalkthrough: [
      "Notice `COUNT(o.order_id)` instead of `COUNT(*)`! `COUNT(*)` would return `1` for Rohan Das because of the `NULL`-padded row, whereas `COUNT(o.order_id)` skips `NULL` and accurately returns `0`!",
      "Putting `AND o.status = 'paid'` in `ON` keeps customers with 0 paid orders; putting it in `WHERE` drops them.",
    ],
    practicalUseCases: [
      "Finding inactive users (`LEFT JOIN orders ... WHERE o.id IS NULL`).",
      "Dashboard totals where entities with 0 activity must show `0` instead of disappearing.",
    ],
    commonMistakes: [
      "Writing `COUNT(*)` instead of `COUNT(right.id)` after a `LEFT JOIN`, reporting `1` instead of `0`.",
      "Filtering a right-table column in `WHERE` (`WHERE o.status = 'paid'`), unintentionally breaking the `LEFT JOIN`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "List all departments and their employees, ensuring departments with zero employees still appear.",
        solution: `SELECT d.dept_name, e.full_name\nFROM departments d\nLEFT JOIN employees e ON d.dept_id = e.dept_id;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find all products that have NEVER been ordered using `LEFT JOIN`.",
        solution: `SELECT p.product_id, p.name\nFROM products p\nLEFT JOIN order_items oi ON p.product_id = oi.product_id\nWHERE oi.product_id IS NULL;`,
      },
      {
        difficulty: "Advanced",
        question: "List every customer and their total spend on `'paid'` orders only (customers with zero paid orders must show `0`).",
        solution: `SELECT c.customer_id, c.full_name, COALESCE(SUM(o.total), 0) AS paid_spend\nFROM customers c\nLEFT JOIN orders o\n  ON c.customer_id = o.customer_id AND o.status = 'paid'\nGROUP BY c.customer_id, c.full_name;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What happens when you filter a column from the right table in the `WHERE` clause of a `LEFT JOIN`?",
        answer:
          "Unmatched rows have `NULL` for the right table's columns, so conditions like `WHERE r.status = 'paid'` fail (`UNKNOWN`) and eliminate them—silently converting the `LEFT JOIN` into an `INNER JOIN`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why does `COUNT(*)` give a wrong count for unmatched rows in a `LEFT JOIN` compared to `COUNT(right_table.id)`?",
        answer:
          "`LEFT JOIN` produces at least 1 row (with `NULL`s on the right) for unmatched left rows. `COUNT(*)` counts that row as `1`, while `COUNT(right_table.id)` skips `NULL`s and returns `0`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Table A has `[1, 1, 2]` and Table B has `[1, 3]`. How many rows does `A LEFT JOIN B ON A.k = B.k` return?",
        answer: "3 rows: `(1,1)`, `(1,1)`, and `(2, NULL)`.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a `LEFT JOIN` query to find all employees who have no assigned `projects` in `project_assignments`.",
        answer:
          "SELECT e.emp_id, e.full_name FROM employees e LEFT JOIN project_assignments pa ON e.emp_id = pa.emp_id WHERE pa.emp_id IS NULL;",
      },
    ],
  }),

  makeSqlTopic({
    num: 38,
    slug: "right-join",
    module: MOD,
    title: "RIGHT JOIN",
    difficulty: "Beginner",
    readTime: "3 min",
    tags: ["joins", "right-join"],
    simpleAnalogy:
      "`RIGHT JOIN` is simply a mirror image of `LEFT JOIN`—it keeps every row from the RIGHT table and fills `NULL`s when the LEFT table has no match.",
    interviewPitch:
      "`RIGHT OUTER JOIN` preserves all rows from the right table and matches rows from the left table. Every `A RIGHT JOIN B` is logically identical to `B LEFT JOIN A`—most teams standardize on `LEFT JOIN` for top-to-bottom readability.",
    definition:
      "`RIGHT JOIN` (`RIGHT OUTER JOIN`) returns all rows from the right table and matched rows from the left table, inserting `NULL`s on the left where no match exists.",
    whyItMatters:
      "You'll encounter `RIGHT JOIN` in legacy queries and interviews even though `LEFT JOIN` is usually preferred in new code.",
    flowSteps: [
      "Preserve every row from the RIGHT table",
      "Match rows from LEFT table on join predicate",
      "Pad unmatched LEFT columns with NULL",
    ],
    code: `-- Keeps all departments even if no employee belongs to them
SELECT e.full_name, d.dept_name
FROM employees e
RIGHT JOIN departments d
  ON e.dept_id = d.dept_id;`,
    expectedOutput: `  full_name  | dept_name
-------------+-----------
 Aarav Mehta | Engineering
 Priya Nair  | Product
 NULL        | Legal`,
    codeWalkthrough: [
      "Swapping the table order (`FROM departments d LEFT JOIN employees e`) produces the exact same result and reads more naturally.",
      "Just like `LEFT JOIN`, filtering left-table columns in `WHERE` collapses `RIGHT JOIN` into `INNER JOIN`.",
    ],
    practicalUseCases: [
      "Reading or refactoring existing analytics SQL queries.",
      "Ensuring a lookup/reference table on the right preserves every category.",
    ],
    commonMistakes: [
      "Mixing `LEFT JOIN` and `RIGHT JOIN` in a single multi-table query, making execution order hard to reason about.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Write a `RIGHT JOIN` between `orders` (left) and `customers` (right) showing all customers even if they have no orders.",
        solution: `SELECT c.full_name, o.order_id\nFROM orders o\nRIGHT JOIN customers c ON o.customer_id = c.customer_id;`,
      },
      {
        difficulty: "Intermediate",
        question: "Rewrite the `RIGHT JOIN` above as an equivalent `LEFT JOIN`.",
        solution: `SELECT c.full_name, o.order_id\nFROM customers c\nLEFT JOIN orders o ON c.customer_id = o.customer_id;`,
      },
      {
        difficulty: "Advanced",
        question: "Using `RIGHT JOIN`, find all `departments` that currently have 0 employees.",
        solution: `SELECT d.dept_id, d.dept_name\nFROM employees e\nRIGHT JOIN departments d ON e.dept_id = d.dept_id\nWHERE e.emp_id IS NULL;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `RIGHT JOIN` guarantee?",
        answer: "Every row from the right-hand table appears at least once in the output, with `NULL`s for unmatched left-hand columns.",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "Why do most SQL style guides prefer `LEFT JOIN` over `RIGHT JOIN`?",
        answer:
          "`A RIGHT JOIN B` is identical to `B LEFT JOIN A`. Humans read queries left-to-right and top-to-bottom, so starting with the primary preserved table and chaining `LEFT JOIN`s is far clearer.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Can SQLite execute `RIGHT JOIN`? What about PostgreSQL?",
        answer: "PostgreSQL supports `RIGHT JOIN` fully (and SQLite added `RIGHT JOIN` support in 3.39+, though older versions lacked it).",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Convert `SELECT * FROM a RIGHT JOIN b ON a.id = b.a_id;` to use `LEFT JOIN`.",
        answer: "SELECT * FROM b LEFT JOIN a ON a.id = b.a_id;",
      },
    ],
  }),

  makeSqlTopic({
    num: 39,
    slug: "full-outer-join",
    module: MOD,
    title: "FULL OUTER JOIN",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["joins", "full-outer-join", "reconciliation"],
    simpleAnalogy:
      "`FULL OUTER JOIN` is comparing two guest lists side-by-side: matching people appear together, people missing from list B have blank right columns, and people missing from list A have blank left columns.",
    interviewPitch:
      "`FULL OUTER JOIN` combines `LEFT JOIN` and `RIGHT JOIN`, returning all rows from both tables and matching them wherever possible, filling `NULL`s on whichever side has no match. It is ideal for data reconciliation and comparing two snapshots.",
    definition:
      "`FULL OUTER JOIN` returns all rows from both joined tables, pairing matching rows and padding `NULL`s for unmatched rows on either side.",
    whyItMatters:
      "Indispensable for auditing mismatches between two systems (e.g., billing records vs. payment gateway ledger).",
    flowSteps: [
      "Emit matched (left, right) pairs",
      "Emit unmatched LEFT rows with NULL right columns",
      "Emit unmatched RIGHT rows with NULL left columns",
    ],
    code: `-- Reconcile internal invoices vs Stripe payouts
SELECT
  COALESCE(i.invoice_id, p.invoice_id) AS invoice_id,
  i.amount AS expected_amount,
  p.amount AS paid_amount
FROM invoices i
FULL OUTER JOIN payouts p
  ON i.invoice_id = p.invoice_id
WHERE i.invoice_id IS NULL OR p.invoice_id IS NULL;`,
    expectedOutput: ` invoice_id | expected_amount | paid_amount
------------+-----------------+-------------
       1004 |          250.00 |        NULL
       1009 |            NULL |      120.00`,
    codeWalkthrough: [
      "Adding `WHERE i.id IS NULL OR p.id IS NULL` turns `FULL OUTER JOIN` into a symmetric difference—showing ONLY mismatches on both sides!",
      "`COALESCE(i.key, p.key)` merges the ID column cleanly since one side may be `NULL`.",
    ],
    practicalUseCases: [
      "Financial reconciliation between internal DB and Stripe/bank CSVs.",
      "Comparing yesterday's snapshot table with today's snapshot to detect inserts and deletes.",
    ],
    commonMistakes: [
      "Trying to use `FULL OUTER JOIN` in MySQL (MySQL does NOT natively support `FULL OUTER JOIN`—PostgreSQL does!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Combine all rows from `employees` and `departments` using `FULL OUTER JOIN` on `dept_id`.",
        solution: `SELECT e.full_name, d.dept_name\nFROM employees e\nFULL OUTER JOIN departments d ON e.dept_id = d.dept_id;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find rows that exist in `table_a(id, val)` OR `table_b(id, val)` but NOT in both (symmetric difference by `id`).",
        solution: `SELECT COALESCE(a.id, b.id) AS id, a.val AS a_val, b.val AS b_val\nFROM table_a a\nFULL OUTER JOIN table_b b ON a.id = b.id\nWHERE a.id IS NULL OR b.id IS NULL;`,
      },
      {
        difficulty: "Advanced",
        question: "Compare `jan_sales(sku, total)` and `feb_sales(sku, total)` showing every SKU from either month along with `feb_total - jan_total` growth.",
        solution: `SELECT COALESCE(j.sku, f.sku) AS sku,\n       COALESCE(j.total, 0) AS jan_total,\n       COALESCE(f.total, 0) AS feb_total,\n       COALESCE(f.total, 0) - COALESCE(j.total, 0) AS diff\nFROM jan_sales j\nFULL OUTER JOIN feb_sales f ON j.sku = f.sku;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `FULL OUTER JOIN` return?",
        answer: "All matched rows plus all unmatched rows from both the left and right tables (with `NULL`s on the missing side).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Table A has `[1, 2]` and Table B has `[2, 3]`. How many rows does `A FULL OUTER JOIN B ON A.id = B.id` produce?",
        answer: "3 rows: `(1, NULL)`, `(2, 2)`, `(NULL, 3)`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "How do you get only the unmatched rows from both sides of a `FULL OUTER JOIN`?",
        answer: "Add `WHERE a.key IS NULL OR b.key IS NULL`.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query reconciling `ledger_a(tx_id, amt)` and `ledger_b(tx_id, amt)` to show mismatches in existence or amount.",
        answer:
          "SELECT COALESCE(a.tx_id, b.tx_id) AS tx_id, a.amt, b.amt FROM ledger_a a FULL OUTER JOIN ledger_b b ON a.tx_id = b.tx_id WHERE a.amt IS DISTINCT FROM b.amt;",
      },
    ],
  }),

  makeSqlTopic({
    num: 40,
    slug: "cross-join",
    module: MOD,
    title: "CROSS JOIN",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["joins", "cross-join", "cartesian-product"],
    simpleAnalogy:
      "`CROSS JOIN` is generating every outfit combination from 3 shirts and 4 pairs of pants—giving you 3 × 4 = 12 combinations.",
    interviewPitch:
      "`CROSS JOIN` produces the Cartesian product of two tables (every row of A paired with every row of B, totaling `|A| × |B|` rows) with no `ON` condition. Useful for generating calendars, product size/color matrices, and zero-filled reporting grids.",
    definition:
      "`CROSS JOIN` returns every possible pair of rows from two tables (Cartesian product).",
    whyItMatters:
      "Helps generate complete combinations (dates × regions, sizes × colors) before left-joining actual sales.",
    flowSteps: [
      "Take each row in Table A",
      "Pair it with every row in Table B (no ON predicate)",
      "Result size = count(A) * count(B)",
    ],
    code: `-- Generate all Size x Color SKU variants
SELECT s.size_label, c.color_name
FROM (VALUES ('S'), ('M'), ('L')) AS s(size_label)
CROSS JOIN (VALUES ('Black'), ('Navy')) AS c(color_name);`,
    expectedOutput: ` size_label | color_name
------------+------------
 S          | Black
 S          | Navy
 M          | Black
 M          | Navy
 L          | Black
 L          | Navy`,
    codeWalkthrough: [
      "Never put an `ON` clause on `CROSS JOIN` (syntax error).",
      "Comma syntax `FROM a, b` without a `WHERE` join condition is an implicit `CROSS JOIN`—avoid it so accidental cross joins don't happen!",
    ],
    practicalUseCases: [
      "Building complete reporting grids (every day × every store) so stores with 0 sales still show a `0` row.",
      "Generating product variant combinations (size × color).",
    ],
    commonMistakes: [
      "Accidently creating an `N × M` explosion across large tables (10,000 × 10,000 = 100 million rows!), freezing the database.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Generate every combination of `sizes(label)` and `colors(name)` using `CROSS JOIN`.",
        solution: `SELECT s.label, c.name FROM sizes s CROSS JOIN colors c;`,
      },
      {
        difficulty: "Intermediate",
        question: "Cross join every `month` in `generate_series('2026-01-01'::date, '2026-12-01'::date, '1 month')` with every `department` in `departments`.",
        solution: `SELECT gs::DATE AS month, d.dept_name\nFROM generate_series('2026-01-01'::DATE, '2026-12-01'::DATE, '1 month') gs\nCROSS JOIN departments d;`,
      },
      {
        difficulty: "Advanced",
        question: "Using `CROSS JOIN` + `LEFT JOIN`, report monthly sales per store for Q1 2026 (`'2026-01-01'` to `'2026-03-01'`) including stores with `0` sales in a month.",
        solution: `SELECT m.month::DATE, s.store_name, COALESCE(SUM(o.total), 0) AS revenue\nFROM generate_series('2026-01-01'::DATE, '2026-03-01'::DATE, '1 month') m(month)\nCROSS JOIN stores s\nLEFT JOIN orders o\n  ON o.store_id = s.store_id\n  AND DATE_TRUNC('month', o.order_date) = m.month\nGROUP BY 1, 2\nORDER BY 1, 2;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "If Table A has 50 rows and Table B has 20 rows, how many rows does `A CROSS JOIN B` return?",
        answer: "50 × 20 = 1,000 rows.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "How does `CROSS JOIN` differ from `INNER JOIN ... ON TRUE`?",
        answer: "Logically they produce the exact same Cartesian product, though `CROSS JOIN` explicitly signals intent to the reader.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "When is a `CROSS JOIN` genuinely useful in production analytics?",
        answer:
          "Creating a scaffold/grid (e.g. `all_dates CROSS JOIN all_products`) and then `LEFT JOIN`ing sales so zero-sale dates appear explicitly as `0` instead of gaps.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a `CROSS JOIN` returning all pairs of `(team_a, team_b)` from `teams` where `team_a.id < team_b.id` (round-robin schedule).",
        answer: "SELECT a.name AS home, b.name AS away FROM teams a CROSS JOIN teams b WHERE a.id < b.id;",
      },
    ],
  }),

  makeSqlTopic({
    num: 41,
    slug: "self-join",
    module: MOD,
    title: "SELF JOIN",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["joins", "self-join", "hierarchy"],
    simpleAnalogy:
      "A `SELF JOIN` is like opening two copies of the exact same company directory side by side: on the left page you point to an employee, and on the right page you look up their boss's name.",
    interviewPitch:
      "A `SELF JOIN` joins a table to itself using two distinct table aliases (`e` and `m`). It is the standard pattern for hierarchical/tree data (employee → manager, category → parent_category) and pairwise row comparisons within one table.",
    definition:
      "A `SELF JOIN` is a regular `INNER` or `LEFT` join where the same table appears on both sides under different aliases.",
    whyItMatters:
      "Trees, org charts, referrals (`referred_by`), and finding rows sharing the same attribute within one table all require self-joins.",
    flowSteps: [
      "Give the table two distinct aliases (e.g., `e` for employee, `m` for manager)",
      "Join `e.manager_id = m.emp_id`",
      "Use LEFT JOIN if top-level nodes (manager_id IS NULL) must be kept",
    ],
    code: `-- Employee and their manager's name (keep CEO via LEFT JOIN)
SELECT
  e.emp_id,
  e.full_name AS employee,
  COALESCE(m.full_name, 'Top Executive') AS manager
FROM employees e
LEFT JOIN employees m
  ON e.manager_id = m.emp_id;`,
    expectedOutput: ` emp_id |  employee   |    manager
--------+-------------+---------------
      1 | Aarav Mehta | Top Executive
      2 | Priya Nair  | Aarav Mehta
      3 | Rohan Das   | Aarav Mehta`,
    codeWalkthrough: [
      "Table aliases (`e` and `m`) are mandatory in a self-join; otherwise PostgreSQL throws `table name \"employees\" specified more than once`.",
      "Use `LEFT JOIN` instead of `INNER JOIN` if you don't want the CEO (`manager_id IS NULL`) to vanish.",
    ],
    practicalUseCases: [
      "Org charts (Employee → Manager).",
      "Finding employees who earn *more* than their own manager.",
      "Finding pairs of users living in the same city (`a.city = b.city AND a.id < b.id`).",
    ],
    commonMistakes: [
      "Forgetting `a.id < b.id` when generating unique pairs, returning both `(Alice, Bob)` and `(Bob, Alice)` plus `(Alice, Alice)`.",
      "Using `INNER JOIN` on employee→manager and accidentally dropping the CEO.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "List each employee's `full_name` alongside their manager's `full_name` (show `NULL` if they have no manager).",
        solution: `SELECT e.full_name AS employee, m.full_name AS manager\nFROM employees e\nLEFT JOIN employees m ON e.manager_id = m.emp_id;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find all employees whose salary is strictly higher than their manager's salary.",
        solution: `SELECT e.full_name AS employee, e.salary AS emp_salary, m.salary AS mgr_salary\nFROM employees e\nINNER JOIN employees m ON e.manager_id = m.emp_id\nWHERE e.salary > m.salary;`,
      },
      {
        difficulty: "Advanced",
        question: "Find unique pairs of employees who work in the exact same `department` (no self-pairs or reversed duplicates).",
        solution: `SELECT a.full_name AS emp1, b.full_name AS emp2, a.department\nFROM employees a\nINNER JOIN employees b\n  ON a.department = b.department AND a.emp_id < b.emp_id;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Is `SELF JOIN` a separate SQL keyword?",
        answer: "No—a self-join is simply an `INNER JOIN` or `LEFT JOIN` of a table to itself using two different aliases.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why do we add `a.id < b.id` when self-joining a table to find pairs sharing a common city?",
        answer: "Without `a.id < b.id`, every row matches itself `(A, A)` and every pair appears twice: `(A, B)` and `(B, A)`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "When is a Self Join insufficient for hierarchies, requiring a Recursive CTE instead?",
        answer:
          "A single self-join only climbs a fixed number of levels (e.g., 1 hop to direct manager). An arbitrary-depth org chart or category tree requires a `WITH RECURSIVE` CTE.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a SQL query to find employees earning more than their manager.",
        answer: "SELECT e.full_name FROM employees e JOIN employees m ON e.manager_id = m.emp_id WHERE e.salary > m.salary;",
      },
    ],
  }),

  makeSqlTopic({
    num: 42,
    slug: "multiple-table-join",
    module: MOD,
    title: "Multiple Table JOIN",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["joins", "multi-table", "chaining"],
    simpleAnalogy:
      "Chaining joins is like connecting train cars: Customer attaches to Order, Order attaches to OrderItem, and OrderItem attaches to Product—forming one complete view of who bought what.",
    interviewPitch:
      "SQL lets you chain any number of `JOIN`s sequentially (`FROM a JOIN b ON ... JOIN c ON ...`). Always keep `LEFT JOIN`s downstream consistent (don't follow a `LEFT JOIN` with an `INNER JOIN` on the nullable table, or it cancels out the `LEFT JOIN`).",
    definition:
      "Multiple table joins chain three or more tables in a single `SELECT` query to combine normalized data across relational paths.",
    whyItMatters:
      "Real-world features like order receipts, dashboards, and permission checks almost always span 3–6 normalized tables.",
    flowSteps: [
      "Start with the primary driving table in FROM",
      "Chain each subsequent table with JOIN ... ON",
      "PostgreSQL's optimizer may reorder INNER JOINs for optimal cost",
      "Keep LEFT JOIN chains as LEFT JOIN (never INNER JOIN onto a LEFT-joined alias)",
    ],
    code: `SELECT
  o.order_id,
  c.full_name AS customer,
  p.name AS product,
  oi.quantity,
  (oi.quantity * oi.unit_price) AS line_total
FROM orders o
INNER JOIN customers c ON o.customer_id = c.customer_id
INNER JOIN order_items oi ON o.order_id = oi.order_id
INNER JOIN products p ON oi.product_id = p.product_id
ORDER BY o.order_id;`,
    expectedOutput: ` order_id |  customer   |  product   | quantity | line_total
----------+-------------+------------+----------+------------
      101 | Aarav Mehta | Mechanical |        1 |     120.00
      101 | Aarav Mehta | USB-C Hub  |        2 |      60.00`,
    codeWalkthrough: [
      "Joins evaluate left-to-right logically, though PostgreSQL's planner reorders `INNER JOIN`s automatically based on statistics.",
      "Once you `LEFT JOIN` table `B`, any subsequent join depending on `B` should also be a `LEFT JOIN`, otherwise unmatched `A` rows are discarded!",
    ],
    practicalUseCases: [
      "Building full order invoice details (`customers → orders → order_items → products`).",
      "RBAC permission checks (`users → user_roles → roles → role_permissions → permissions`).",
    ],
    commonMistakes: [
      "Chaining `FROM A LEFT JOIN B ON ... INNER JOIN C ON B.c_id = C.id` (the `INNER JOIN` silently kills the `LEFT JOIN`!).",
      "Joining two 1:N child tables in one query without pre-aggregating, causing a Cartesian multiplication of totals!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Join `orders`, `customers`, and `stores` to show `order_id`, `customer_name`, and `store_name`.",
        solution: `SELECT o.order_id, c.full_name AS customer_name, s.store_name\nFROM orders o\nJOIN customers c ON o.customer_id = c.customer_id\nJOIN stores s ON o.store_id = s.store_id;`,
      },
      {
        difficulty: "Intermediate",
        question: "Join `students`, `enrollments`, and `courses` using `LEFT JOIN` so students with 0 courses still appear.",
        solution: `SELECT s.name AS student, c.title AS course\nFROM students s\nLEFT JOIN enrollments e ON s.id = e.student_id\nLEFT JOIN courses c ON e.course_id = c.id;`,
      },
      {
        difficulty: "Advanced",
        question: "Fix the fan-out bug: compute each customer's total `order_amount` AND total `support_tickets` without multiplying counts.",
        solution: `WITH ord AS (\n  SELECT customer_id, COALESCE(SUM(total), 0) AS total_spent FROM orders GROUP BY customer_id\n),\ntix AS (\n  SELECT customer_id, COUNT(*) AS ticket_count FROM tickets GROUP BY customer_id\n)\nSELECT c.customer_id, c.full_name, COALESCE(o.total_spent, 0) AS total_spent, COALESCE(t.ticket_count, 0) AS ticket_count\nFROM customers c\nLEFT JOIN ord o ON c.customer_id = o.customer_id\nLEFT JOIN tix t ON c.customer_id = t.customer_id;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why does `SELECT c.id, SUM(o.total), COUNT(t.id) FROM customers c LEFT JOIN orders o ... LEFT JOIN tickets t ...` inflate both numbers?",
        answer:
          "Joining two independent 1:N tables (`orders` and `tickets`) creates a partial Cartesian product per customer (`#orders × #tickets` rows). Aggregate each table separately in a CTE/subquery before joining.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What happens if you follow `LEFT JOIN b` with `INNER JOIN c ON b.c_id = c.id`?",
        answer:
          "For rows where `b` was unmatched (`b.c_id IS NULL`), `b.c_id = c.id` fails, eliminating the row and turning your `LEFT JOIN` into an `INNER JOIN`.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Does the order in which you write `INNER JOIN` tables dictate the physical execution order in PostgreSQL?",
        answer:
          "No—PostgreSQL's query planner automatically explores join permutations and picks the lowest-cost order using table statistics and indexes.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a 3-table join returning `emp_name`, `dept_name`, and `location_city` across `employees → departments → locations`.",
        answer:
          "SELECT e.full_name, d.dept_name, l.city FROM employees e JOIN departments d ON e.dept_id = d.dept_id JOIN locations l ON d.location_id = l.id;",
      },
    ],
  }),

  makeSqlTopic({
    num: 43,
    slug: "union",
    module: MOD,
    title: "UNION",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["set-operators", "union", "deduplication"],
    simpleAnalogy:
      "Whereas `JOIN` glues two tables side-by-side (adding columns), `UNION` stacks two result lists vertically (adding rows) and removes duplicates.",
    interviewPitch:
      "`UNION` vertically stacks the results of two or more `SELECT` queries and removes duplicate rows across the combined set. Both queries must return the exact same number of columns with compatible data types, and column names come from the first `SELECT`.",
    definition:
      "`UNION` is a set operator that combines rows from two or more `SELECT` statements into one deduplicated result set.",
    whyItMatters:
      "Merges similar records from separate tables (like `active_customers` + `archived_customers`, or `customers` + `suppliers` contacts).",
    flowSteps: [
      "Execute SELECT #1 and SELECT #2 (must have same column count & compatible types)",
      "Stack rows vertically",
      "Sort/Hash combined rows to remove all duplicate rows",
      "Apply single final ORDER BY at the very end",
    ],
    code: `SELECT full_name, email, 'Employee' AS source FROM employees
UNION
SELECT full_name, email, 'Contractor' AS source FROM contractors
ORDER BY full_name;`,
    expectedOutput: `  full_name  |      email       |   source
-------------+------------------+------------
 Aarav Mehta | aarav@corp.com   | Employee
 Kabir Sen   | kabir@agency.com | Contractor`,
    codeWalkthrough: [
      "Output column names (`full_name`, `email`, `source`) are inherited exclusively from the first `SELECT`.",
      "Final `ORDER BY` goes at the very bottom (to sort the combined result); to limit/order an individual branch, wrap that branch in parentheses `(SELECT ... LIMIT 5)`.",
    ],
    practicalUseCases: [
      "Building a unified search index across `articles` and `videos`.",
      "Combining historical archive tables with active tables.",
    ],
    commonMistakes: [
      "Having 3 columns in the first `SELECT` and 2 in the second (`ERROR: each UNION query must have the same number of columns`).",
      "Using `UNION` instead of `UNION ALL` when duplicates aren't possible (wasting CPU sorting/deduplicating!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Combine unique `email` addresses from `employees` and `subscribers` using `UNION`.",
        solution: `SELECT email FROM employees\nUNION\nSELECT email FROM subscribers;`,
      },
      {
        difficulty: "Intermediate",
        question: "Combine `(name, email)` from `customers` and `vendors`, adding a literal `type` column (`'Customer'` / `'Vendor'`) and sorting alphabetically by `name`.",
        solution: `SELECT name, email, 'Customer' AS type FROM customers\nUNION\nSELECT name, email, 'Vendor' AS type FROM vendors\nORDER BY name;`,
      },
      {
        difficulty: "Advanced",
        question: "Get the top 2 highest-paid `employees` and top 2 highest-paid `contractors` combined in one `UNION` query.",
        solution: `(SELECT full_name, salary, 'Employee' AS kind FROM employees ORDER BY salary DESC LIMIT 2)\nUNION\n(SELECT full_name, rate * 160 AS salary, 'Contractor' AS kind FROM contractors ORDER BY salary DESC LIMIT 2);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What are the two mandatory rules for combining queries with `UNION`?",
        answer:
          "1) Every `SELECT` must have the exact same number of columns. 2) Corresponding columns must have compatible data types.",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "How is `UNION` fundamentally different from `JOIN`?",
        answer: "`JOIN` combines columns horizontally across related keys; `UNION` appends rows vertically across compatible schemas.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "If query 1 returns `'apple'` as `fruit` and query 2 returns `'orange'` as `item_name`, what is the final column header?",
        answer: "`fruit`—column names always come from the first `SELECT` in the `UNION`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query returning all unique cities from both `customers` and `warehouses`.",
        answer: "SELECT city FROM customers UNION SELECT city FROM warehouses;",
      },
    ],
  }),

  makeSqlTopic({
    num: 44,
    slug: "union-all",
    module: MOD,
    title: "UNION ALL",
    difficulty: "Beginner",
    readTime: "3 min",
    tags: ["set-operators", "union-all", "performance"],
    simpleAnalogy:
      "`UNION` dumps two stacks of cards together, sorts them, and throws away duplicates. `UNION ALL` simply places stack 2 straight under stack 1—no sorting, no checking, instant speed!",
    interviewPitch:
      "`UNION ALL` stacks multiple `SELECT` results vertically **without** removing duplicates. Because it skips the expensive Sort/HashAggregate deduplication pass, `UNION ALL` is significantly faster and should always be your default when rows are already disjoint or duplicates should be kept.",
    definition:
      "`UNION ALL` is a set operator that concatenates all rows from two or more `SELECT` queries, preserving duplicates.",
    whyItMatters:
      "Crucial for high-performance log aggregation, financial transaction streams (where two identical amounts are valid distinct transactions!), and recursive CTEs.",
    flowSteps: [
      "Stream rows from SELECT #1",
      "Immediately stream rows from SELECT #2",
      "Zero sorting or deduplication overhead",
    ],
    code: `-- Combine debit and credit entries (keep identical amounts!)
SELECT tx_date, -amount AS signed_amt, 'Debit' AS kind FROM debits
UNION ALL
SELECT tx_date,  amount AS signed_amt, 'Credit' AS kind FROM credits
ORDER BY tx_date DESC;`,
    expectedOutput: `  tx_date   | signed_amt |  kind
------------+------------+--------
 2026-12-07 |     500.00 | Credit
 2026-12-07 |    -120.00 | Debit`,
    codeWalkthrough: [
      "Notice in financial ledgers: two $50 purchases on the same day are TWO transactions—`UNION` would wrongly delete one!",
      "`UNION ALL` runs in O(N) streaming time; `UNION` incurs O(N log N) sort or O(N) hash memory overhead.",
    ],
    practicalUseCases: [
      "Combining disjoint tables (`orders_2025 UNION ALL orders_2026`).",
      "Recursive CTEs (`WITH RECURSIVE` almost always uses `UNION ALL`).",
    ],
    commonMistakes: [
      "Habitually writing `UNION` on disjoint tables or financial rows, causing both slowness and silent loss of duplicate transactions.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Combine all rows from `jan_orders` and `feb_orders` without deduplicating.",
        solution: `SELECT order_id, amount FROM jan_orders\nUNION ALL\nSELECT order_id, amount FROM feb_orders;`,
      },
      {
        difficulty: "Intermediate",
        question: "Combine `online_sales(amount)` and `store_sales(amount)` using `UNION ALL` and compute the grand total sum.",
        solution: `SELECT SUM(amount) AS grand_total\nFROM (\n  SELECT amount FROM online_sales\n  UNION ALL\n  SELECT amount FROM store_sales\n) combined;`,
      },
      {
        difficulty: "Advanced",
        question: "Unpivot columns `(q1_rev, q2_rev, q3_rev, q4_rev)` from `annual_revenue(year)` into rows `(year, quarter, revenue)` using `UNION ALL`.",
        solution: `SELECT year, 'Q1' AS quarter, q1_rev AS revenue FROM annual_revenue\nUNION ALL\nSELECT year, 'Q2', q2_rev FROM annual_revenue\nUNION ALL\nSELECT year, 'Q3', q3_rev FROM annual_revenue\nUNION ALL\nSELECT year, 'Q4', q4_rev FROM annual_revenue;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `UNION` and `UNION ALL`?",
        answer:
          "`UNION` removes duplicate rows (requiring a sort or hash pass), whereas `UNION ALL` preserves all rows as-is and is significantly faster.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Two tables `mobile_clicks` and `web_clicks` have `'mobile'` and `'web'` tagged in a literal column. Should you combine them with `UNION` or `UNION ALL`?",
        answer:
          "`UNION ALL`! Because the `'mobile'` vs `'web'` tag already guarantees rows are disjoint across branches, `UNION` would waste CPU deduplicating.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why can `UNION` corrupt financial sums?",
        answer:
          "If a customer makes two identical `$50` transactions on the same day and you query `(tx_date, amount)`, `UNION` collapses them into one `$50` row.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Combine `logs_archive` and `logs_current` keeping all records, ordered by `logged_at DESC`.",
        answer: "SELECT * FROM logs_archive UNION ALL SELECT * FROM logs_current ORDER BY logged_at DESC;",
      },
    ],
  }),

  makeSqlTopic({
    num: 45,
    slug: "intersect",
    module: MOD,
    title: "INTERSECT",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["set-operators", "intersect"],
    simpleAnalogy:
      "`INTERSECT` takes two playlists and gives you ONLY the songs that appear on both playlists.",
    interviewPitch:
      "`INTERSECT` returns distinct rows that appear in **both** `SELECT` queries. Unlike `INNER JOIN` on keys, `INTERSECT` treats `NULL`s as equal when matching entire rows (`INTERSECT ALL` preserves duplicate multiplicity).",
    definition:
      "`INTERSECT` is a set operator returning the distinct rows present in the output of both participating `SELECT` queries.",
    whyItMatters:
      "Concise way to find overlapping users, shared tags, or customers active across two different time periods without complex joins.",
    flowSteps: [
      "Evaluate SELECT #1 and SELECT #2 (matching column count/types)",
      "Compare full row tuples (NULL matches NULL!)",
      "Return distinct rows present in BOTH results",
    ],
    code: `-- Customers who ordered in BOTH 2025 and 2026
SELECT customer_id FROM orders WHERE order_date >= '2025-01-01' AND order_date < '2026-01-01'
INTERSECT
SELECT customer_id FROM orders WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01';`,
    expectedOutput: ` customer_id
-------------
           1
           4`,
    codeWalkthrough: [
      "`INTERSECT` deduplicates automatically; `INTERSECT ALL` keeps `min(count_A, count_B)` duplicates.",
      "`INTERSECT` has higher operator precedence than `UNION` and `EXCEPT` in SQL.",
    ],
    practicalUseCases: [
      "Finding repeat buyers across two campaign periods.",
      "Checking whether two tables contain identical common rows.",
    ],
    commonMistakes: [
      "Selecting extra columns (like `order_id`) when you only meant to intersect on `customer_id`—entire rows must match!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find `email`s that exist in both `employees` and `newsletter_subscribers` using `INTERSECT`.",
        solution: `SELECT email FROM employees\nINTERSECT\nSELECT email FROM newsletter_subscribers;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find `product_id`s ordered by BOTH `customer_id = 1` and `customer_id = 2`.",
        solution: `SELECT product_id FROM order_items oi JOIN orders o ON oi.order_id = o.order_id WHERE o.customer_id = 1\nINTERSECT\nSELECT product_id FROM order_items oi JOIN orders o ON oi.order_id = o.order_id WHERE o.customer_id = 2;`,
      },
      {
        difficulty: "Advanced",
        question: "Compare `INTERSECT` vs `INNER JOIN` when finding matching `(name, dept)` pairs that may contain `NULL`s in `dept`.",
        solution: `SELECT name, dept FROM team_a\nINTERSECT\nSELECT name, dept FROM team_b; -- Matches NULL = NULL cleanly`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does the `INTERSECT` operator return?",
        answer: "Only the distinct rows that exist in both the first and second query results.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "How does `INTERSECT` handle `NULL` values compared to `INNER JOIN`?",
        answer:
          "`INNER JOIN` (`a.col = b.col`) treats `NULL = NULL` as `UNKNOWN` and drops `NULL` rows. Set operators like `INTERSECT` treat `NULL` as matching `NULL`!",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Which has higher operator precedence in PostgreSQL: `UNION` or `INTERSECT`?",
        answer: "`INTERSECT` binds tighter than `UNION` and `EXCEPT` (similar to multiplication before addition). Use parentheses when mixing them.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write an `INTERSECT` query to find students enrolled in both `course_id = 10` and `course_id = 20`.",
        answer: "SELECT student_id FROM enrollments WHERE course_id = 10 INTERSECT SELECT student_id FROM enrollments WHERE course_id = 20;",
      },
    ],
  }),

  makeSqlTopic({
    num: 46,
    slug: "except",
    module: MOD,
    title: "EXCEPT",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["set-operators", "except", "diff"],
    simpleAnalogy:
      "`A EXCEPT B` takes list A and crosses out every item that also appears on list B—leaving only what is uniquely in A.",
    interviewPitch:
      "`EXCEPT` (called `MINUS` in Oracle) returns distinct rows from the first `SELECT` that do **not** appear in the second `SELECT`. Like `INTERSECT`, it is NULL-safe (matches `NULL` to `NULL`) and great for comparing two datasets or finding missing records.",
    definition:
      "`EXCEPT` is a set-difference operator returning distinct rows present in the left query that are absent from the right query.",
    whyItMatters:
      "Clean, bug-free way to diff tables during data migrations or find entities from set A missing in set B.",
    flowSteps: [
      "Evaluate Query A and Query B",
      "Remove any row in A that matches a row in B (NULL matches NULL)",
      "Deduplicate remaining rows (unless `EXCEPT ALL` is used)",
    ],
    code: `-- Customers who ordered in 2025 but NOT in 2026 (churned)
SELECT customer_id FROM orders WHERE order_date >= '2025-01-01' AND order_date < '2026-01-01'
EXCEPT
SELECT customer_id FROM orders WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01';`,
    expectedOutput: ` customer_id
-------------
           2
           5`,
    codeWalkthrough: [
      "Order matters! `A EXCEPT B` is NOT the same as `B EXCEPT A`.",
      "To verify two tables `t1` and `t2` have the exact same rows: check `(TABLE t1 EXCEPT TABLE t2) UNION ALL (TABLE t2 EXCEPT TABLE t1)` returns 0 rows!",
    ],
    practicalUseCases: [
      "Finding churned customers (active last month `EXCEPT` active this month).",
      "Verifying zero data loss after migrating rows between old and new tables.",
    ],
    commonMistakes: [
      "Typing `MINUS` in PostgreSQL (Oracle uses `MINUS`; PostgreSQL and ANSI SQL use `EXCEPT`).",
      "Forgetting that `EXCEPT` deduplicates rows from A unless `EXCEPT ALL` is used.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all `customer_id`s from `customers` that do not appear in `orders` using `EXCEPT`.",
        solution: `SELECT customer_id FROM customers\nEXCEPT\nSELECT customer_id FROM orders;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find products that were ordered in Q1 2026 (`Jan-Mar`) but never ordered in Q2 2026 (`Apr-Jun`).",
        solution: `SELECT oi.product_id FROM order_items oi JOIN orders o ON oi.order_id = o.order_id\nWHERE o.order_date >= '2026-01-01' AND o.order_date < '2026-04-01'\nEXCEPT\nSELECT oi.product_id FROM order_items oi JOIN orders o ON oi.order_id = o.order_id\nWHERE o.order_date >= '2026-04-01' AND o.order_date < '2026-07-01';`,
      },
      {
        difficulty: "Advanced",
        question: "Write a symmetric diff query using `EXCEPT` to show all rows that differ between `staging_users(id, email)` and `prod_users(id, email)`.",
        solution: `(SELECT id, email, 'only_in_staging' AS diff FROM staging_users EXCEPT SELECT id, email, 'only_in_staging' FROM prod_users)\nUNION ALL\n(SELECT id, email, 'only_in_prod' AS diff FROM prod_users EXCEPT SELECT id, email, 'only_in_prod' FROM staging_users);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `Query1 EXCEPT Query2` return?",
        answer: "All distinct rows returned by `Query1` that are NOT returned by `Query2`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare `EXCEPT` vs. `NOT IN` vs. `NOT EXISTS`.",
        answer:
          "`EXCEPT` compares entire row tuples, automatically deduplicates, and treats `NULL = NULL` as equal. `NOT IN` breaks completely if `NULL` appears in the subquery. `NOT EXISTS` checks correlation predicates without deduplicating the outer table.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You migrated `old_orders` to `new_orders` and want a single PostgreSQL query to confirm every row matches identically (including duplicates).",
        answer:
          "Use `(TABLE old_orders EXCEPT ALL TABLE new_orders) UNION ALL (TABLE new_orders EXCEPT ALL TABLE old_orders);` — if 0 rows return, both tables are identical!",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query finding `user_id`s in `signups` that are missing from `verified_users` using `EXCEPT`.",
        answer: "SELECT user_id FROM signups EXCEPT SELECT user_id FROM verified_users;",
      },
    ],
  }),
];
