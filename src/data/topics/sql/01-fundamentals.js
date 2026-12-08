import { makeSqlTopic } from "./helper.js";

const MOD = "1. SQL Fundamentals";

export const sqlModule01Fundamentals = [
  makeSqlTopic({
    num: 1,
    slug: "introduction-to-sql",
    module: MOD,
    title: "Introduction to SQL",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["fundamentals", "rdbms", "postgres"],
    simpleAnalogy:
      "If a PostgreSQL database is a giant library, SQL is the exact request slip you hand to the librarian to find, add, update, or organize books without walking every shelf yourself.",
    interviewPitch:
      "SQL (Structured Query Language) is a declarative domain-specific language for managing and querying relational databases. In PostgreSQL, you describe *what* data you want rather than *how* to loop over disk blocks, and the query planner finds the optimal execution plan.",
    definition:
      "SQL is the standardized declarative language used to define schemas, manipulate rows, control access, and query data inside Relational Database Management Systems (RDBMS) like PostgreSQL.",
    whyItMatters:
      "Almost every backend service, analytics pipeline, and financial ledger relies on SQL for reliable, structured, ACID-compliant persistence.",
    flowSteps: [
      "Client sends SQL query to PostgreSQL",
      "Parser checks syntax and builds parse tree",
      "Planner / Optimizer picks lowest-cost execution plan",
      "Executor reads tables/indexes and returns result rows",
    ],
    code: `-- Syntax: SELECT expression_or_columns;
SELECT version();
SELECT 'Welcome to PostgreSQL!' AS greeting, CURRENT_DATE AS today;`,
    expectedOutput: `                  version
-------------------------------------------
 PostgreSQL 16.x on ...

        greeting        |   today
------------------------+------------
 Welcome to PostgreSQL! | 2026-12-07`,
    codeWalkthrough: [
      "SQL statements in PostgreSQL end with a semicolon `;`.",
      "Keywords like `SELECT` and `AS` are case-insensitive (uppercase is standard convention).",
      "String literals use single quotes `'...'`, whereas identifiers with special characters use double quotes `\"...\"`.",
    ],
    practicalUseCases: [
      "Querying user profiles, orders, and invoices in web backends.",
      "Running ad-hoc analytics and business intelligence reports.",
      "Ensuring strict schema and transactional integrity across services.",
    ],
    commonMistakes: [
      "Using double quotes `\"text\"` for string values instead of single quotes `'text'` (PostgreSQL treats double quotes as column/table identifiers).",
      "Forgetting the trailing semicolon `;` in `psql` interactive sessions.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Write a PostgreSQL query that returns your name as column `student_name` and the current timestamp.",
        solution: `SELECT 'Kartik' AS student_name, NOW() AS current_time;`,
      },
      {
        difficulty: "Intermediate",
        question: "Write a single query returning the PostgreSQL server version and current database name (`current_database()`).",
        solution: `SELECT version() AS pg_version, current_database() AS db_name;`,
      },
      {
        difficulty: "Advanced",
        question: "Write a query returning the current user, database name, and whether PostgreSQL is in recovery (`pg_is_in_recovery()`).",
        solution: `SELECT current_user, current_database(), pg_is_in_recovery();`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What is SQL and why is it called a declarative language?",
        answer:
          "SQL stands for Structured Query Language. It is declarative because you specify *what* result set you want (e.g., rows matching a condition), and the database engine decides *how* to scan tables, use indexes, and join data.",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between SQL and PostgreSQL?",
        answer:
          "SQL is the query language standard, while PostgreSQL is an open-source Object-Relational Database Management System (ORDBMS) that implements SQL along with advanced features like JSONB, MVCC, and custom extensions.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why might PostgreSQL reject `SELECT * FROM users WHERE name = \"Alice\";`?",
        answer:
          "In PostgreSQL, double quotes denote identifiers (columns/tables), not string literals. `\"Alice\"` looks for a column named Alice; single quotes `'Alice'` must be used for string values.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to check the active PostgreSQL version and current date.",
        answer: "SELECT version(), CURRENT_DATE;",
      },
    ],
  }),

  makeSqlTopic({
    num: 2,
    slug: "sql-commands-ddl-dml-dql-dcl-tcl",
    module: MOD,
    title: "SQL Commands (DDL, DML, DQL, DCL, TCL)",
    difficulty: "Beginner",
    readTime: "5 min",
    tags: ["ddl", "dml", "dql", "dcl", "tcl"],
    simpleAnalogy:
      "Building a store: DDL builds the shelves, DML stocks and edits products, DQL browses inventory, DCL hands out staff keys, and TCL ensures a checkout either completes fully or cancels cleanly.",
    interviewPitch:
      "SQL commands fall into five categories: DDL (schema structure), DML (row changes), DQL (reading data via SELECT), DCL (permissions), and TCL (transaction boundaries). Notably, in PostgreSQL, even DDL statements are transactional and can be rolled back!",
    definition:
      "SQL divides its statements into five functional sub-languages: DDL (Data Definition), DML (Data Manipulation), DQL (Data Query), DCL (Data Control), and TCL (Transaction Control).",
    whyItMatters:
      "Knowing command categories clarifies permissions, migration safety, and whether an operation alters structure, data, or transactions.",
    flowSteps: [
      "DDL (CREATE, ALTER, DROP, TRUNCATE) defines objects",
      "DML (INSERT, UPDATE, DELETE) modifies rows",
      "DQL (SELECT) retrieves data",
      "DCL (GRANT, REVOKE) manages privileges",
      "TCL (BEGIN, COMMIT, ROLLBACK, SAVEPOINT) controls atomicity",
    ],
    code: `-- DDL: Define structure
CREATE TABLE accounts (id INT PRIMARY KEY, balance NUMERIC);
-- DML: Modify rows
INSERT INTO accounts VALUES (1, 500.00);
-- DQL: Query data
SELECT * FROM accounts;
-- TCL: Transaction control
BEGIN; UPDATE accounts SET balance = balance - 100 WHERE id = 1; COMMIT;
-- DCL: Permissions
GRANT SELECT ON accounts TO readonly_user;`,
    expectedOutput: `CREATE TABLE
INSERT 0 1
 id | balance
----+---------
  1 |  500.00
UPDATE 1
COMMIT
GRANT`,
    codeWalkthrough: [
      "DDL targets metadata/tables; DML targets rows inside tables.",
      "PostgreSQL supports transactional DDL—running `DROP TABLE` inside `BEGIN ... ROLLBACK` restores the table!",
      "`TRUNCATE` is DDL because it deallocates table pages rather than deleting row-by-row.",
    ],
    practicalUseCases: [
      "Database migration scripts (DDL + TCL).",
      "Backend CRUD APIs (DML + DQL).",
      "Principle-of-least-privilege role setup (DCL).",
    ],
    commonMistakes: [
      "Assuming `TRUNCATE` is DML like `DELETE`—`TRUNCATE` is DDL.",
      "Assuming DDL auto-commits in PostgreSQL (that's MySQL/Oracle behavior; PostgreSQL supports rolling back DDL).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Categorize `CREATE TABLE`, `INSERT`, `SELECT`, `GRANT`, and `ROLLBACK` into DDL/DML/DQL/DCL/TCL.",
        solution: `-- CREATE TABLE -> DDL | INSERT -> DML | SELECT -> DQL | GRANT -> DCL | ROLLBACK -> TCL`,
      },
      {
        difficulty: "Intermediate",
        question: "Write a transactional DDL block in PostgreSQL that creates a table `temp_test(id INT)` and rolls it back.",
        solution: `BEGIN;\nCREATE TABLE temp_test (id INT);\nROLLBACK;`,
      },
      {
        difficulty: "Advanced",
        question: "Write DCL commands to grant `SELECT, INSERT` on table `orders` to role `app_worker` and then revoke `INSERT`.",
        solution: `GRANT SELECT, INSERT ON orders TO app_worker;\nREVOKE INSERT ON orders FROM app_worker;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Name the five categories of SQL commands with one example each.",
        answer:
          "DDL (CREATE), DML (INSERT), DQL (SELECT), DCL (GRANT), and TCL (COMMIT).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "How does PostgreSQL handle DDL inside transactions compared to MySQL?",
        answer:
          "MySQL implicitly commits before and after DDL statements, making them non-rollbackable. PostgreSQL executes DDL transactionally, so a failed migration inside `BEGIN ... COMMIT` rolls back cleanly.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "A junior dev runs `DELETE FROM orders;` without `WHERE` inside an explicit `BEGIN` block. Which command category undoes it?",
        answer: "TCL — specifically `ROLLBACK;` reverts all uncommitted DML changes in that transaction.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a DCL statement to give user `analyst` read-only access to table `sales`.",
        answer: "GRANT SELECT ON sales TO analyst;",
      },
    ],
  }),

  makeSqlTopic({
    num: 3,
    slug: "database-and-table",
    module: MOD,
    title: "Database and Table",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["database", "table", "rows", "columns"],
    simpleAnalogy:
      "A Database is an entire Excel workbook, Schemas are folders/sections inside it, Tables are individual worksheets, Columns are typed headers, and Rows are individual records.",
    interviewPitch:
      "In PostgreSQL, a cluster hosts multiple isolated databases; each database contains schemas (defaulting to `public`), and each schema holds tables organized into strongly-typed columns (attributes) and rows (tuples).",
    definition:
      "A database is an isolated container of schemas, tables, indexes, and permissions, while a table is a 2D structured relation of rows (records) and typed columns (fields).",
    whyItMatters:
      "Separating entities into well-structured tables prevents data duplication and enforces strong data integrity.",
    flowSteps: [
      "PostgreSQL Cluster (Server Instance)",
      "Database (e.g., shop_db — isolated connections)",
      "Schema (e.g., public, sales — logical namespace)",
      "Table (Rows = tuples, Columns = typed attributes)",
    ],
    code: `-- Inspect current database, schemas, and tables in PostgreSQL
SELECT current_database(), current_schema();

SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_schema = 'public';`,
    expectedOutput: ` current_database | current_schema
------------------+----------------
 shop_db          | public

 table_schema | table_name
--------------+------------
 public       | users
 public       | orders`,
    codeWalkthrough: [
      "In PostgreSQL, you cannot run cross-database joins directly within one query—use schemas inside one database instead.",
      "`information_schema.tables` is a standard catalog view listing every table in the database.",
    ],
    practicalUseCases: [
      "Isolating production, staging, and test environments as separate databases.",
      "Grouping tables into domain schemas like `auth.users` and `billing.invoices`.",
    ],
    commonMistakes: [
      "Creating separate databases per microservice inside one Postgres instance when you actually need cross-table joins (use schemas instead).",
      "Storing comma-separated values in a single column instead of creating a related table.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Write a query to check which database and schema your session is currently connected to.",
        solution: `SELECT current_database(), current_schema();`,
      },
      {
        difficulty: "Intermediate",
        question: "Query `information_schema.columns` to list all column names and data types of the `users` table.",
        solution: `SELECT column_name, data_type\nFROM information_schema.columns\nWHERE table_schema = 'public' AND table_name = 'users';`,
      },
      {
        difficulty: "Advanced",
        question: "List all user-created base tables across all non-system schemas (`pg_catalog` and `information_schema` excluded).",
        solution: `SELECT table_schema, table_name\nFROM information_schema.tables\nWHERE table_type = 'BASE TABLE'\n  AND table_schema NOT IN ('pg_catalog', 'information_schema');`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What are rows and columns called in relational database terminology?",
        answer: "A table is a Relation, rows are Tuples (records), and columns are Attributes (fields).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "In PostgreSQL, what is the difference between a Database and a Schema?",
        answer:
          "Databases are completely isolated (connections bind to one database and cannot join across databases directly). Schemas are namespaces inside a single database, allowing `schema1.table` and `schema2.table` to be joined seamlessly.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You want separate namespaces for `hr` and `finance` tables while still joining employee IDs across them. Should you use two databases or two schemas?",
        answer: "Two schemas (`hr.employees` and `finance.payroll`) within the same PostgreSQL database.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to list all tables inside the `public` schema.",
        answer: "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';",
      },
    ],
  }),

  makeSqlTopic({
    num: 4,
    slug: "sql-data-types",
    module: MOD,
    title: "SQL Data Types",
    difficulty: "Beginner",
    readTime: "6 min",
    tags: ["data-types", "numeric", "varchar", "jsonb", "uuid"],
    simpleAnalogy:
      "Data types are shaped containers—you wouldn't store hot soup in a paper envelope or a phone number in a calculator field that strips leading zeros.",
    interviewPitch:
      "PostgreSQL enforces strict column types: `INTEGER`/`BIGINT` for whole numbers, `NUMERIC(p,s)` for exact money, `TEXT`/`VARCHAR(n)` for strings, `BOOLEAN` for flags, `TIMESTAMPTZ` for timezone-aware instants, and `UUID`/`JSONB` for modern apps.",
    definition:
      "SQL data types specify the kind of values a column can store, how much storage it consumes, and what operations/operators are valid on it.",
    whyItMatters:
      "Choosing the wrong type causes rounding errors in financial math (e.g., `FLOAT` vs `NUMERIC`), timezone bugs (`TIMESTAMP` vs `TIMESTAMPTZ`), or integer overflow (`INT` vs `BIGINT`).",
    flowSteps: [
      "Numbers: SMALLINT, INTEGER, BIGINT, NUMERIC(10,2)",
      "Text: CHAR(n), VARCHAR(n), TEXT (same performance in Postgres)",
      "Dates/Times: DATE, TIME, TIMESTAMPTZ (preferred)",
      "Boolean & Special: BOOLEAN, UUID, JSONB, ARRAY",
    ],
    code: `CREATE TABLE products (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku UUID NOT NULL DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  in_stock BOOLEAN DEFAULT TRUE,
  tags TEXT[],
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);`,
    expectedOutput: `CREATE TABLE`,
    codeWalkthrough: [
      "Use `NUMERIC(10, 2)`—never `FLOAT`/`REAL`—for prices and money to avoid binary floating-point rounding errors.",
      "In PostgreSQL, `TEXT` and `VARCHAR(n)` share the exact same underlying storage engine; use `TEXT` unless an explicit length limit is a business rule.",
      "Always prefer `TIMESTAMPTZ` (timestamp with time zone) over `TIMESTAMP` for storing real-world event timestamps.",
    ],
    practicalUseCases: [
      "Financial ledgers using `NUMERIC(12, 2)`.",
      "Multi-region event logs using `TIMESTAMPTZ`.",
      "Flexible product attributes using `JSONB`.",
    ],
    commonMistakes: [
      "Using `FLOAT` or `DOUBLE PRECISION` for currency (`0.1 + 0.2 = 0.30000000000000004`).",
      "Using `INT` for high-volume IDs that might exceed 2.14 billion (prefer `BIGINT`).",
      "Using `CHAR(n)` which pads strings with trailing spaces.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Write a `CREATE TABLE` for `students` with an auto-increment `INT` id, `TEXT` full_name, `DATE` birth_date, and `BOOLEAN` is_active.",
        solution: `CREATE TABLE students (\n  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  full_name TEXT NOT NULL,\n  birth_date DATE,\n  is_active BOOLEAN DEFAULT TRUE\n);`,
      },
      {
        difficulty: "Intermediate",
        question: "Demonstrate in a `SELECT` why `NUMERIC` is exact while `DOUBLE PRECISION` introduces floating-point inaccuracy when adding `0.1 + 0.2`.",
        solution: `SELECT (0.1::DOUBLE PRECISION + 0.2::DOUBLE PRECISION) AS float_sum,\n       (0.1::NUMERIC + 0.2::NUMERIC) AS numeric_sum;`,
      },
      {
        difficulty: "Advanced",
        question: "Create an `events` table using `UUID` primary key (`gen_random_uuid()`), `TIMESTAMPTZ` occurred_at, and `JSONB` payload.",
        solution: `CREATE TABLE events (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n  payload JSONB NOT NULL DEFAULT '{}'::jsonb\n);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `CHAR(10)`, `VARCHAR(10)`, and `TEXT` in PostgreSQL?",
        answer:
          "`CHAR(10)` fixed-width pads shorter strings with spaces. `VARCHAR(10)` stores variable-length text up to 10 characters. `TEXT` stores unlimited variable-length text. Internally in PostgreSQL, `VARCHAR` and `TEXT` have identical performance.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why should you use `TIMESTAMPTZ` instead of `TIMESTAMP` in PostgreSQL?",
        answer:
          "`TIMESTAMPTZ` converts incoming timestamps to UTC for storage and translates them back to the client session's timezone on retrieval, preventing DST and multi-timezone drift bugs.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "An e-commerce checkout table loses pennies on tax calculations. Which column data type likely caused it and what should replace it?",
        answer: "It likely used `FLOAT`/`REAL`/`DOUBLE PRECISION`. Replace it with `NUMERIC(p, s)` (or store integer cents as `BIGINT`).",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query converting string `'2026-12-07'` to a `DATE` and `'99.95'` to `NUMERIC(5,2)`.",
        answer: "SELECT '2026-12-07'::DATE, '99.95'::NUMERIC(5, 2);",
      },
    ],
  }),

  makeSqlTopic({
    num: 5,
    slug: "create-database",
    module: MOD,
    title: "CREATE DATABASE",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["ddl", "create-database", "encoding"],
    simpleAnalogy:
      "Creating a database is like acquiring a dedicated plot of land and setting the building code (UTF-8 encoding and locale) before constructing any rooms (tables).",
    interviewPitch:
      "`CREATE DATABASE` initializes a brand-new logical database in a PostgreSQL cluster by cloning a template database (usually `template1`), setting character encoding (UTF8) and ownership.",
    definition:
      "`CREATE DATABASE` is a DDL statement that creates a new isolated PostgreSQL database owned by a specified role.",
    whyItMatters:
      "Separate databases keep applications, tenants, or staging/dev environments completely isolated from one another.",
    flowSteps: [
      "Check you are connected to an existing db (like `postgres`)",
      "Run CREATE DATABASE with encoding/owner options",
      "PostgreSQL copies `template1` (or `template0`) to create it",
      "Connect to the new database (`\\c dbname` in psql)",
    ],
    code: `-- Basic syntax
CREATE DATABASE learn_sql;

-- With explicit owner and UTF8 encoding
CREATE DATABASE ecommerce_db
  WITH OWNER = postgres
  ENCODING = 'UTF8'
  TEMPLATE = template0;`,
    expectedOutput: `CREATE DATABASE`,
    codeWalkthrough: [
      "`CREATE DATABASE` cannot be executed inside a `BEGIN ... COMMIT` transaction block.",
      "PostgreSQL clones `template1` by default; `template0` is a clean pristine template when changing encoding/locale.",
      "In `psql`, switch into the new database using `\\c learn_sql`.",
    ],
    practicalUseCases: [
      "Provisioning a fresh database when bootstrapping a new microservice.",
      "Creating an isolated `app_test` database for automated integration tests.",
    ],
    commonMistakes: [
      "Trying to run `CREATE DATABASE` inside an active multi-statement transaction block (`ERROR: CREATE DATABASE cannot run inside a transaction block`).",
      "Using uppercase letters without quotes (PostgreSQL folds unquoted database names to lowercase: `MyDB` becomes `mydb`).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a new PostgreSQL database named `company_hr`.",
        solution: `CREATE DATABASE company_hr;`,
      },
      {
        difficulty: "Intermediate",
        question: "Create a database named `analytics_db` owned by role `postgres` with `UTF8` encoding.",
        solution: `CREATE DATABASE analytics_db WITH OWNER = postgres ENCODING = 'UTF8';`,
      },
      {
        difficulty: "Advanced",
        question: "Write the query to inspect all databases in the cluster along with their encoding and size (`pg_database_size`).",
        solution: `SELECT datname, pg_encoding_to_char(encoding) AS encoding,\n       pg_size_pretty(pg_database_size(datname)) AS size\nFROM pg_database\nORDER BY datname;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `CREATE DATABASE` do behind the scenes in PostgreSQL?",
        answer:
          "It creates a new database directory by copying the `template1` database (or `template0` if specified) and registers it in the `pg_database` system catalog.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between `template0` and `template1` in PostgreSQL?",
        answer:
          "`template1` is the default template and can be customized with extensions/objects you want every new DB to inherit. `template0` is an immutable, clean system template required when specifying custom encodings or locales.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "A migration script wraps `CREATE DATABASE app_db;` inside `BEGIN; ... COMMIT;` and fails. Why?",
        answer:
          "`CREATE DATABASE` (and `DROP DATABASE`) cannot run inside a transaction block in PostgreSQL.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a PostgreSQL command to create a database named `inventory_db`.",
        answer: "CREATE DATABASE inventory_db;",
      },
    ],
  }),

  makeSqlTopic({
    num: 6,
    slug: "create-table",
    module: MOD,
    title: "CREATE TABLE",
    difficulty: "Beginner",
    readTime: "5 min",
    tags: ["ddl", "create-table", "schema"],
    simpleAnalogy:
      "Creating a table is like designing a form blueprint: you define each box's name, what kind of input it accepts (text, number, date), and which boxes are mandatory.",
    interviewPitch:
      "`CREATE TABLE` defines a table's columns, data types, default values, and integrity constraints (`PRIMARY KEY`, `NOT NULL`, `UNIQUE`, `CHECK`, `FOREIGN KEY`). In modern PostgreSQL, `GENERATED ALWAYS AS IDENTITY` is preferred over `SERIAL` for auto-increment IDs.",
    definition:
      "`CREATE TABLE` is a DDL statement that defines a new table's structure, column types, defaults, and constraints within the current schema.",
    whyItMatters:
      "Strong table definitions reject invalid data at the database boundary before corrupt rows ever enter your system.",
    flowSteps: [
      "Specify table name (with optional `IF NOT EXISTS`)",
      "List columns with exact PostgreSQL data types",
      "Attach column/table constraints (PK, FK, NOT NULL, CHECK)",
      "PostgreSQL creates storage heap and index for Primary Key",
    ],
    code: `CREATE TABLE IF NOT EXISTS employees (
  emp_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  department VARCHAR(50) DEFAULT 'Engineering',
  salary NUMERIC(10, 2) CHECK (salary > 0),
  hired_at DATE NOT NULL DEFAULT CURRENT_DATE
);`,
    expectedOutput: `CREATE TABLE`,
    codeWalkthrough: [
      "`IF NOT EXISTS` prevents errors if the table already exists in idempotent scripts.",
      "`GENERATED ALWAYS AS IDENTITY` is the SQL-standard replacement for legacy `SERIAL` in PostgreSQL 10+.",
      "`PRIMARY KEY` automatically creates a unique B-tree index on `emp_id`.",
    ],
    practicalUseCases: [
      "Creating core domain entities (`users`, `orders`, `payments`) during app setup.",
      "Creating tables from query results using `CREATE TABLE new_tbl AS SELECT ...`.",
    ],
    commonMistakes: [
      "Using `SERIAL` instead of `GENERATED ALWAYS AS IDENTITY` in modern PostgreSQL.",
      "Omitting `PRIMARY KEY`, leaving rows without a unique identifier.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a `books` table with `book_id` (identity PK), `title` (TEXT, not null), and `published_year` (INT).",
        solution: `CREATE TABLE books (\n  book_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  title TEXT NOT NULL,\n  published_year INT\n);`,
      },
      {
        difficulty: "Intermediate",
        question: "Create a `users` table with `id` (identity PK), `email` (unique, not null), `age` (`CHECK (age >= 13)`), and `created_at` (`TIMESTAMPTZ` defaulting to `NOW()`).",
        solution: `CREATE TABLE users (\n  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  email TEXT UNIQUE NOT NULL,\n  age INT CHECK (age >= 13),\n  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()\n);`,
      },
      {
        difficulty: "Advanced",
        question: "Create an `active_employees` table by copying only `emp_id`, `full_name`, and `salary` from `employees` where `salary > 50000`.",
        solution: `CREATE TABLE active_employees AS\nSELECT emp_id, full_name, salary\nFROM employees\nWHERE salary > 50000;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What happens automatically in PostgreSQL when you declare a column as `PRIMARY KEY`?",
        answer: "PostgreSQL automatically enforces `NOT NULL` + `UNIQUE` on that column and creates a unique B-tree index to speed up lookups.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between `SERIAL` and `GENERATED ALWAYS AS IDENTITY` in PostgreSQL?",
        answer:
          "`GENERATED ALWAYS AS IDENTITY` follows the SQL standard, prevents accidental manual ID overrides (unless `OVERRIDING SYSTEM VALUE` is used), and handles permissions cleanly without needing separate sequence grants.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why should you be cautious with `CREATE TABLE IF NOT EXISTS` in schema migrations?",
        answer:
          "If an older table with the same name already exists with different columns, `IF NOT EXISTS` silently succeeds without altering the schema, hiding drift.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a `CREATE TABLE` statement for `departments` with `dept_id` (auto PK) and `dept_name` (unique, non-null).",
        answer:
          "CREATE TABLE departments (dept_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, dept_name TEXT UNIQUE NOT NULL);",
      },
    ],
  }),

  makeSqlTopic({
    num: 7,
    slug: "insert-into",
    module: MOD,
    title: "INSERT INTO",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["dml", "insert", "returning"],
    simpleAnalogy:
      "`INSERT INTO` is like filling out a new row in a spreadsheet—you list which columns you're filling and drop the matching values in order.",
    interviewPitch:
      "`INSERT INTO` adds one or more rows to a table. PostgreSQL extends standard `INSERT` with `RETURNING *` (returning generated IDs/timestamps in one round-trip) and `ON CONFLICT` for atomic upserts.",
    definition:
      "`INSERT INTO` is a DML command used to insert single rows, multiple rows, or query results (`INSERT INTO ... SELECT`) into a table.",
    whyItMatters:
      "Every user signup, order creation, and log entry relies on `INSERT INTO`, and PostgreSQL's `RETURNING` clause avoids extra `SELECT` round-trips.",
    flowSteps: [
      "Specify target table and column list",
      "Provide matching VALUES (single or comma-separated batch)",
      "PostgreSQL validates types and constraints",
      "Row written to table & indexes updated",
      "Optional RETURNING clause returns inserted row data",
    ],
    code: `-- Single & Multi-row insert with RETURNING
INSERT INTO employees (full_name, email, department, salary)
VALUES
  ('Aarav Mehta', 'aarav@corp.com', 'Engineering', 95000),
  ('Priya Nair', 'priya@corp.com', 'Product', 88000)
RETURNING emp_id, full_name, hired_at;`,
    expectedOutput: ` emp_id |  full_name  |  hired_at
--------+-------------+------------
      1 | Aarav Mehta | 2026-12-07
      2 | Priya Nair  | 2026-12-07`,
    codeWalkthrough: [
      "Always specify column names explicitly—relying on positional column order breaks if the schema changes.",
      "Multi-row `VALUES (...), (...)` is significantly faster than running separate single-row `INSERT` statements.",
      "`RETURNING` returns server-generated columns (`emp_id`, `hired_at`) immediately without another query.",
    ],
    practicalUseCases: [
      "Creating new database records in REST API `POST` endpoints.",
      "Upserting records safely using `ON CONFLICT (email) DO UPDATE`.",
      "Archiving historical rows via `INSERT INTO archive_orders SELECT * FROM orders ...`.",
    ],
    commonMistakes: [
      "Omitting column names (`INSERT INTO users VALUES (...)`), which breaks if a column is added later.",
      "Running N separate `INSERT` queries inside a loop instead of a single multi-row `INSERT`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Insert one row into `employees` (`full_name`, `email`, `salary`) using default department.",
        solution: `INSERT INTO employees (full_name, email, salary)\nVALUES ('Rohan Das', 'rohan@corp.com', 72000);`,
      },
      {
        difficulty: "Intermediate",
        question: "Insert two rows in a single statement into `employees` and return their generated `emp_id` and `email`.",
        solution: `INSERT INTO employees (full_name, email, salary)\nVALUES\n  ('Neha Kapoor', 'neha@corp.com', 82000),\n  ('Vikram Rao', 'vikram@corp.com', 91000)\nRETURNING emp_id, email;`,
      },
      {
        difficulty: "Advanced",
        question: "Write an upsert query that inserts `(email, full_name, salary)` into `employees`, or updates `salary` if `email` already exists.",
        solution: `INSERT INTO employees (email, full_name, salary)\nVALUES ('aarav@corp.com', 'Aarav Mehta', 102000)\nON CONFLICT (email)\nDO UPDATE SET salary = EXCLUDED.salary;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does the `RETURNING` clause do in PostgreSQL `INSERT` statements?",
        answer:
          "It returns column values (such as auto-generated `id` or `DEFAULT` timestamps) from the newly inserted rows in the same query, avoiding a second `SELECT` round-trip.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between `INSERT INTO ... VALUES` and `INSERT INTO ... SELECT`?",
        answer:
          "`VALUES` inserts literal/explicit rows provided in the query, while `INSERT INTO ... SELECT` copies rows returned by another `SELECT` query into the target table.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "A webhook can fire twice for the same `event_id`. How do you prevent duplicate rows or errors during `INSERT` in PostgreSQL?",
        answer: "Add a `UNIQUE` constraint on `event_id` and use `INSERT INTO ... ON CONFLICT (event_id) DO NOTHING;`.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a PostgreSQL query to insert a user `(email, name)` and return the generated `id`.",
        answer: "INSERT INTO users (email, name) VALUES ('dev@site.com', 'Dev') RETURNING id;",
      },
    ],
  }),

  makeSqlTopic({
    num: 8,
    slug: "select",
    module: MOD,
    title: "SELECT",
    difficulty: "Beginner",
    readTime: "5 min",
    tags: ["dql", "select", "projection", "execution-order"],
    simpleAnalogy:
      "`SELECT` is like ordering off a menu: you specify exact columns (dishes) and tables (kitchen) instead of asking the waiter to dump the whole pantry on your table.",
    interviewPitch:
      "`SELECT` retrieves data from tables, views, or computed expressions. Crucially, while you write `SELECT` first, SQL logically executes `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`.",
    definition:
      "`SELECT` is the fundamental DQL statement used to project columns, evaluate expressions, and fetch rows from tables or derived datasets.",
    whyItMatters:
      "Every read operation, dashboard metric, and API GET response relies on `SELECT`—understanding logical execution order prevents subtle bugs.",
    flowSteps: [
      "1. FROM / JOIN loads source rows",
      "2. WHERE filters individual rows",
      "3. GROUP BY & HAVING group and filter aggregates",
      "4. SELECT computes output columns & aliases",
      "5. ORDER BY & LIMIT sort and slice final output",
    ],
    code: `-- Select specific columns + computed expression
SELECT
  emp_id,
  full_name,
  salary,
  ROUND(salary / 12, 2) AS monthly_salary
FROM employees;`,
    expectedOutput: ` emp_id |  full_name  |  salary  | monthly_salary
--------+-------------+----------+----------------
      1 | Aarav Mehta | 95000.00 |        7916.67
      2 | Priya Nair  | 88000.00 |        7333.33`,
    codeWalkthrough: [
      "Select explicit columns instead of `SELECT *` in production to reduce network I/O and allow Index-Only Scans.",
      "Expressions like `salary / 12` calculate derived columns on the fly.",
      "Aliases defined in `SELECT` (like `monthly_salary`) can be used in `ORDER BY`, NOT in `WHERE`.",
    ],
    practicalUseCases: [
      "Fetching user profile DTO fields for an API response.",
      "Computing derived KPIs (margins, discounts, totals) directly in SQL.",
    ],
    commonMistakes: [
      "Using `SELECT *` in production application code—adds unnecessary I/O and breaks code if column positions change.",
      "Trying to reference a `SELECT` column alias inside a `WHERE` clause (remember `WHERE` runs before `SELECT`).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Write a query to retrieve `full_name` and `department` for all rows in `employees`.",
        solution: `SELECT full_name, department FROM employees;`,
      },
      {
        difficulty: "Intermediate",
        question: "Select `full_name`, `salary`, and a 10% bonus column named `bonus` from `employees`.",
        solution: `SELECT full_name, salary, ROUND(salary * 0.10, 2) AS bonus\nFROM employees;`,
      },
      {
        difficulty: "Advanced",
        question: "Select `full_name` and an expression showing annual total compensation (`salary * 1.15`), sorted from highest to lowest total compensation.",
        solution: `SELECT full_name, salary * 1.15 AS total_comp\nFROM employees\nORDER BY total_comp DESC;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What is the logical execution order of a SQL `SELECT` query?",
        answer: "FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT/OFFSET.",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "Why should `SELECT *` be avoided in production applications?",
        answer:
          "`SELECT *` fetches unneeded columns (increasing network/memory overhead), prevents Index-Only Scans, and can break positional consumers or expose sensitive fields (like `password_hash`).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why does `SELECT salary * 12 AS annual FROM employees WHERE annual > 100000;` fail in PostgreSQL?",
        answer:
          "Because `WHERE` executes logically before `SELECT`, so the alias `annual` does not exist yet during `WHERE` evaluation.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to select `name` and `price` with an 18% GST column named `price_with_tax` from `products`.",
        answer: "SELECT name, price, ROUND(price * 1.18, 2) AS price_with_tax FROM products;",
      },
    ],
  }),

  makeSqlTopic({
    num: 9,
    slug: "where",
    module: MOD,
    title: "WHERE",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["where", "filtering", "predicate"],
    simpleAnalogy:
      "`WHERE` is the bouncer at the door—each row is inspected against your rule, and only rows returning TRUE walk into the result set.",
    interviewPitch:
      "The `WHERE` clause filters individual rows before grouping or projection. Using sargable conditions (avoiding wrapping indexed columns in functions) allows PostgreSQL to use B-tree indexes instead of full sequential scans.",
    definition:
      "`WHERE` is a clause in `SELECT`, `UPDATE`, and `DELETE` that specifies boolean search predicates rows must satisfy to be included or modified.",
    whyItMatters:
      "Filtering early shrinks memory, disk reads, and network transfer—and prevents catastrophic full-table updates/deletes.",
    flowSteps: [
      "PostgreSQL evaluates WHERE predicate for candidate rows",
      "If predicate evaluates to TRUE → row passes",
      "If FALSE or UNKNOWN (NULL) → row is excluded",
      "Remaining rows flow to GROUP BY / SELECT",
    ],
    code: `-- Filter rows with single and combined conditions
SELECT emp_id, full_name, department, salary
FROM employees
WHERE department = 'Engineering'
  AND salary >= 80000;`,
    expectedOutput: ` emp_id |  full_name  | department  |  salary
--------+-------------+-------------+----------
      1 | Aarav Mehta | Engineering | 95000.00`,
    codeWalkthrough: [
      "PostgreSQL string comparisons with `=` are case-sensitive (`'Engineering'` ≠ `'engineering'`).",
      "Only rows where the condition evaluates to `TRUE` are returned (`UNKNOWN`/NULL rows are filtered out).",
      "Keep indexed columns bare on the left side (`created_at >= '2026-01-01'`, not `EXTRACT(YEAR FROM created_at) = 2026`).",
    ],
    practicalUseCases: [
      "Fetching orders belonging to a specific `user_id`.",
      "Filtering active records (`WHERE deleted_at IS NULL`).",
    ],
    commonMistakes: [
      "Writing `WHERE column = NULL` instead of `WHERE column IS NULL`.",
      "Applying functions on indexed columns (`WHERE LOWER(email) = ...`), defeating standard B-tree indexes unless an expression index exists.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Select all employees in the `'Product'` department.",
        solution: `SELECT * FROM employees WHERE department = 'Product';`,
      },
      {
        difficulty: "Intermediate",
        question: "Find employees in `'Engineering'` whose salary is strictly greater than `90000` and hired on or after `'2025-01-01'`.",
        solution: `SELECT emp_id, full_name, salary\nFROM employees\nWHERE department = 'Engineering'\n  AND salary > 90000\n  AND hired_at >= '2025-01-01';`,
      },
      {
        difficulty: "Advanced",
        question: "Rewrite `WHERE EXTRACT(YEAR FROM hired_at) = 2026` into a sargable range predicate that can use an index on `hired_at`.",
        solution: `SELECT * FROM employees\nWHERE hired_at >= '2026-01-01'\n  AND hired_at < '2027-01-01';`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What are the three truth values a `WHERE` condition can evaluate to in SQL?",
        answer: "TRUE, FALSE, and UNKNOWN (due to `NULL`). Only rows evaluating to TRUE are kept.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between `WHERE` and `HAVING`?",
        answer:
          "`WHERE` filters individual rows before `GROUP BY` and cannot reference aggregate functions; `HAVING` filters grouped results after `GROUP BY`.",
      },
      {
        difficulty: "Advanced",
        category: "Scenario",
        question: "You have an index on `created_at`, yet `WHERE DATE(created_at) = '2026-12-07'` performs a Sequential Scan. Why and how do you fix it?",
        answer:
          "Wrapping `created_at` in `DATE()` makes the predicate non-sargable. Fix it with a range query: `WHERE created_at >= '2026-12-07' AND created_at < '2026-12-08'`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to get all orders with `status = 'paid'` and `amount > 500`.",
        answer: "SELECT * FROM orders WHERE status = 'paid' AND amount > 500;",
      },
    ],
  }),

  makeSqlTopic({
    num: 10,
    slug: "sql-operators",
    module: MOD,
    title: "SQL Operators",
    difficulty: "Beginner",
    readTime: "5 min",
    tags: ["operators", "and", "or", "not", "precedence"],
    simpleAnalogy:
      "SQL operators are the connectors and comparators of your filter sentence—like checking if an item costs under $50 AND is in stock, OR has free shipping.",
    interviewPitch:
      "SQL supports arithmetic (`+`, `-`, `*`, `/`, `%`), comparison (`=`, `<>`/`!=`, `<`, `>`), logical (`AND`, `OR`, `NOT`), and NULL-safe comparison (`IS DISTINCT FROM`) operators. Always parenthesize mixed `AND`/`OR` logic because `AND` binds tighter than `OR`.",
    definition:
      "Operators are reserved symbols or keywords used inside SQL expressions to perform math, compare values, or combine boolean conditions.",
    whyItMatters:
      "Misunderstanding operator precedence between `AND` and `OR` is one of the most common sources of silent data-leak bugs in queries.",
    flowSteps: [
      "1. Arithmetic & String Concatenation (`||`) evaluated first",
      "2. Comparison operators (`=`, `!=`, `<`, `>=`) evaluate to boolean",
      "3. `NOT` flips boolean truth value",
      "4. `AND` evaluates before `OR` (use parentheses!)",
    ],
    code: `-- Parentheses prevent precedence bugs when mixing AND / OR
SELECT emp_id, full_name, department, salary
FROM employees
WHERE (department = 'Engineering' OR department = 'Product')
  AND NOT salary < 85000;

-- NULL-safe inequality in PostgreSQL
SELECT emp_id, full_name
FROM employees
WHERE department IS DISTINCT FROM 'Sales';`,
    expectedOutput: ` emp_id |  full_name  | department  |  salary
--------+-------------+-------------+----------
      1 | Aarav Mehta | Engineering | 95000.00
      2 | Priya Nair  | Product     | 88000.00`,
    codeWalkthrough: [
      "`AND` has higher precedence than `OR`—without parentheses, `A OR B AND C` becomes `A OR (B AND C)`.",
      "`<>` is ANSI SQL standard not-equal (`!=` also works in PostgreSQL).",
      "`IS DISTINCT FROM` treats `NULL` like a regular comparable value instead of returning `UNKNOWN`.",
    ],
    practicalUseCases: [
      "Multi-filter e-commerce search (`(brand = 'Nike' OR brand = 'Adidas') AND price <= 5000`).",
      "Detecting actual column changes safely when either old or new value may be `NULL` (`IS DISTINCT FROM`).",
    ],
    commonMistakes: [
      "Mixing `OR` and `AND` without parentheses (`WHERE role = 'admin' OR role = 'mod' AND active = true` leaks inactive admins!).",
      "Using `+` for string concatenation in PostgreSQL (PostgreSQL uses `||`, e.g. `first_name || ' ' || last_name`).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all employees whose salary is not equal to `88000` using ANSI `<>`.",
        solution: `SELECT emp_id, full_name, salary FROM employees WHERE salary <> 88000;`,
      },
      {
        difficulty: "Intermediate",
        question: "Select employees who are either in `'Engineering'` or `'Design'` AND have `salary >= 80000`.",
        solution: `SELECT emp_id, full_name, department, salary\nFROM employees\nWHERE (department = 'Engineering' OR department = 'Design')\n  AND salary >= 80000;`,
      },
      {
        difficulty: "Advanced",
        question: "Select rows from `employees` where `department` is safely unequal to `'HR'` (including rows where `department` might be `NULL`).",
        solution: `SELECT emp_id, full_name, department\nFROM employees\nWHERE department IS DISTINCT FROM 'HR';`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What is the operator precedence order among `NOT`, `AND`, and `OR` in SQL?",
        answer: "`NOT` has the highest precedence, followed by `AND`, and finally `OR`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between `<>` and `IS DISTINCT FROM` in PostgreSQL?",
        answer:
          "`a <> b` returns `UNKNOWN` if either side is `NULL`. `a IS DISTINCT FROM b` is NULL-safe: `NULL IS DISTINCT FROM 'x'` returns `TRUE`, and `NULL IS DISTINCT FROM NULL` returns `FALSE`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why did `SELECT * FROM users WHERE country = 'IN' OR country = 'US' AND is_active = true;` return inactive Indian users?",
        answer:
          "Because `AND` binds tighter than `OR`, SQL parsed it as `country = 'IN' OR (country = 'US' AND is_active = true)`. Adding parentheses around the `OR` solves it.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to concatenate `first_name` and `last_name` with a space in PostgreSQL.",
        answer: "SELECT first_name || ' ' || last_name AS full_name FROM users;",
      },
    ],
  }),

  makeSqlTopic({
    num: 11,
    slug: "distinct",
    module: MOD,
    title: "DISTINCT",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["distinct", "deduplication", "distinct-on"],
    simpleAnalogy:
      "If you ask 100 guests which cities they come from, `SELECT city` gives 100 answers; `SELECT DISTINCT city` gives the short list of unique cities.",
    interviewPitch:
      "`DISTINCT` removes duplicate rows from a `SELECT` result set. PostgreSQL also offers the powerful `DISTINCT ON (col)` extension to pick the first row per group based on `ORDER BY`.",
    definition:
      "`DISTINCT` eliminates duplicate combinations of the projected columns in a query result.",
    whyItMatters:
      "Useful for generating filter dropdown lists, counting unique users (`COUNT(DISTINCT user_id)`), and picking top-1-per-group records via `DISTINCT ON`.",
    flowSteps: [
      "Evaluate SELECT expressions for all matching rows",
      "Sort or hash rows on the projected columns",
      "Collapse identical rows into a single representative row",
      "Return unique result set",
    ],
    code: `-- Unique department names
SELECT DISTINCT department FROM employees ORDER BY department;

-- PostgreSQL exclusive: Highest-paid employee per department
SELECT DISTINCT ON (department) department, full_name, salary
FROM employees
ORDER BY department, salary DESC;`,
    expectedOutput: ` department
-------------
 Engineering
 Product

 department  |  full_name  |  salary
-------------+-------------+----------
 Engineering | Aarav Mehta | 95000.00
 Product     | Priya Nair  | 88000.00`,
    codeWalkthrough: [
      "`DISTINCT` applies to the entire combination of columns listed in `SELECT`, not just the first column.",
      "`DISTINCT ON (expr)` is a PostgreSQL feature—the leftmost `ORDER BY` expressions must match the `DISTINCT ON` expressions.",
      "Note: `DISTINCT` treats multiple `NULL` values as equal (keeps one `NULL`).",
    ],
    practicalUseCases: [
      "Populating unique category/country filters in a UI.",
      "Fetching the latest login event per user cleanly with `DISTINCT ON (user_id)`.",
    ],
    commonMistakes: [
      "Thinking `SELECT DISTINCT a, b` deduplicates only `a`—it deduplicates `(a, b)` pairs.",
      "Using `DISTINCT` as a band-aid to hide duplicate rows caused by a broken `JOIN` condition.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "List all unique departments present in the `employees` table.",
        solution: `SELECT DISTINCT department FROM employees;`,
      },
      {
        difficulty: "Intermediate",
        question: "Count how many unique departments exist in `employees`.",
        solution: `SELECT COUNT(DISTINCT department) AS unique_depts FROM employees;`,
      },
      {
        difficulty: "Advanced",
        question: "Using PostgreSQL's `DISTINCT ON`, return the most recently hired employee in each department.",
        solution: `SELECT DISTINCT ON (department) department, full_name, hired_at\nFROM employees\nORDER BY department, hired_at DESC;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "How does `SELECT DISTINCT` handle `NULL` values?",
        answer: "`DISTINCT` considers all `NULL` values to be duplicates of each other, so it returns at most one `NULL` row.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between `SELECT DISTINCT` and `GROUP BY`?",
        answer:
          "Both return unique combinations, and PostgreSQL often executes them similarly, but `GROUP BY` is designed for aggregate functions (`COUNT`, `SUM`), whereas `DISTINCT` simply deduplicates output rows.",
      },
      {
        difficulty: "Advanced",
        category: "Scenario",
        question: "You need the latest order for every customer in PostgreSQL without writing a subquery or window function. How?",
        answer:
          "Use `SELECT DISTINCT ON (customer_id) * FROM orders ORDER BY customer_id, created_at DESC;`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to count unique `customer_id` values who placed orders in 2026.",
        answer:
          "SELECT COUNT(DISTINCT customer_id) FROM orders WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01';",
      },
    ],
  }),

  makeSqlTopic({
    num: 12,
    slug: "order-by",
    module: MOD,
    title: "ORDER BY",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["order-by", "sorting", "nulls-last"],
    simpleAnalogy:
      "`ORDER BY` is clicking a column header in a spreadsheet to sort prices Low-to-High (`ASC`) or High-to-Low (`DESC`).",
    interviewPitch:
      "`ORDER BY` sorts the final query output by one or more columns or expressions. By default in PostgreSQL, `ASC` places `NULL` values last (`NULLS LAST`) and `DESC` places `NULL` values first (`NULLS FIRST`)—which you can override explicitly.",
    definition:
      "`ORDER BY` sorts the rows returned by a `SELECT` query in ascending (`ASC`, default) or descending (`DESC`) order across one or more sort keys.",
    whyItMatters:
      "Without `ORDER BY`, relational tables have no guaranteed row order; consistent sorting is essential for UI feeds, leaderboards, and pagination.",
    flowSteps: [
      "Query produces filtered/projected rows",
      "Sort by primary expression (ASC or DESC)",
      "Tie-break equal values with secondary expressions",
      "Apply NULLS FIRST / NULLS LAST rule",
    ],
    code: `-- Multi-column sort with explicit NULL placement
SELECT emp_id, full_name, department, salary
FROM employees
ORDER BY department ASC, salary DESC NULLS LAST;`,
    expectedOutput: ` emp_id |  full_name  | department  |  salary
--------+-------------+-------------+----------
      1 | Aarav Mehta | Engineering | 95000.00
      3 | Rohan Das   | Engineering | 72000.00
      2 | Priya Nair  | Product     | 88000.00`,
    codeWalkthrough: [
      "`ASC` is optional (default); `DESC` sorts highest-to-lowest.",
      "PostgreSQL treats `NULL` as larger than any value, so `DESC` defaults to `NULLS FIRST` unless you add `NULLS LAST`.",
      "`ORDER BY` executes after `SELECT`, so column aliases are valid here.",
    ],
    practicalUseCases: [
      "Sorting feeds newest-first (`ORDER BY created_at DESC`).",
      "Sorting leaderboards with `NULL` scores pushed to the bottom (`DESC NULLS LAST`).",
    ],
    commonMistakes: [
      "Assuming a table always returns rows in insertion order without `ORDER BY` (PostgreSQL `UPDATE`/VACUUM changes physical tuple order).",
      "Forgetting `NULLS LAST` when sorting descending on nullable columns like `rating` or `score`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "List all employees ordered from highest salary to lowest.",
        solution: `SELECT emp_id, full_name, salary FROM employees ORDER BY salary DESC;`,
      },
      {
        difficulty: "Intermediate",
        question: "Sort employees alphabetically by `department`, and within each department by `salary` descending.",
        solution: `SELECT emp_id, full_name, department, salary\nFROM employees\nORDER BY department ASC, salary DESC;`,
      },
      {
        difficulty: "Advanced",
        question: "Sort employees by `bonus` descending while guaranteeing employees with `NULL` bonus appear at the bottom, tie-breaking by `emp_id ASC`.",
        solution: `SELECT emp_id, full_name, bonus\nFROM employees\nORDER BY bonus DESC NULLS LAST, emp_id ASC;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "If you omit `ORDER BY`, in what order does PostgreSQL return rows?",
        answer:
          "There is no guaranteed order. Rows are returned in whatever physical disk/index/parallel scan order PostgreSQL chooses, which changes after updates or `VACUUM`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Where do `NULL` values appear by default in `ORDER BY col ASC` vs `ORDER BY col DESC` in PostgreSQL?",
        answer:
          "PostgreSQL treats `NULL` as greater than non-null values: `ASC` puts `NULL`s last (`NULLS LAST`), while `DESC` puts `NULL`s first (`NULLS FIRST`).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "On a product listing page sorted by `discount_pct DESC`, products with no discount (`NULL`) appear at the very top. How do you fix this?",
        answer: "Add `NULLS LAST`: `ORDER BY discount_pct DESC NULLS LAST`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to sort `products` by `category` ascending and `price` descending.",
        answer: "SELECT name, category, price FROM products ORDER BY category ASC, price DESC;",
      },
    ],
  }),

  makeSqlTopic({
    num: 13,
    slug: "limit-and-offset",
    module: MOD,
    title: "LIMIT and OFFSET",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["limit", "offset", "pagination", "keyset"],
    simpleAnalogy:
      "`LIMIT` says 'hand me only 10 pages of the book', and `OFFSET` says 'skip the first 20 pages before handing them to me'.",
    interviewPitch:
      "`LIMIT n` caps the number of returned rows, and `OFFSET m` skips the first `m` rows. Always pair them with a deterministic `ORDER BY`, and for deep pagination at scale, switch to keyset (cursor) pagination because large `OFFSET` still scans and discards skipped rows.",
    definition:
      "`LIMIT` and `OFFSET` constrain how many rows a query returns and where in the sorted result set to begin returning them.",
    whyItMatters:
      "Essential for top-N queries and pagination—and understanding `OFFSET` performance avoids slow API endpoints at high page numbers.",
    flowSteps: [
      "Sort rows deterministically using ORDER BY",
      "Skip the first OFFSET rows (still computed/scanned!)",
      "Return up to LIMIT rows",
      "Stop executing once LIMIT is satisfied",
    ],
    code: `-- Page 2 with 5 items per page (skip first 5)
SELECT emp_id, full_name, salary
FROM employees
ORDER BY salary DESC, emp_id ASC
LIMIT 5 OFFSET 5;

-- ANSI SQL standard equivalent in PostgreSQL
SELECT emp_id, full_name, salary
FROM employees
ORDER BY salary DESC, emp_id ASC
OFFSET 5 ROWS FETCH NEXT 5 ROWS ONLY;`,
    expectedOutput: ` emp_id | full_name | salary
--------+-----------+--------
   ...  |    ...    |   ...`,
    codeWalkthrough: [
      "Always include a unique tie-breaker column (like `emp_id`) in `ORDER BY` so pages don't duplicate or skip rows.",
      "SQL-standard `FETCH FIRST n ROWS ONLY` is also supported in PostgreSQL.",
      "Deep `OFFSET 100000` forces Postgres to walk 100,000 rows and throw them away—use cursor pagination (`WHERE emp_id > last_seen_id`) for deep feeds.",
    ],
    practicalUseCases: [
      "Fetching the top 3 highest-paid employees.",
      "Implementing numbered pagination (`LIMIT pageSize OFFSET (page - 1) * pageSize`).",
    ],
    commonMistakes: [
      "Using `LIMIT` / `OFFSET` without `ORDER BY`, resulting in unpredictable, unstable pages.",
      "Using `OFFSET` for infinite scroll on tables with millions of rows instead of keyset pagination.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Fetch the top 3 highest-paid employees from `employees`.",
        solution: `SELECT emp_id, full_name, salary\nFROM employees\nORDER BY salary DESC, emp_id ASC\nLIMIT 3;`,
      },
      {
        difficulty: "Intermediate",
        question: "Write a pagination query for Page 3 assuming 10 items per page, ordered by `emp_id ASC`.",
        solution: `SELECT emp_id, full_name\nFROM employees\nORDER BY emp_id ASC\nLIMIT 10 OFFSET 20;`,
      },
      {
        difficulty: "Advanced",
        question: "Rewrite Page 2 pagination using keyset (cursor) pagination assuming the last item on Page 1 had `emp_id = 10`.",
        solution: `SELECT emp_id, full_name\nFROM employees\nWHERE emp_id > 10\nORDER BY emp_id ASC\nLIMIT 10;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Why must `LIMIT` and `OFFSET` always be paired with a deterministic `ORDER BY`?",
        answer:
          "Without a unique `ORDER BY`, PostgreSQL can return rows in arbitrary order across requests, causing items to appear on multiple pages or disappear between pages.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare Offset Pagination (`OFFSET/LIMIT`) vs. Keyset (Cursor) Pagination.",
        answer:
          "Offset pagination is simple and supports jumping to arbitrary page numbers, but slows down linearly with deep offsets and shifts if rows are inserted. Keyset pagination (`WHERE id > last_id LIMIT n`) stays constant-time O(log N) via indexes.",
      },
      {
        difficulty: "Advanced",
        category: "Scenario",
        question: "An admin table query `ORDER BY created_at DESC LIMIT 20 OFFSET 500000` takes 4 seconds. Why and how do you optimize it?",
        answer:
          "PostgreSQL still scans and sorts/walks 500,020 rows before discarding 500,000 of them. Switching to cursor pagination `WHERE (created_at, id) < ($last_ts, $last_id) ORDER BY created_at DESC, id DESC LIMIT 20` with a composite index solves it.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to retrieve the 2nd and 3rd most expensive products from `products`.",
        answer: "SELECT name, price FROM products ORDER BY price DESC, id ASC LIMIT 2 OFFSET 1;",
      },
    ],
  }),

  makeSqlTopic({
    num: 14,
    slug: "update",
    module: MOD,
    title: "UPDATE",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["dml", "update", "mvcc", "returning"],
    simpleAnalogy:
      "`UPDATE` is like correcting an address on an existing customer card—you find the exact card with `WHERE` and overwrite only the fields that changed.",
    interviewPitch:
      "`UPDATE` modifies existing rows matching a `WHERE` predicate. Under PostgreSQL's MVCC engine, `UPDATE` doesn't overwrite bytes in place—it marks the old row version dead and writes a new tuple version, supporting `RETURNING` and `UPDATE ... FROM` joins.",
    definition:
      "`UPDATE` is a DML command that alters one or more column values on existing rows that satisfy an optional `WHERE` clause.",
    whyItMatters:
      "Used in every state transition (changing order status, incrementing balances, editing profiles)—and missing `WHERE` updates the entire table!",
    flowSteps: [
      "Locate target rows matching WHERE condition",
      "PostgreSQL marks old tuple expired (MVCC) and writes new version",
      "Constraints and triggers validate new row",
      "Indexes updated (unless HOT update applies)",
      "Optional RETURNING returns updated columns",
    ],
    code: `-- Give Engineering a 10% raise and inspect updated rows
UPDATE employees
SET salary = salary * 1.10,
    department = 'Platform Engineering'
WHERE emp_id = 1
RETURNING emp_id, full_name, salary;`,
    expectedOutput: ` emp_id |  full_name  |  salary
--------+-------------+-----------
      1 | Aarav Mehta | 104500.00`,
    codeWalkthrough: [
      "Always test your `WHERE` condition with a `SELECT` first before running `UPDATE` in production.",
      "PostgreSQL supports `UPDATE target SET ... FROM other_table WHERE ...` for cross-table updates.",
      "Wrap critical multi-row updates in `BEGIN; ... ROLLBACK/COMMIT;`.",
    ],
    practicalUseCases: [
      "Transitioning an order from `'pending'` to `'paid'`.",
      "Bulk updating product prices from a staging table using `UPDATE ... FROM`.",
    ],
    commonMistakes: [
      "Forgetting the `WHERE` clause and accidentally overwriting every single row in the table.",
      "Using `AND` instead of commas `,` between multiple `SET col1 = val1, col2 = val2` assignments.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Update employee with `emp_id = 2` so their `salary` becomes `92000`.",
        solution: `UPDATE employees SET salary = 92000 WHERE emp_id = 2;`,
      },
      {
        difficulty: "Intermediate",
        question: "Increase the salary of all `'Engineering'` employees by 5% and return their `emp_id` and new `salary`.",
        solution: `UPDATE employees\nSET salary = ROUND(salary * 1.05, 2)\nWHERE department = 'Engineering'\nRETURNING emp_id, salary;`,
      },
      {
        difficulty: "Advanced",
        question: "Update `employees.department` using a lookup table `dept_changes(emp_id, new_dept)` via PostgreSQL's `UPDATE ... FROM` syntax.",
        solution: `UPDATE employees e\nSET department = dc.new_dept\nFROM dept_changes dc\nWHERE e.emp_id = dc.emp_id;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What happens if you run an `UPDATE` statement without a `WHERE` clause?",
        answer: "Every single row in the table is updated with the new values.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "How does PostgreSQL execute an `UPDATE` internally compared to an in-place overwrite?",
        answer:
          "Due to MVCC (Multi-Version Concurrency Control), PostgreSQL performs an `UPDATE` as a logical `DELETE` + `INSERT`: it sets `xmax` on the old tuple and writes a new tuple version so concurrent readers still see consistent snapshots.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How do you safely protect yourself when running a manual `UPDATE` on a production PostgreSQL database?",
        answer:
          "First run `SELECT *` with the same `WHERE` clause to verify the exact row count, then execute `BEGIN; UPDATE ...;`, inspect the row count and `RETURNING` output, and only run `COMMIT;` if it matches.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a PostgreSQL query to set `status = 'inactive'` for users who haven't logged in since `'2025-01-01'` and return their `id`s.",
        answer:
          "UPDATE users SET status = 'inactive' WHERE last_login < '2025-01-01' RETURNING id;",
      },
    ],
  }),

  makeSqlTopic({
    num: 15,
    slug: "delete",
    module: MOD,
    title: "DELETE",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["dml", "delete", "returning", "vacuum"],
    simpleAnalogy:
      "`DELETE` is like crossing out specific entries in a ledger one by one—it's thorough and reversible inside a transaction, though slower than tearing out the whole page.",
    interviewPitch:
      "`DELETE` removes rows matching a `WHERE` predicate row-by-row, firing triggers, enforcing foreign keys, and logging every deleted row to WAL. In PostgreSQL, deleted tuples stay on disk as dead tuples until `VACUUM` reclaims their space.",
    definition:
      "`DELETE FROM` is a DML statement that removes specific rows (or all rows if `WHERE` is omitted) from a table while leaving the table structure intact.",
    whyItMatters:
      "Required for removing obsolete records, GDPR erasure, and cascading cleanup—while soft deletes (`deleted_at`) are often preferred for audit trails.",
    flowSteps: [
      "Evaluate WHERE predicate to find matching rows",
      "Check Foreign Key constraints (RESTRICT / CASCADE)",
      "Mark matching tuple versions dead (`xmax`) & log to WAL",
      "Fire ON DELETE triggers if defined",
      "VACUUM later reclaims dead tuple space",
    ],
    code: `-- Delete a specific employee and inspect deleted row
DELETE FROM employees
WHERE emp_id = 3
RETURNING emp_id, full_name;

-- Delete with join condition using USING in PostgreSQL
DELETE FROM orders o
USING customers c
WHERE o.customer_id = c.id AND c.is_banned = TRUE;`,
    expectedOutput: ` emp_id | full_name
--------+-----------
      3 | Rohan Das`,
    codeWalkthrough: [
      "`DELETE FROM table;` without `WHERE` deletes every row one-by-one and writes full WAL logs.",
      "PostgreSQL uses `DELETE FROM a USING b WHERE ...` instead of MySQL's `DELETE a FROM a JOIN b`.",
      "Deleting millions of rows leaves dead tuples (`bloat`); run `VACUUM` or consider partitioning / `TRUNCATE`.",
    ],
    practicalUseCases: [
      "Deleting expired session tokens (`DELETE FROM sessions WHERE expires_at < NOW()`).",
      "Removing test records inside `BEGIN ... ROLLBACK`.",
    ],
    commonMistakes: [
      "Forgetting `WHERE` in a `DELETE FROM table` command.",
      "Forgetting that `DELETE` does NOT reset identity/auto-increment counters or immediately shrink disk file size.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Delete the employee whose `email` is `'rohan@corp.com'`.",
        solution: `DELETE FROM employees WHERE email = 'rohan@corp.com';`,
      },
      {
        difficulty: "Intermediate",
        question: "Delete all rows from `sessions` older than 30 days and return their `session_id`s.",
        solution: `DELETE FROM sessions\nWHERE created_at < NOW() - INTERVAL '30 days'\nRETURNING session_id;`,
      },
      {
        difficulty: "Advanced",
        question: "Delete all `order_items` belonging to cancelled orders using PostgreSQL's `USING` syntax.",
        solution: `DELETE FROM order_items oi\nUSING orders o\nWHERE oi.order_id = o.id\n  AND o.status = 'cancelled';`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Does `DELETE FROM users;` immediately free disk space back to the operating system in PostgreSQL?",
        answer:
          "No. `DELETE` marks rows as dead tuples for MVCC visibility. `VACUUM` makes that space reusable inside the table file, while `VACUUM FULL` or `TRUNCATE` returns disk space to the OS.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between a Hard Delete (`DELETE`) and a Soft Delete (`deleted_at`)?",
        answer:
          "Hard delete physically removes rows via `DELETE`. Soft delete sets a flag/timestamp (`UPDATE users SET deleted_at = NOW()`), preserving audit history and allowing easy undelete, at the cost of filtering `WHERE deleted_at IS NULL` in queries.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You delete 10 million old log rows from a 12-million-row table, and queries are still slow. What happened?",
        answer:
          "Table bloat from 10 million dead tuples and bloated indexes. Running `VACUUM ANALYZE` (or `VACUUM FULL` during maintenance) cleans dead tuples and updates planner statistics.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query to delete all notifications marked `is_read = TRUE` created before `'2026-01-01'`.",
        answer: "DELETE FROM notifications WHERE is_read = TRUE AND created_at < '2026-01-01';",
      },
    ],
  }),

  makeSqlTopic({
    num: 16,
    slug: "truncate",
    module: MOD,
    title: "TRUNCATE",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["ddl", "truncate", "restart-identity"],
    simpleAnalogy:
      "`DELETE` shreds every page of a notebook one line at a time. `TRUNCATE` throws away all the filled pages instantly and swaps in blank paper while keeping the notebook cover.",
    interviewPitch:
      "`TRUNCATE` is a fast DDL command that empties an entire table instantly by deallocating its data pages rather than scanning rows. In PostgreSQL, it is transactional, supports `RESTART IDENTITY` to reset sequences, and `CASCADE` to clear referencing tables.",
    definition:
      "`TRUNCATE TABLE` is a DDL command that rapidly removes all rows from a table (and optionally resets identity sequences) while preserving the table schema, indexes, and constraints.",
    whyItMatters:
      "Clearing millions of rows from staging tables or test suites takes milliseconds with `TRUNCATE` instead of minutes with `DELETE`.",
    flowSteps: [
      "Acquire ACCESS EXCLUSIVE lock on the table",
      "Deallocate underlying table heap & index files",
      "Optionally reset identity sequences (RESTART IDENTITY)",
      "Immediately reclaim disk space back to the OS",
    ],
    code: `-- Fast empty table and reset auto-increment IDs back to 1
TRUNCATE TABLE staging_events RESTART IDENTITY;

-- Also truncate tables referencing it via Foreign Key
TRUNCATE TABLE departments RESTART IDENTITY CASCADE;`,
    expectedOutput: `TRUNCATE TABLE`,
    codeWalkthrough: [
      "`TRUNCATE` cannot have a `WHERE` clause—it always wipes the whole table.",
      "`RESTART IDENTITY` resets identity/serial counters back to 1 (default is `CONTINUE IDENTITY`).",
      "`TRUNCATE` does NOT fire row-level `ON DELETE` triggers (only statement-level `ON TRUNCATE` triggers).",
    ],
    practicalUseCases: [
      "Resetting database state between automated test runs.",
      "Clearing ETL staging tables after loading data into production.",
    ],
    commonMistakes: [
      "Running `TRUNCATE` on a parent table referenced by a foreign key without `CASCADE` (PostgreSQL blocks it with an error).",
      "Using `TRUNCATE ... CASCADE` carelessly and accidentally wiping child tables!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Empty the `temp_logs` table instantly while keeping its columns and indexes.",
        solution: `TRUNCATE TABLE temp_logs;`,
      },
      {
        difficulty: "Intermediate",
        question: "Empty `orders` and reset its `IDENTITY` ID generator back to 1.",
        solution: `TRUNCATE TABLE orders RESTART IDENTITY;`,
      },
      {
        difficulty: "Advanced",
        question: "Safely truncate `customers` along with any child tables referencing it, resetting all their identity sequences, inside a reversible test transaction.",
        solution: `BEGIN;\nTRUNCATE TABLE customers RESTART IDENTITY CASCADE;\nROLLBACK;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Why is `TRUNCATE` drastically faster than `DELETE FROM table` without a `WHERE` clause?",
        answer:
          "`DELETE` scans every row, generates MVCC dead tuples, and logs every row deletion to WAL. `TRUNCATE` simply unlinks/deallocates the table's storage files in constant time.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Can you roll back a `TRUNCATE` in PostgreSQL?",
        answer:
          "Yes! Unlike MySQL or Oracle where `TRUNCATE` auto-commits, PostgreSQL executes `TRUNCATE` transactionally—so if wrapped in `BEGIN ... ROLLBACK`, all rows are preserved.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why did `TRUNCATE TABLE users;` fail with `cannot truncate a table referenced in a foreign key constraint`?",
        answer:
          "Another table (like `orders`) has a foreign key pointing to `users`. You must truncate the child table too or use `TRUNCATE TABLE users CASCADE;` (with extreme caution).",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a PostgreSQL command to empty `cart_items` and reset its identity counter.",
        answer: "TRUNCATE TABLE cart_items RESTART IDENTITY;",
      },
    ],
  }),

  makeSqlTopic({
    num: 17,
    slug: "drop",
    module: MOD,
    title: "DROP",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["ddl", "drop", "drop-table", "cascade"],
    simpleAnalogy:
      "`TRUNCATE` empties the room; `DROP` bulldozes the entire room—walls, furniture, nameplate, and blueprints—so it no longer exists.",
    interviewPitch:
      "`DROP` is a DDL command that permanently destroys database objects (`DROP TABLE`, `DROP DATABASE`, `DROP INDEX`, `DROP VIEW`). It deletes both the data and the schema metadata; `IF EXISTS` avoids errors when absent and `CASCADE` drops dependent views/FKs.",
    definition:
      "`DROP` is a destructive DDL statement that completely removes a database object (table, database, index, schema, or view) and its stored data from the database.",
    whyItMatters:
      "Used when retiring legacy tables or cleaning up temporary objects—and dangerous if executed without backups or `RESTRICT` awareness.",
    flowSteps: [
      "Verify dependent objects (Foreign Keys, Views)",
      "Fail if dependencies exist (default RESTRICT) unless CASCADE used",
      "Remove metadata from PostgreSQL system catalogs",
      "Unlink storage files and reclaim disk space",
    ],
    code: `-- Safe drop of a table if it exists
DROP TABLE IF EXISTS temp_import;

-- Drop a table along with dependent views/foreign keys
DROP TABLE IF EXISTS legacy_users CASCADE;

-- Drop a database (must be disconnected from it first)
DROP DATABASE IF EXISTS old_staging_db;`,
    expectedOutput: `DROP TABLE
DROP TABLE
DROP DATABASE`,
    codeWalkthrough: [
      "`IF EXISTS` prevents script failures when the object does not exist.",
      "Default behavior is `RESTRICT` (refuses to drop if views or foreign keys depend on it).",
      "`CASCADE` automatically drops dependent objects (views, FK constraints on child tables)—inspect carefully before running!",
    ],
    practicalUseCases: [
      "Tearing down deprecated tables in a `down` migration.",
      "Cleaning up scratch/staging databases after testing.",
    ],
    commonMistakes: [
      "Running `DROP DATABASE` while still connected to that exact database (connect to `postgres` first).",
      "Blindly adding `CASCADE` and accidentally destroying critical views or foreign keys.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Write a command to safely drop a table named `scratch_pad` only if it exists.",
        solution: `DROP TABLE IF EXISTS scratch_pad;`,
      },
      {
        difficulty: "Intermediate",
        question: "Drop a table `old_orders` along with any dependent views or foreign key constraints referencing it.",
        solution: `DROP TABLE IF EXISTS old_orders CASCADE;`,
      },
      {
        difficulty: "Advanced",
        question: "In PostgreSQL, write a command to drop a database `qa_db` even if active client connections are still attached (`WITH (FORCE)` in PG 13+).",
        solution: `DROP DATABASE IF EXISTS qa_db WITH (FORCE);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What happens to indexes, constraints, and triggers attached to a table when you run `DROP TABLE`?",
        answer: "They are all permanently deleted along with the table and its data.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between `DROP TABLE tbl RESTRICT` and `DROP TABLE tbl CASCADE`?",
        answer:
          "`RESTRICT` (default) aborts the drop if any view or foreign key depends on the table. `CASCADE` automatically drops all dependent views and foreign key constraints along with the table.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Someone accidentally runs `DROP TABLE orders;` inside an interactive `BEGIN;` block in PostgreSQL. Is the data lost?",
        answer:
          "Not until `COMMIT;`! Running `ROLLBACK;` inside that transaction restores both the table definition and all of its rows.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a command to safely drop an index named `idx_old_email` if it exists.",
        answer: "DROP INDEX IF EXISTS idx_old_email;",
      },
    ],
  }),
];
