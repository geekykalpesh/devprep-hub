import { makeSqlTopic } from "./helper.js";

const MOD = "7. Database Design";

export const sqlModule07DatabaseDesign = [
  makeSqlTopic({
    num: 80,
    slug: "database-normalization",
    module: MOD,
    title: "Database Normalization",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["design", "normalization", "anomalies"],
    simpleAnalogy:
      "Normalization is organizing your closet so winter coats aren't stuffed into 5 different drawers: every fact lives in ONE authoritative place so updating it never leaves stale copies behind.",
    interviewPitch:
      "Database Normalization is the systematic process of structuring relational tables to eliminate redundant data and prevent **Insertion, Update, and Deletion anomalies**. We progress through normal forms (1NF → 2NF → 3NF → BCNF) to keep every fact stored once, trading slightly more `JOIN`s for rock-solid write integrity.",
    definition:
      "Database Normalization is a schema design methodology that decomposes large redundant tables into smaller, well-connected tables governed by functional dependencies.",
    whyItMatters:
      "Prevents inconsistent data where a customer's city is updated in one order row but remains outdated in ten older rows.",
    flowSteps: [
      "Spot repeating groups or multi-value cells -> Fix with 1NF",
      "Spot columns depending on only part of a composite key -> Fix with 2NF",
      "Spot non-key columns depending on other non-key columns -> Fix with 3NF",
      "Verify every determinant is a candidate key -> BCNF",
    ],
    code: `-- BAD (Unnormalized): customer_name & city repeated on every order!
-- GOOD (Normalized 3NF):
CREATE TABLE customers (
  customer_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name TEXT NOT NULL,
  city TEXT NOT NULL
);

CREATE TABLE orders (
  order_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES customers(customer_id),
  order_date DATE NOT NULL
);`,
    expectedOutput: `CREATE TABLE
CREATE TABLE`,
    codeWalkthrough: [
      "If Aarav moves from Delhi to Bengaluru, we update 1 row in `customers` instead of 500 rows in `orders` (eliminates **Update Anomaly**).",
      "We can add a new customer before they place an order (eliminates **Insertion Anomaly**), and deleting their last order doesn't erase their profile (eliminates **Deletion Anomaly**).",
    ],
    practicalUseCases: [
      "OLTP application schemas (e-commerce, banking, SaaS multi-tenant backends).",
      "Eliminating contradictory duplicate data across tables.",
    ],
    commonMistakes: [
      "Over-normalizing to 5NF/6NF for simple apps, forcing 10-way joins on every simple page load.",
      "Under-normalizing by storing comma-separated tags (`'react,sql,node'`) in one `TEXT` column.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Identify the three data anomalies that normalization eliminates.",
        solution: `-- 1. Insertion Anomaly (cannot add entity without unrelated data)\n-- 2. Update Anomaly (updating 1 fact requires updating many duplicate rows)\n-- 3. Deletion Anomaly (deleting one record accidentally wipes another entity's info)`,
      },
      {
        difficulty: "Intermediate",
        question: "Normalize `orders_flat(order_id, cust_name, cust_email, prod_name, prod_price, qty)` into 3NF tables.",
        solution: `CREATE TABLE customers (id INT PRIMARY KEY, name TEXT, email TEXT UNIQUE);\nCREATE TABLE products (id INT PRIMARY KEY, name TEXT, price NUMERIC(10,2));\nCREATE TABLE orders (id INT PRIMARY KEY, customer_id INT REFERENCES customers(id));\nCREATE TABLE order_items (order_id INT REFERENCES orders(id), product_id INT REFERENCES products(id), qty INT, PRIMARY KEY (order_id, product_id));`,
      },
      {
        difficulty: "Advanced",
        question: "Explain why storing `unit_price_at_purchase` inside `order_items` alongside `products.price` is NOT redundant normalization breakage.",
        solution: `-- products.price is the CURRENT catalog price; order_items.unit_price is a historical snapshot at checkout time so future price changes don't rewrite past invoices!`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What are Insertion, Update, and Deletion anomalies?",
        answer:
          "Insertion: inability to store an entity without unrelated attributes (e.g. can't add a new course until a student enrolls). Update: changing one fact requires editing multiple rows, risking partial inconsistency. Deletion: deleting a row unintentionally destroys unrelated facts.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "When should you intentionally store a copy of `products.price` inside `order_items`?",
        answer:
          "Whenever historical snapshots matter! `order_items.unit_price` records the exact price paid at checkout time—it is functionally dependent on the order line, not the current catalog price.",
      },
      {
        difficulty: "Beginner",
        category: "Scenario",
        question: "What normal form do most production OLTP PostgreSQL applications aim for?",
        answer: "Third Normal Form (3NF) or Boyce-Codd Normal Form (BCNF).",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write normalized DDL for `employees` and `departments` instead of repeating `dept_location` on every employee row.",
        answer:
          "CREATE TABLE departments (dept_id INT PRIMARY KEY, name TEXT, location TEXT); CREATE TABLE employees (emp_id INT PRIMARY KEY, name TEXT, dept_id INT REFERENCES departments(dept_id));",
      },
    ],
  }),

  makeSqlTopic({
    num: 81,
    slug: "1nf-2nf-3nf-bcnf",
    module: MOD,
    title: "1NF, 2NF, 3NF, BCNF",
    difficulty: "Intermediate",
    readTime: "6 min",
    tags: ["design", "1nf", "2nf", "3nf", "bcnf"],
    simpleAnalogy:
      "The 4 rules in plain English: **1NF** = 1 atomic value per cell; **2NF** = depend on the *whole* key; **3NF** = depend on *nothing but* the key; **BCNF** = *every* determinant is a candidate key.",
    interviewPitch:
      "Memorize the famous oath: 'Every non-key attribute must depend on **the key (1NF)**, **the whole key (2NF)**, and **nothing but the key (3NF)**, so help me Codd (**BCNF**).' Practically: 1NF removes multi-valued cells, 2NF removes partial dependencies on composite keys, 3NF removes transitive dependencies (`A → B → C`), and BCNF closes remaining candidate-key overlap edge cases.",
    definition:
      "Progressive normalization levels: 1NF (atomic values), 2NF (no partial dependency), 3NF (no transitive dependency), and BCNF (every non-trivial determinant is a superkey).",
    whyItMatters:
      "Helps you spot schema flaws immediately during system design interviews and database code reviews.",
    flowSteps: [
      "1NF: Atomic columns, no repeating groups/CSV lists",
      "2NF: 1NF + every non-key col depends on the ENTIRE composite PK",
      "3NF: 2NF + no non-key col depends on another non-key col (A -> B -> C)",
      "BCNF: 3NF + for every X -> Y, X must be a superkey",
    ],
    code: `-- Violates 1NF: phones = '9811..., 9822...' -> Fix: separate user_phones table
-- Violates 2NF: enrollment(student_id, course_id, course_title) -> course_title depends only on course_id!
-- Violates 3NF: employees(emp_id, dept_id, dept_name) -> dept_name depends on dept_id!

-- Clean 3NF / BCNF tables:
CREATE TABLE departments (dept_id INT PRIMARY KEY, dept_name TEXT NOT NULL);
CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  full_name TEXT NOT NULL,
  dept_id INT NOT NULL REFERENCES departments(dept_id)
);`,
    expectedOutput: `CREATE TABLE
CREATE TABLE`,
    codeWalkthrough: [
      "Single-column PK tables already in 1NF automatically satisfy 2NF (partial dependencies only happen with composite PKs!).",
      "3NF removes transitive dependencies like `emp_id → dept_id → dept_name` by moving `dept_name` to `departments`.",
    ],
    practicalUseCases: [
      "Passing database design rounds cleanly by decomposing raw CSV tables to 3NF step by step.",
    ],
    commonMistakes: [
      "Thinking a table with a single-column PK can violate 2NF (impossible—partial dependency requires a composite key!).",
      "Confusing 2NF (partial dependency) with 3NF (transitive dependency).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Fix this 1NF violation: `users(id, name, skills TEXT)` storing `'SQL,React,Node'`.",
        solution: `CREATE TABLE users (id INT PRIMARY KEY, name TEXT);\nCREATE TABLE user_skills (user_id INT REFERENCES users(id), skill TEXT, PRIMARY KEY (user_id, skill));`,
      },
      {
        difficulty: "Intermediate",
        question: "Fix this 2NF violation: `order_items(order_id, product_id, product_name, qty)` with PK `(order_id, product_id)`.",
        solution: `CREATE TABLE products (product_id INT PRIMARY KEY, product_name TEXT);\nCREATE TABLE order_items (order_id INT, product_id INT REFERENCES products(product_id), qty INT, PRIMARY KEY (order_id, product_id));`,
      },
      {
        difficulty: "Advanced",
        question: "Fix this 3NF violation: `invoices(inv_id, zip_code, city, state)` where `zip_code → (city, state)`.",
        solution: `CREATE TABLE postal_codes (zip_code TEXT PRIMARY KEY, city TEXT, state TEXT);\nCREATE TABLE invoices (inv_id INT PRIMARY KEY, zip_code TEXT REFERENCES postal_codes(zip_code));`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the exact difference between 2NF and 3NF?",
        answer:
          "2NF removes *partial dependencies* (a non-key column depending on only part of a composite Primary Key). 3NF removes *transitive dependencies* (a non-key column depending on another non-key column).",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "How is BCNF (Boyce-Codd Normal Form) stricter than 3NF?",
        answer:
          "3NF allows a dependency `X → Y` if `Y` is a prime attribute (part of a candidate key). BCNF requires that for EVERY non-trivial functional dependency `X → Y`, `X` must be a superkey.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Does a PostgreSQL `TEXT[]` array column or `JSONB` column technically break 1NF?",
        answer:
          "Strictly speaking, storing multiple values in one cell breaks classic 1NF atomicity—so use relational tables for core entities you join/constrain, and reserve `JSONB`/`TEXT[]` for unstructured metadata or tags.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Decompose `students(student_id, dorm_id, dorm_fee)` into 3NF.",
        answer:
          "CREATE TABLE dorms (dorm_id INT PRIMARY KEY, dorm_fee NUMERIC); CREATE TABLE students (student_id INT PRIMARY KEY, dorm_id INT REFERENCES dorms(dorm_id));",
      },
    ],
  }),

  makeSqlTopic({
    num: 82,
    slug: "denormalization",
    module: MOD,
    title: "Denormalization",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["design", "denormalization", "read-performance", "olap"],
    simpleAnalogy:
      "Normalization stores 'likes' in a separate `post_likes` table so every count is exact. Denormalization keeps a `likes_count` column directly on `posts` so loading a social feed doesn't have to count 10 million rows every time!",
    interviewPitch:
      "Denormalization is the intentional introduction of controlled redundancy (pre-computed counters, flattened reporting tables, materialized views) to accelerate read-heavy queries by eliminating expensive `JOIN`s or aggregations—at the cost of extra write/sync complexity.",
    definition:
      "Denormalization selectively relaxes 3NF rules by duplicating or pre-aggregating data to optimize read throughput and query latency.",
    whyItMatters:
      "Real high-scale systems balance normalization (for write correctness) with targeted denormalization (for fast reads and analytics).",
    flowSteps: [
      "Start normalized (3NF) first to guarantee integrity",
      "Profile slow read queries using EXPLAIN ANALYZE",
      "Introduce controlled redundancy (counter cache, Materialized View, or summary table)",
      "Keep redundant data in sync via transactions, triggers, or background jobs",
    ],
    code: `-- Controlled denormalization: cached reply_count on posts
ALTER TABLE posts ADD COLUMN reply_count INT NOT NULL DEFAULT 0;

-- Atomically increment inside the same transaction as inserting a reply
BEGIN;
INSERT INTO comments (post_id, user_id, body) VALUES (42, 7, 'Great guide!');
UPDATE posts SET reply_count = reply_count + 1 WHERE id = 42;
COMMIT;`,
    expectedOutput: `ALTER TABLE
BEGIN
INSERT 0 1
UPDATE 1
COMMIT`,
    codeWalkthrough: [
      "Always normalize FIRST, then denormalize ONLY measured bottlenecks.",
      "Update counter caches inside the same transaction (or periodically rebuild via Materialized Views / triggers) so they don't drift.",
    ],
    practicalUseCases: [
      "Social feed counters (`likes_count`, `followers_count`) on high-traffic feeds.",
      "OLAP Star/Snowflake schema fact & dimension tables in analytics warehouses.",
    ],
    commonMistakes: [
      "Denormalizing prematurely everywhere before measuring actual query latency.",
      "Updating a denormalized copy without a transaction or sync mechanism, causing permanent data drift.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Add a `total_spent NUMERIC(12,2) NOT NULL DEFAULT 0` summary column to `customers`.",
        solution: `ALTER TABLE customers ADD COLUMN total_spent NUMERIC(12, 2) NOT NULL DEFAULT 0;`,
      },
      {
        difficulty: "Intermediate",
        question: "Write a reconciliation query to recompute `customers.total_spent` accurately from `orders`.",
        solution: `UPDATE customers c\nSET total_spent = COALESCE((\n  SELECT SUM(o.total) FROM orders o WHERE o.customer_id = c.customer_id AND o.status = 'paid'\n), 0);`,
      },
      {
        difficulty: "Advanced",
        question: "Write a PostgreSQL Generated Column (`GENERATED ALWAYS AS ... STORED`) on `order_items(quantity, unit_price)` to store precomputed `line_total` automatically.",
        solution: `ALTER TABLE order_items\nADD COLUMN line_total NUMERIC(12, 2) GENERATED ALWAYS AS (quantity * unit_price) STORED;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "Compare Normalization (OLTP) vs. Denormalization (OLAP / Read Scaling).",
        answer:
          "Normalization minimizes redundancy, maximizes write integrity, and speeds up inserts/updates (ideal for OLTP). Denormalization adds controlled redundancy to avoid multi-table joins and speed up reads (ideal for OLAP/dashboards/feeds).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Your `posts` feed shows 20 posts per page, and running `COUNT(*)` on `post_likes` (50M rows) for every post makes the feed slow. How do you optimize it?",
        answer:
          "Denormalize by caching `likes_count` on `posts` (updated atomically in transactions or via trigger/queue), or use a Materialized View / Redis counter.",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "What PostgreSQL feature lets you keep a redundant computed expression column automatically in sync without triggers?",
        answer: "Stored Generated Columns (`col TYPE GENERATED ALWAYS AS (expr) STORED`), available since PostgreSQL 12.",
      },
      {
        difficulty: "Beginner",
        category: "Scenario",
        question: "What is the biggest risk of denormalization?",
        answer: "Write amplification and data inconsistency (stale redundant copies if one update path forgets to sync the denormalized column).",
      },
    ],
  }),

  makeSqlTopic({
    num: 83,
    slug: "one-to-one-relationship",
    module: MOD,
    title: "One-to-One Relationship",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["design", "relationships", "one-to-one"],
    simpleAnalogy:
      "A 1:1 relationship is a Citizen and their Passport: one person holds at most one active passport, and one passport belongs to strictly one person.",
    interviewPitch:
      "In a One-to-One (`1:1`) relationship, each row in Table A maps to at most one row in Table B and vice versa. In SQL, you enforce 1:1 by placing a `FOREIGN KEY` **plus a `UNIQUE` constraint** (or shared Primary Key) on the child table—useful for isolating sensitive PII, wide blobs, or optional sub-profiles.",
    definition:
      "A One-to-One (`1:1`) relationship enforces that at most one row in Table B can reference any given row in Table A.",
    whyItMatters:
      "Keeps hot core tables narrow and fast by splitting out rarely accessed wide columns, heavy text/blobs, or restricted PII.",
    flowSteps: [
      "Create Parent table A with Primary Key `id`",
      "Create Child table B with `a_id REFERENCES A(id)`",
      "Enforce 1:1 using `UNIQUE` on `a_id` (or make `a_id` the Primary Key of B!)",
    ],
    code: `CREATE TABLE users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT UNIQUE NOT NULL
);

-- Shared PK enforces strict 1:1 without needing an extra surrogate ID!
CREATE TABLE user_profiles (
  user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  bio TEXT,
  avatar_url TEXT,
  tax_id_encrypted BYTEA
);`,
    expectedOutput: `CREATE TABLE
CREATE TABLE`,
    codeWalkthrough: [
      "Making `user_id` BOTH the `PRIMARY KEY` and `FOREIGN KEY` guarantees `UNIQUE + NOT NULL` in one column!",
      "Without `UNIQUE`, a Foreign Key defaults to `1:N` (One-to-Many).",
    ],
    practicalUseCases: [
      "Vertical partitioning: keeping `users` lean (for auth) while moving large `bio`/`preferences` to `user_profiles`.",
      "Security isolation: storing encrypted KYC/SSN data in a restricted table with stricter `GRANT` permissions.",
    ],
    commonMistakes: [
      "Forgetting `UNIQUE` on the Foreign Key column—which accidentally creates a `1:N` relationship instead of `1:1`!",
      "Splitting tables into `1:1` needlessly when the columns are small and always queried together.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a `1:1` `employee_passports` table referencing `employees(emp_id)` using a shared Primary Key.",
        solution: `CREATE TABLE employee_passports (\n  emp_id INT PRIMARY KEY REFERENCES employees(emp_id) ON DELETE CASCADE,\n  passport_number TEXT UNIQUE NOT NULL,\n  expires_at DATE NOT NULL\n);`,
      },
      {
        difficulty: "Intermediate",
        question: "Create a `1:1` `user_settings(id, user_id, dark_mode)` using an independent PK `id` and a `UNIQUE` Foreign Key `user_id`.",
        solution: `CREATE TABLE user_settings (\n  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  user_id BIGINT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,\n  dark_mode BOOLEAN NOT NULL DEFAULT FALSE\n);`,
      },
      {
        difficulty: "Advanced",
        question: "Write an `INSERT` + `ON CONFLICT` upsert into `user_profiles` for `user_id = 1`.",
        solution: `INSERT INTO user_profiles (user_id, bio)\nVALUES (1, 'PostgreSQL enthusiast')\nON CONFLICT (user_id)\nDO UPDATE SET bio = EXCLUDED.bio;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "How is a `1:1` relationship physically enforced in SQL differently from a `1:N` relationship?",
        answer: "By adding a `UNIQUE` constraint (or using a shared `PRIMARY KEY`) on the Foreign Key column in the child table.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "If two tables have a `1:1` relationship, why wouldn't you just merge all columns into one table?",
        answer:
          "Splitting is beneficial for vertical partitioning (keeping wide/rarely read `TEXT`/`BYTEA` fields out of the hot table), optional sub-entities (avoiding dozens of `NULL` columns), or stricter column-level access control.",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "Compare Shared PK (`user_id PK + FK`) vs. Surrogate PK + Unique FK (`id PK, user_id UNIQUE FK`).",
        answer:
          "Shared PK saves a column and an extra index; Surrogate PK + Unique FK allows the relationship to become optional/nullable or later evolve into `1:N` simply by dropping `UNIQUE`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query fetching all users alongside their `bio` even if they haven't created a `user_profiles` row yet.",
        answer: "SELECT u.id, u.email, p.bio FROM users u LEFT JOIN user_profiles p ON u.id = p.user_id;",
      },
    ],
  }),

  makeSqlTopic({
    num: 84,
    slug: "one-to-many-relationship",
    module: MOD,
    title: "One-to-Many Relationship",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["design", "relationships", "one-to-many"],
    simpleAnalogy:
      "A `1:N` relationship is a Mother and her Children: one department can have 50 employees, and each employee belongs to one department.",
    interviewPitch:
      "One-to-Many (`1:N`) is the workhorse relationship of relational databases. The 'Many' (child) table holds a non-unique `FOREIGN KEY` pointing to the 'One' (parent) table's `PRIMARY KEY`—and in PostgreSQL you should always add an index on that child Foreign Key column.",
    definition:
      "A One-to-Many (`1:N`) relationship allows a single row in Table A (parent) to be referenced by zero, one, or many rows in Table B (child).",
    whyItMatters:
      "Models 80% of real-world domain links: Customer → Orders, Blog Post → Comments, Department → Employees.",
    flowSteps: [
      "Parent table ('One') defines Primary Key",
      "Child table ('Many') adds Foreign Key referencing parent PK (without UNIQUE)",
      "Index the child FK column in PostgreSQL for fast joins & deletes",
    ],
    code: `CREATE TABLE blogs (
  blog_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL
);

CREATE TABLE blog_comments (
  comment_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  blog_id BIGINT NOT NULL REFERENCES blogs(blog_id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_blog_comments_blog_id ON blog_comments (blog_id);`,
    expectedOutput: `CREATE TABLE
CREATE TABLE
CREATE INDEX`,
    codeWalkthrough: [
      "From `blogs` → `blog_comments` it is `1:N`; viewed backwards from `blog_comments` → `blogs` it is `N:1` (Many-to-One).",
      "Indexing `blog_comments(blog_id)` makes loading all comments for a blog post instantaneous.",
    ],
    practicalUseCases: [
      "Customers → Orders, Users → Addresses, Categories → Products.",
      "Self-referencing `1:N` trees (`employees.manager_id → employees.emp_id`).",
    ],
    commonMistakes: [
      "Creating columns `phone1, phone2, phone3` on `users` instead of a `1:N` `user_phones` table.",
      "Forgetting to index the Foreign Key column on the 'Many' side.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create `artists(id, name)` and `albums(id, title, artist_id)` in a `1:N` relationship with an index on `artist_id`.",
        solution: `CREATE TABLE artists (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name TEXT NOT NULL);\nCREATE TABLE albums (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, title TEXT NOT NULL, artist_id INT NOT NULL REFERENCES artists(id));\nCREATE INDEX idx_albums_artist_id ON albums (artist_id);`,
      },
      {
        difficulty: "Intermediate",
        question: "List every `artist` and their album count (including artists with 0 albums) using `LEFT JOIN`.",
        solution: `SELECT a.name, COUNT(al.id) AS album_count\nFROM artists a\nLEFT JOIN albums al ON a.id = al.artist_id\nGROUP BY a.id, a.name;`,
      },
      {
        difficulty: "Advanced",
        question: "Fetch each `blog_id`, `title`, and the latest comment `body` per blog using `LATERAL` join or `DISTINCT ON`.",
        solution: `SELECT b.blog_id, b.title, c.body AS latest_comment\nFROM blogs b\nLEFT JOIN LATERAL (\n  SELECT body FROM blog_comments\n  WHERE blog_id = b.blog_id\n  ORDER BY created_at DESC LIMIT 1\n) c ON TRUE;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "In a `1:N` relationship between `Customers` and `Orders`, which table stores the Foreign Key?",
        answer: "The 'Many' side (`Orders`) stores `customer_id` referencing `Customers(customer_id)`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why is `phone1, phone2, phone3` in a `users` table an anti-pattern compared to a `1:N` `user_phones` table?",
        answer:
          "Fixed columns waste space when users have 1 phone, break as soon as someone needs a 4th phone, and force ugly `WHERE phone1 = $1 OR phone2 = $1 OR phone3 = $1` queries.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare fetching the latest comment per blog using `LEFT JOIN LATERAL (... LIMIT 1)` vs. `ROW_NUMBER()`.",
        answer:
          "`LATERAL` + `LIMIT 1` leverages an index on `(blog_id, created_at DESC)` directly per blog (great when selecting a small set of blogs), whereas `ROW_NUMBER()` scans all comments once (often better for whole-table reports).",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to find all `artists` who have published at least 5 `albums`.",
        answer:
          "SELECT a.id, a.name, COUNT(al.id) AS total FROM artists a JOIN albums al ON a.id = al.artist_id GROUP BY a.id, a.name HAVING COUNT(al.id) >= 5;",
      },
    ],
  }),

  makeSqlTopic({
    num: 85,
    slug: "many-to-many-relationship",
    module: MOD,
    title: "Many-to-Many Relationship",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["design", "relationships", "many-to-many"],
    simpleAnalogy:
      "A Student can enroll in many Courses, and a Course can contain many Students—neither table can hold a single Foreign Key, so they meet in the middle via an `enrollments` sign-up sheet!",
    interviewPitch:
      "Relational databases cannot directly express a Many-to-Many (`M:N`) link with just two tables. Instead, an `M:N` relationship is decomposed into **two `1:N` relationships** bridged by an associative (junction) table holding Foreign Keys to both parent tables.",
    definition:
      "A Many-to-Many (`M:N`) relationship occurs when multiple rows in Table A can associate with multiple rows in Table B, implemented via a third junction table.",
    whyItMatters:
      "Models crucial domain patterns cleanly: Users ↔ Roles, Products ↔ Orders, Doctors ↔ Patients, Articles ↔ Tags.",
    flowSteps: [
      "Create Table A (e.g. `products`) and Table B (e.g. `tags`)",
      "Create Junction Table `product_tags(product_id, tag_id)`",
      "Add Foreign Keys from Junction Table to both A and B",
      "Enforce Composite PK `(product_id, tag_id)` + secondary index on `(tag_id)`",
    ],
    code: `CREATE TABLE articles (
  article_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL
);

CREATE TABLE tags (
  tag_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT UNIQUE NOT NULL
);

CREATE TABLE article_tags (
  article_id BIGINT REFERENCES articles(article_id) ON DELETE CASCADE,
  tag_id INT REFERENCES tags(tag_id) ON DELETE CASCADE,
  PRIMARY KEY (article_id, tag_id)
);`,
    expectedOutput: `CREATE TABLE
CREATE TABLE
CREATE TABLE`,
    codeWalkthrough: [
      "Joining `articles ↔ article_tags ↔ tags` connects articles to their tags in both directions.",
      "Adding `ON DELETE CASCADE` on both FKs means deleting an article or tag cleanly removes its links automatically.",
    ],
    practicalUseCases: [
      "RBAC (`users ↔ user_roles ↔ roles`).",
      "Tagging (`posts ↔ post_tags ↔ tags`).",
      "E-commerce baskets (`orders ↔ order_items ↔ products`).",
    ],
    commonMistakes: [
      "Trying to store `tag_ids INT[]` instead of a junction table when you need referential integrity (`ON DELETE CASCADE`) and bidirectional indexed queries.",
      "Omitting `PRIMARY KEY (a_id, b_id)` or `UNIQUE (a_id, b_id)`, allowing duplicate associations.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Query all tag names for `article_id = 1` across `articles`, `article_tags`, and `tags`.",
        solution: `SELECT t.name\nFROM tags t\nJOIN article_tags at ON t.tag_id = at.tag_id\nWHERE at.article_id = 1;`,
      },
      {
        difficulty: "Intermediate",
        question: "List each `article_id`, `title`, and a comma-separated list of its tags using PostgreSQL's `STRING_AGG`.",
        solution: `SELECT a.article_id, a.title, COALESCE(STRING_AGG(t.name, ', ' ORDER BY t.name), '') AS tags\nFROM articles a\nLEFT JOIN article_tags at ON a.article_id = at.article_id\nLEFT JOIN tags t ON at.tag_id = t.tag_id\nGROUP BY a.article_id, a.title;`,
      },
      {
        difficulty: "Advanced",
        question: "Find `article_id`s that have BOTH the `'postgresql'` AND `'indexing'` tags!",
        solution: `SELECT at.article_id\nFROM article_tags at\nJOIN tags t ON at.tag_id = t.tag_id\nWHERE t.name IN ('postgresql', 'indexing')\nGROUP BY at.article_id\nHAVING COUNT(DISTINCT t.name) = 2;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "How is a Many-to-Many (`M:N`) relationship implemented in PostgreSQL?",
        answer: "By introducing a third junction (bridge) table containing Foreign Keys to both tables, splitting the `M:N` link into two `1:N` relationships.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "How do you find items in an `M:N` relationship that match ALL tags in a list (e.g., both `'sql'` and `'react'`)?",
        answer:
          "Filter `WHERE t.name IN ('sql', 'react')`, `GROUP BY item_id`, and assert `HAVING COUNT(DISTINCT t.name) = 2`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "In an `M:N` social graph (`followers(follower_id, following_id)`), what extra constraint prevents a user from following themselves?",
        answer: "`CHECK (follower_id <> following_id)` alongside `PRIMARY KEY (follower_id, following_id)`.",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "Can a junction table store its own columns beyond the two Foreign Keys?",
        answer: "Yes! For example, `enrollments` often stores `enrolled_at`, `grade`, or `role`, and `order_items` stores `quantity` and `unit_price`.",
      },
    ],
  }),

  makeSqlTopic({
    num: 86,
    slug: "junction-tables",
    module: MOD,
    title: "Junction Tables",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["design", "junction-table", "associative-entity"],
    simpleAnalogy:
      "A Junction Table is the wedding certificate connecting two people—and it can hold extra details about that relationship, like `wedding_date` or `quantity` in an order!",
    interviewPitch:
      "A Junction (Bridge / Associative) Table resolves `M:N` relationships between two tables and often evolves into a first-class entity holding relationship attributes (like `quantity`, `unit_price`, `assigned_at`, or `role`). Always index the trailing FK column in addition to the `(col1, col2)` composite PK.",
    definition:
      "A Junction Table (also called bridge, link, or associative table) stores paired Foreign Keys linking two tables in a Many-to-Many relationship, optionally with relationship metadata.",
    whyItMatters:
      "Properly designing junction tables (with bidirectional indexes and relationship attributes) avoids future schema rewrites.",
    flowSteps: [
      "Name clearly (e.g. `order_items`, `enrollments`, `user_roles`)",
      "Add FKs to both sides with appropriate ON DELETE rules",
      "Choose Composite PK `(a_id, b_id)` OR surrogate `id` + `UNIQUE(a_id, b_id)`",
      "Create reverse index on `(b_id)` for fast reverse queries",
    ],
    code: `CREATE TABLE order_items (
  order_id BIGINT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  PRIMARY KEY (order_id, product_id)
);

-- PK covers lookups by order_id; index product_id for reverse lookups!
CREATE INDEX idx_order_items_product_id ON order_items (product_id);`,
    expectedOutput: `CREATE TABLE
CREATE INDEX`,
    codeWalkthrough: [
      "Notice `ON DELETE CASCADE` on `order_id` (delete an order -> clean up its line items), but `ON DELETE RESTRICT` on `product_id` (don't allow deleting a product that's already on customer orders!).",
      "Composite PK `(order_id, product_id)` handles `WHERE order_id = ?`, while `idx_order_items_product_id` handles `WHERE product_id = ?`.",
    ],
    practicalUseCases: [
      "`order_items` holding `quantity` and snapshot `unit_price`.",
      "`project_members` holding `role` (`'owner'`, `'editor'`, `'viewer'`) and `joined_at`.",
    ],
    commonMistakes: [
      "Only indexing `(a_id, b_id)` via Primary Key and forgetting a second index on `(b_id)`.",
      "Using `ON DELETE CASCADE` on `product_id` in `order_items`, accidentally wiping historical invoice lines when a product is discontinued!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a `user_roles(user_id, role_id, granted_at)` junction table with composite PK and `ON DELETE CASCADE`.",
        solution: `CREATE TABLE user_roles (\n  user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,\n  role_id INT REFERENCES roles(id) ON DELETE CASCADE,\n  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n  PRIMARY KEY (user_id, role_id)\n);`,
      },
      {
        difficulty: "Intermediate",
        question: "Query `order_items` + `products` to calculate the total revenue generated by each product.",
        solution: `SELECT p.product_id, p.name, COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS product_revenue\nFROM products p\nLEFT JOIN order_items oi ON p.product_id = oi.product_id\nGROUP BY p.product_id, p.name\nORDER BY product_revenue DESC;`,
      },
      {
        difficulty: "Advanced",
        question: "Design a `shifts` junction table where the SAME employee CAN work multiple shifts on the same project at different dates (why can't `(emp_id, project_id)` be the PK?).",
        solution: `CREATE TABLE shifts (\n  shift_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  emp_id INT NOT NULL REFERENCES employees(emp_id),\n  project_id INT NOT NULL REFERENCES projects(project_id),\n  shift_date DATE NOT NULL,\n  hours NUMERIC(4,2) NOT NULL CHECK (hours > 0),\n  UNIQUE (emp_id, project_id, shift_date)\n);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What are three alternative names for a Junction Table?",
        answer: "Bridge table, associative table, or link/mapping table.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "When should a junction table use its own surrogate `id` instead of `PRIMARY KEY (a_id, b_id)`?",
        answer:
          "1) When the same pair `(a_id, b_id)` can link multiple times (e.g., a patient visiting the same doctor on different dates), or 2) when child tables need to reference a specific link row via a single Foreign Key.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why does `order_items` commonly put `ON DELETE CASCADE` on `order_id` but `ON DELETE RESTRICT` on `product_id`?",
        answer:
          "Line items belong strictly to an order, so deleting a draft order should delete its items; however, you must never silently delete historical purchase line items just because a product is removed from the catalog.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write an index to speed up finding all `users` who belong to a specific `role_id` in `user_roles(user_id, role_id)`.",
        answer: "CREATE INDEX idx_user_roles_role_id ON user_roles (role_id);",
      },
    ],
  }),
];
