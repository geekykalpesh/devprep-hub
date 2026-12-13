import { makeSqlTopic, sq } from "./helper.js";

export const sqlPart1BasicsTablesDml = [
  makeSqlTopic(
    1,
    "sql-basics-databases-schemas",
    "SQL Basics, Databases & Schemas",
    "Beginner",
    ["basics", "databases", "schemas", "ddl"],
    [
      sq(
        1,
        "What is SQL and why do we use PostgreSQL?",
        "SQL (Structured Query Language) is the standard language used to create databases, define tables, and read or modify relational data. PostgreSQL is an open-source relational database management system (RDBMS) known for strong SQL standards compliance, ACID transactions, JSONB support, window functions, and reliability in production apps.",
        `-- Check your PostgreSQL version and active database
SELECT version();
SELECT current_database(), current_user;`
      ),
      sq(
        2,
        "What are the five SQL command categories (DDL, DML, DQL, DCL, TCL)?",
        "SQL commands are grouped by what they control: DDL defines structure, DML modifies rows, DQL queries data, DCL manages permissions, and TCL manages transactions safely.",
        {
          headers: ["Category", "Full Form", "Common Commands", "What It Does"],
          rows: [
            ["DDL", "Data Definition Language", "CREATE, ALTER, DROP, TRUNCATE", "Creates or changes tables, schemas, indexes"],
            ["DML", "Data Manipulation Language", "INSERT, UPDATE, DELETE", "Adds, updates, or deletes table rows"],
            ["DQL", "Data Query Language", "SELECT", "Reads and filters data from tables"],
            ["TCL", "Transaction Control Language", "BEGIN, COMMIT, ROLLBACK, SAVEPOINT", "Commits or undoes a group of changes"],
            ["DCL", "Data Control Language", "GRANT, REVOKE", "Controls user access and privileges"],
          ],
        }
      ),
      sq(
        3,
        "What is the difference between a database, a schema, and a table in PostgreSQL?",
        "A PostgreSQL server (cluster) holds multiple isolated databases. Inside one database, schemas act like folders that organize tables, views, and functions cleanly without name collisions (every new database starts with a default schema named public). Inside a schema, tables store rows and columns.",
        `-- Structure hierarchy in PostgreSQL:
-- PostgreSQL Server -> Database (shop_db) -> Schema (sales) -> Table (orders)
SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_schema NOT IN ('pg_catalog', 'information_schema');`
      ),
      sq(
        4,
        "What are the most common PostgreSQL data types?",
        "Choosing the right data type keeps storage compact and prevents invalid values from entering your table. In PostgreSQL, prefer VARCHAR(n) or TEXT for strings, INTEGER or BIGINT for whole numbers, NUMERIC(p, s) for exact money calculations, BOOLEAN for flags, and TIMESTAMPTZ for timestamps.",
        {
          headers: ["Category", "Data Type", "Example Value", "Best Used For"],
          rows: [
            ["Whole Number", "INTEGER / BIGINT", "42, 9000000000", "IDs, counts, quantities"],
            ["Auto ID", "INT GENERATED ALWAYS AS IDENTITY", "1, 2, 3", "Modern auto-increment primary keys"],
            ["Exact Decimal", "NUMERIC(10, 2)", "1499.95", "Prices, salaries, bank balances"],
            ["Text", "VARCHAR(100) / TEXT", "'Kartik'", "Names, emails, descriptions"],
            ["Boolean", "BOOLEAN", "true / false", "Flags like is_active, is_verified"],
            ["Date & Time", "DATE / TIMESTAMPTZ", "'2026-05-01'", "Birthdates, created_at timestamps"],
            ["JSON", "JSONB", "'{\"role\":\"dev\"}'::jsonb", "Flexible semi-structured attributes"],
          ],
        }
      ),
      sq(
        5,
        "How do you create, list, and delete a database?",
        "Use CREATE DATABASE to create a new database and DROP DATABASE to remove it completely. Always check IF EXISTS / IF NOT EXISTS so scripts do not crash when re-run.",
        `-- Create a new database
CREATE DATABASE company_db;

-- Drop a database safely if it exists
DROP DATABASE IF EXISTS test_db;`
      ),
      sq(
        6,
        "How do you create a schema and create tables inside it?",
        "Use CREATE SCHEMA to group related tables (for example auth, sales, or analytics). You can reference a table in a schema using schema_name.table_name.",
        `-- Create a schema
CREATE SCHEMA IF NOT EXISTS hr;

-- Create a table inside the hr schema
CREATE TABLE hr.departments (
  dept_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  dept_name VARCHAR(80) NOT NULL UNIQUE
);`
      ),
      sq(
        7,
        "What is search_path and how does it work in PostgreSQL?",
        "search_path is a PostgreSQL setting that lists which schemas PostgreSQL checks (in order) when you write a table name without a schema prefix. By default it checks \"$user\" and then public.",
        `-- Check current search_path
SHOW search_path;

-- Prioritize hr schema, then public
SET search_path TO hr, public;

-- Now this resolves to hr.departments automatically
SELECT * FROM departments;`
      ),
      sq(
        8,
        "How do you rename or drop a schema?",
        "ALTER SCHEMA renames an existing schema or changes its owner. DROP SCHEMA removes an empty schema, while adding CASCADE deletes the schema along with every table and object inside it—use CASCADE very carefully.",
        `-- Rename schema
ALTER SCHEMA hr RENAME TO people_ops;

-- Drop only if empty
DROP SCHEMA IF EXISTS temp_schema;

-- Drop schema and all tables inside it
DROP SCHEMA IF EXISTS people_ops CASCADE;`
      ),
      sq(
        9,
        "Practice: Write queries to create an e-commerce database schema setup.",
        "Task: Create a database named ecommerce_db, create two schemas (store and analytics), set search_path to store and public, and verify your active schema.",
        `-- Practice Solution:
CREATE DATABASE ecommerce_db;
-- Connect to ecommerce_db in psql using: \\c ecommerce_db

CREATE SCHEMA IF NOT EXISTS store;
CREATE SCHEMA IF NOT EXISTS analytics;

SET search_path TO store, public;
SELECT current_schema();`
      ),
      sq(
        10,
        "Practice: Create a user access grant and inspect tables inside a schema.",
        "Task: Grant USAGE on schema store and SELECT on all future or existing tables in store to a read-only role named analyst_role, then list schemas in the current database.",
        `-- Practice Solution:
CREATE ROLE analyst_role;
GRANT USAGE ON SCHEMA store TO analyst_role;
GRANT SELECT ON ALL TABLES IN SCHEMA store TO analyst_role;

-- List all custom schemas
SELECT schema_name
FROM information_schema.schemata
WHERE schema_name NOT LIKE 'pg_%'
  AND schema_name <> 'information_schema';`
      ),
    ]
  ),
  makeSqlTopic(
    2,
    "tables-and-constraints",
    "Tables & Constraints",
    "Beginner",
    ["create table", "constraints", "keys", "alter table"],
    [
      sq(
        11,
        "How do you create a table with proper columns and constraints?",
        "CREATE TABLE defines the table name, each column's name and data type, and optional rules (constraints) that enforce data integrity automatically at the database level.",
        `CREATE TABLE employees (
  emp_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  department VARCHAR(60) DEFAULT 'Engineering',
  salary NUMERIC(10, 2) NOT NULL CHECK (salary > 0),
  joined_on DATE DEFAULT CURRENT_DATE
);`
      ),
      sq(
        12,
        "What is the difference between SERIAL and GENERATED ALWAYS AS IDENTITY?",
        "Both create auto-incrementing integer primary keys, but GENERATED ALWAYS AS IDENTITY follows the SQL standard and prevents accidental manual ID inserts unless explicitly overridden. PostgreSQL recommends identity columns for new tables.",
        `CREATE TABLE products (
  product_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);

-- Legacy style (still common in older codebases):
-- product_id SERIAL PRIMARY KEY`
      ),
      sq(
        13,
        "What are PRIMARY KEY, NOT NULL, and UNIQUE constraints?",
        "PRIMARY KEY uniquely identifies every row in a table (it combines UNIQUE + NOT NULL, and a table can have only one primary key). NOT NULL forbids missing values, while UNIQUE ensures no two rows share the same value (for example, emails or usernames).",
        `CREATE TABLE users (
  user_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username VARCHAR(40) NOT NULL UNIQUE,
  email VARCHAR(120) NOT NULL UNIQUE,
  bio TEXT -- optional, allows NULL
);`
      ),
      sq(
        14,
        "What is a Composite Primary Key?",
        "A composite primary key uses two or more columns together to uniquely identify each row. It is commonly used in many-to-many junction tables like enrollments (student_id + course_id) so a student cannot enroll in the same course twice.",
        `CREATE TABLE enrollments (
  student_id INT NOT NULL,
  course_id INT NOT NULL,
  enrolled_at DATE DEFAULT CURRENT_DATE,
  PRIMARY KEY (student_id, course_id)
);`
      ),
      sq(
        15,
        "How do CHECK and DEFAULT constraints work?",
        "DEFAULT supplies a fallback value when an INSERT omits that column. CHECK validates a Boolean condition on every INSERT or UPDATE and rejects the query if the condition is false.",
        `CREATE TABLE orders (
  order_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'paid', 'shipped', 'cancelled')),
  quantity INT NOT NULL CHECK (quantity >= 1),
  total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0)
);`
      ),
      sq(
        16,
        "What is a FOREIGN KEY and what do ON DELETE CASCADE and ON DELETE SET NULL do?",
        "A FOREIGN KEY links a column in a child table to a PRIMARY KEY (or UNIQUE column) in a parent table so orphan references cannot exist. ON DELETE rules define what happens to child rows when the parent row is deleted.",
        `CREATE TABLE departments (
  dept_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  dept_name VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE staff (
  staff_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  dept_id INT REFERENCES departments(dept_id) ON DELETE SET NULL
  -- Use ON DELETE CASCADE if child rows should be deleted with parent
);`
      ),
      sq(
        17,
        "How do you alter an existing table (add, rename, modify, or drop columns)?",
        "ALTER TABLE updates a table's structure without recreating it. You can add columns, rename columns or the table itself, change a data type, add or drop constraints, or remove columns.",
        `-- Add a column
ALTER TABLE employees ADD COLUMN phone VARCHAR(20);

-- Rename a column
ALTER TABLE employees RENAME COLUMN phone TO mobile_number;

-- Change data type or add a constraint
ALTER TABLE employees ALTER COLUMN mobile_number TYPE VARCHAR(30);
ALTER TABLE employees ADD CONSTRAINT chk_min_salary CHECK (salary >= 10000);

-- Drop a column
ALTER TABLE employees DROP COLUMN IF EXISTS mobile_number;`
      ),
      sq(
        18,
        "How do you rename or drop a table safely?",
        "Use ALTER TABLE ... RENAME TO to rename a table, and DROP TABLE IF EXISTS to delete it. Add CASCADE if other tables have foreign keys referencing it (this drops those dependent constraints).",
        `ALTER TABLE staff RENAME TO team_members;

DROP TABLE IF EXISTS old_logs;
DROP TABLE IF EXISTS departments CASCADE;`
      ),
      sq(
        19,
        "Practice: Write DDL queries to design a Customers and Orders schema.",
        "Task: Create a customers table (cust_id, name, email unique, created_at default) and an orders table referencing customers with ON DELETE CASCADE, ensuring amount > 0.",
        `-- Practice Solution:
CREATE TABLE customers (
  cust_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE customer_orders (
  order_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cust_id INT NOT NULL REFERENCES customers(cust_id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'placed',
  ordered_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`
      ),
      sq(
        20,
        "Practice: Modify an existing table to add a discount column and enforce rules.",
        "Task: Using ALTER TABLE on customer_orders, add a discount_pct column defaulting to 0 with a CHECK constraint between 0 and 50, then rename customer_orders to orders_v2.",
        `-- Practice Solution:
ALTER TABLE customer_orders
  ADD COLUMN discount_pct INT NOT NULL DEFAULT 0
  ADD CONSTRAINT chk_discount_range CHECK (discount_pct BETWEEN 0 AND 50);

ALTER TABLE customer_orders RENAME TO orders_v2;`
      ),
    ]
  ),
  makeSqlTopic(
    3,
    "insert-update-delete-truncate",
    "INSERT, UPDATE, DELETE & TRUNCATE",
    "Beginner",
    ["insert", "update", "delete", "truncate", "crud"],
    [
      sq(
        21,
        "How do you insert a single row and multiple rows using INSERT INTO?",
        "INSERT INTO adds new rows to a table. Always list the target column names explicitly so your query stays safe even if new columns are added later. You can insert multiple rows in one statement by separating value tuples with commas.",
        `-- Single row insert
INSERT INTO employees (full_name, email, department, salary)
VALUES ('Aarav Sharma', 'aarav@company.com', 'Engineering', 85000);

-- Multi-row insert (faster than separate statements)
INSERT INTO employees (full_name, email, department, salary)
VALUES
  ('Priya Nair', 'priya@company.com', 'Product', 92000),
  ('Rohan Mehta', 'rohan@company.com', 'Design', 74000),
  ('Neha Kapoor', 'neha@company.com', 'Engineering', 98000);`
      ),
      sq(
        22,
        "How does INSERT ... RETURNING work in PostgreSQL?",
        "PostgreSQL lets you append RETURNING to INSERT, UPDATE, or DELETE so the database immediately returns the generated ID or modified row values without needing a second SELECT query.",
        `INSERT INTO employees (full_name, email, department, salary)
VALUES ('Vikram Joshi', 'vikram@company.com', 'Engineering', 88000)
RETURNING emp_id, full_name, joined_on;`
      ),
      sq(
        23,
        "How do you insert rows from another table using INSERT INTO ... SELECT?",
        "You can copy or transform rows from one table into another in a single query by replacing VALUES with a SELECT statement whose columns match in order and compatible type.",
        `CREATE TABLE archived_employees (
  emp_id INT PRIMARY KEY,
  full_name VARCHAR(100),
  department VARCHAR(60)
);

INSERT INTO archived_employees (emp_id, full_name, department)
SELECT emp_id, full_name, department
FROM employees
WHERE department = 'Design';`
      ),
      sq(
        24,
        "What is Upsert (INSERT ... ON CONFLICT DO UPDATE / DO NOTHING)?",
        "Upsert inserts a row if no unique/primary-key conflict exists, or updates/skips the existing row if a conflict occurs. In PostgreSQL, EXCLUDED refers to the incoming values that failed to insert.",
        `-- Insert new product or update stock if SKU already exists
INSERT INTO inventory (sku, product_name, stock)
VALUES ('SKU-101', 'Mechanical Keyboard', 25)
ON CONFLICT (sku)
DO UPDATE SET
  stock = inventory.stock + EXCLUDED.stock,
  product_name = EXCLUDED.product_name;

-- Or ignore duplicates silently
INSERT INTO subscribers (email)
VALUES ('user@example.com')
ON CONFLICT (email) DO NOTHING;`
      ),
      sq(
        25,
        "How do you update single or multiple columns with UPDATE ... WHERE?",
        "UPDATE modifies existing rows. Always write a WHERE clause unless you genuinely intend to update every row in the table. Tip: run a SELECT with the exact same WHERE clause first to verify which rows will be affected.",
        `-- Give a 10% raise to Engineering employees earning under 90000
UPDATE employees
SET salary = salary * 1.10,
    department = 'Core Engineering'
WHERE department = 'Engineering'
  AND salary < 90000
RETURNING emp_id, full_name, salary;`
      ),
      sq(
        26,
        "How do you update one table using values from another table (UPDATE ... FROM)?",
        "PostgreSQL supports UPDATE ... FROM to join another table when computing new column values, making cross-table updates clean and readable.",
        `-- Apply department bonus rate from department_budgets table
UPDATE employees e
SET salary = e.salary + d.bonus_amount
FROM department_budgets d
WHERE e.department = d.dept_name
  AND d.is_eligible = true;`
      ),
      sq(
        27,
        "How do you delete specific rows using DELETE ... WHERE?",
        "DELETE removes rows that match a WHERE condition. Without WHERE, DELETE removes every row in the table (one by one) while keeping the table structure intact.",
        `-- Delete only cancelled orders older than 90 days
DELETE FROM orders
WHERE status = 'cancelled'
  AND ordered_at < NOW() - INTERVAL '90 days'
RETURNING order_id, status;`
      ),
      sq(
        28,
        "What is TRUNCATE and when is RESTART IDENTITY used?",
        "TRUNCATE TABLE quickly empties an entire table by deallocating its data pages instead of deleting row by row. Adding RESTART IDENTITY resets any auto-increment identity/sequence counter back to 1.",
        `-- Remove all rows and reset auto-increment ID to 1
TRUNCATE TABLE temp_events RESTART IDENTITY;

-- If another table has a foreign key pointing here
TRUNCATE TABLE parent_logs CASCADE;`
      ),
      sq(
        29,
        "What is the difference between DELETE, TRUNCATE, and DROP?",
        "DELETE removes filtered rows (DML), TRUNCATE wipes all rows fast (DDL), and DROP removes the entire table definition and data completely (DDL).",
        {
          headers: ["Feature", "DELETE", "TRUNCATE", "DROP"],
          rows: [
            ["Command Type", "DML", "DDL", "DDL"],
            ["WHERE Clause?", "Yes (selective rows)", "No (all rows)", "No (entire table)"],
            ["Speed", "Slower (row-by-row logging)", "Very fast (page deallocation)", "Instant"],
            ["Table Structure", "Kept", "Kept", "Deleted completely"],
            ["Row Triggers Fire?", "Yes (ON DELETE)", "No (only statement triggers)", "No"],
            ["PostgreSQL Rollback?", "Yes (inside BEGIN/ROLLBACK)", "Yes (in PostgreSQL inside transaction)", "Yes (in PostgreSQL inside transaction)"],
          ],
        }
      ),
      sq(
        30,
        "Practice: Write INSERT queries for a complete courses and students setup.",
        "Task: Insert 3 students into students(name, email, city) and 2 courses into courses(title, fee) using multi-row inserts and RETURNING.",
        `-- Practice Solution:
INSERT INTO students (name, email, city)
VALUES
  ('Karan Verma', 'karan@mail.com', 'Pune'),
  ('Sneha Iyer', 'sneha@mail.com', 'Bengaluru'),
  ('Aman Gupta', 'aman@mail.com', 'Delhi')
RETURNING student_id, name;

INSERT INTO courses (title, fee)
VALUES
  ('PostgreSQL Mastery', 4999.00),
  ('React Native Pro', 5999.00)
RETURNING course_id, title;`
      ),
      sq(
        31,
        "Practice: Write UPDATE queries with conditions and safe checks.",
        "Task: Increase course fees by 500 for courses under 5500, and update Karan Verma's city to 'Mumbai' while returning the updated record.",
        `-- Practice Solution:
UPDATE courses
SET fee = fee + 500
WHERE fee < 5500
RETURNING course_id, title, fee;

UPDATE students
SET city = 'Mumbai'
WHERE email = 'karan@mail.com'
RETURNING student_id, name, city;`
      ),
      sq(
        32,
        "Practice: Write safe DELETE and TRUNCATE queries.",
        "Task: Delete students from 'Delhi' who have not enrolled in any course, and clear a staging_imports table while resetting its identity ID.",
        `-- Practice Solution:
DELETE FROM students s
WHERE s.city = 'Delhi'
  AND NOT EXISTS (
    SELECT 1 FROM enrollments e WHERE e.student_id = s.student_id
  )
RETURNING student_id, name;

TRUNCATE TABLE staging_imports RESTART IDENTITY;`
      ),
    ]
  ),
];
