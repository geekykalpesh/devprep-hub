import { dq, makeDbmsTopic } from "./helper.js";

export const dbmsPart2KeysNormalization = [
  makeDbmsTopic(
    3,
    "relational-model-and-keys",
    "Relational Model & Keys",
    "Beginner",
    ["relational-model", "keys", "integrity", "relational-algebra"],
    [
      dq(
        21,
        "What are Relation, Tuple, Attribute, Domain, Degree, and Cardinality?",
        "In relational theory (Codd's model), a Relation is a Table, a Tuple is a Row, an Attribute is a Column, and a Domain is the set of allowed atomic values for a column. Degree is the total number of columns (attributes), while Cardinality is the total number of rows (tuples) currently in the table."
      ),
      dq(
        22,
        "What are the four Relational Integrity Constraints?",
        "Integrity constraints keep invalid data out of your database automatically: Domain Constraint restricts column values by type/range (e.g., `CHECK (age >= 18)`); Key Constraint forbids duplicate key values; Entity Integrity states no primary key column can ever be NULL; Referential Integrity guarantees every non-NULL foreign key matches an existing primary key in the parent table."
      ),
      dq(
        23,
        "What is the difference between Super Key, Candidate Key, Primary Key, and Alternate Key?",
        "These four keys form a narrowing hierarchy from 'any identifying column set' down to the one key chosen as the table's main ID.",
        {
          headers: ["Key Type", "Definition", "Example on Users(id, email, phone, name)"],
          rows: [
            ["Super Key", "Any column or combination that uniquely identifies a row", "{id}, {email}, {id, name}, {email, phone}"],
            ["Candidate Key", "Minimal Super Key (no unnecessary extra columns)", "{id}, {email}, {phone}"],
            ["Primary Key", "The single Candidate Key chosen as main identifier (NOT NULL)", "{id}"],
            ["Alternate Key", "Remaining Candidate Keys not picked as Primary Key", "{email}, {phone} (enforced with UNIQUE)"],
          ],
        }
      ),
      dq(
        24,
        "What is a Composite Key vs a Compound Key?",
        "A Composite Key uses two or more columns together to uniquely identify a row (for example `(student_id, course_id)` in `enrollments`). Note: 'Compound Key' is often used when each part of that composite key is itself a Foreign Key pointing to another table."
      ),
      dq(
        25,
        "What is a Surrogate Key vs a Natural Key?",
        "A Natural Key comes from real-world business data (like `email`, `SSN`, or `ISBN`), whereas a Surrogate Key is an artificial system-generated ID (like `user_id INT GENERATED ALWAYS AS IDENTITY` or a `UUID`). Surrogate keys are preferred in production because real-world attributes (like emails or phone numbers) can change over time."
      ),
      dq(
        26,
        "What is the difference between a Primary Key and a Unique Key?",
        "Both prevent duplicate values, but Primary Key acts as the table's single canonical identifier and strictly forbids NULLs.",
        {
          headers: ["Feature", "Primary Key", "Unique Key"],
          rows: [
            ["How many per table?", "At most 1", "Multiple allowed"],
            ["Allows NULL?", "Never", "Yes (in PostgreSQL, multiple NULLs are distinct unless NULLS NOT DISTINCT)"],
            ["Index Created", "Automatic unique index (clustered in some DBs)", "Automatic unique non-clustered index"],
            ["Purpose", "Main row identity & FK target", "Enforce business uniqueness (email, slug)"],
          ],
        }
      ),
      dq(
        27,
        "How does a Foreign Key maintain Referential Integrity (CASCADE, SET NULL, RESTRICT)?",
        "A Foreign Key ensures a child row cannot reference a missing parent row. If you try to delete a parent row that still has child rows, `RESTRICT` / `NO ACTION` (default) blocks the delete, `ON DELETE CASCADE` deletes the child rows too, and `ON DELETE SET NULL` keeps the child rows while setting their FK column to NULL.",
        `CREATE TABLE comments (
  comment_id INT PRIMARY KEY,
  post_id INT NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
  author_id INT REFERENCES users(user_id) ON DELETE SET NULL
);`
      ),
      dq(
        28,
        "What are the core Relational Algebra operations?",
        "Relational Algebra is the mathematical foundation behind SQL queries: Selection (σ) filters rows (like `WHERE`); Projection (π) picks columns (like `SELECT col1, col2`); Union (∪), Set Difference (−), and Cartesian Product (×) combine two sets; Join (⋈) merges matching tuples across relations."
      ),
      dq(
        29,
        "What is the difference between Theta Join, Equi Join, and Natural Join?",
        "A Theta Join (`A ⋈_θ B`) combines tables using any comparison operator (`<`, `>`, `!=`, `=`). An Equi Join is a Theta Join that uses only equality (`=`). A Natural Join automatically joins on all columns having the exact same name in both tables and merges the duplicate column—avoid Natural Join in production SQL because adding a column with a matching name later silently changes join behavior!"
      ),
      dq(
        30,
        "What are Codd's Rules in essence for interviews?",
        "Dr. E.F. Codd defined 12 rules (numbered 0 to 12) specifying what makes a database truly relational. The core takeaways interviewers expect: all data—including metadata—is represented solely in tables (Information Rule), every single value is accessible by table name + primary key + column name (Guaranteed Access), NULLs represent missing info systematically, and the DB provides a high-level relational language (SQL) plus logical/physical data independence."
      ),
    ]
  ),
  makeDbmsTopic(
    4,
    "functional-dependencies-normalization",
    "Functional Dependencies & Normalization",
    "Intermediate",
    ["normalization", "1nf", "2nf", "3nf", "bcnf", "functional-dependency"],
    [
      dq(
        31,
        "What are Data Redundancy and Update, Insertion, and Deletion Anomalies?",
        "When unrelated facts are crammed into one flat table (e.g., storing `dept_name` and `dept_head` on every `employee` row), the same department info repeats hundreds of times. This causes Insertion Anomaly (cannot create a new department until at least one employee joins), Update Anomaly (changing `dept_head` requires updating every row or leaving inconsistent copies), and Deletion Anomaly (deleting the last employee wipes out the department's existence)."
      ),
      dq(
        32,
        "What is a Functional Dependency (X -> Y)?",
        "A Functional Dependency `X -> Y` ('X functionally determines Y') means that whenever two rows have the same value for attribute set `X`, they must also have the same value for `Y`. For example, in `Employees(emp_id, name, dept_id)`, `emp_id -> name` holds because one employee ID maps to exactly one employee name."
      ),
      dq(
        33,
        "What are Partial Dependency and Transitive Dependency?",
        "In a table with composite key `(student_id, course_id)`: a Partial Dependency occurs when a non-key attribute depends on only part of the candidate key (e.g., `student_id -> student_name`). A Transitive Dependency occurs when `A -> B` and `B -> C` (where `B` is not a candidate key), meaning non-key attribute `C` depends indirectly on key `A` through `B` (e.g., `emp_id -> dept_id -> dept_head`)."
      ),
      dq(
        34,
        "What is Attribute Closure (X+) and how is it used to find Candidate Keys?",
        "Attribute Closure `X+` is the complete set of all attributes you can uniquely determine starting from `X` using known functional dependencies (Armstrong's Axioms: Reflexivity, Augmentation, Transitivity). If `X+` contains every column of the table, then `X` is a Super Key; if no proper subset of `X` covers the whole table, `X` is a Candidate Key."
      ),
      dq(
        35,
        "What is Normalization and what is First Normal Form (1NF)?",
        "Normalization is the systematic process of decomposing tables to remove redundancy and anomalies. A table is in 1NF if every cell holds a single atomic value (no comma-separated lists, nested arrays, or repeating column groups like `phone1, phone2`) and rows have a unique primary key.",
        `-- Violates 1NF: users(user_id, name, skills='JS, SQL, React')
-- Fixed 1NF: move multi-valued skills into a separate table
CREATE TABLE user_skills (
  user_id INT REFERENCES users(user_id),
  skill VARCHAR(50) NOT NULL,
  PRIMARY KEY (user_id, skill)
);`
      ),
      dq(
        36,
        "What is Second Normal Form (2NF)?",
        "A table is in 2NF if it is in 1NF and has NO partial dependencies—meaning every non-prime attribute depends on the ENTIRE candidate key, not just half of a composite key. Any table with a single-column primary key in 1NF is automatically in 2NF."
      ),
      dq(
        37,
        "What is Third Normal Form (3NF)?",
        "A table is in 3NF if it is in 2NF and has NO transitive dependencies (no non-prime attribute determines another non-prime attribute). Shortcut rule for `X -> Y` in 3NF: either `X` is a super key OR `Y` is a prime attribute (part of some candidate key).",
        `-- Violates 3NF: emp_id -> dept_id -> dept_location
-- Fixed 3NF: split departments into its own table
CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_location VARCHAR(80) NOT NULL
);

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  dept_id INT REFERENCES departments(dept_id)
);`
      ),
      dq(
        38,
        "What is BCNF (Boyce-Codd Normal Form) and how does it differ from 3NF?",
        "BCNF is a stricter version of 3NF: for EVERY non-trivial functional dependency `X -> Y`, `X` MUST be a Super Key (no exceptions for prime attributes on the right side). Every BCNF table is in 3NF, while 3NF guarantees dependency preservation whereas BCNF occasionally sacrifices dependency preservation for zero redundancy.",
        {
          headers: ["Normal Form", "Rule Summary", "Eliminates", "Key Properties"],
          rows: [
            ["1NF", "Atomic values, no repeating groups", "Multi-valued cells", "Foundation of relational tables"],
            ["2NF", "1NF + No partial dependency", "Non-key depending on part of composite key", "Always dependency preserving & lossless"],
            ["3NF", "2NF + No transitive dependency", "Non-key -> Non-key", "Always lossless & dependency preserving"],
            ["BCNF", "For every X -> Y, X is a Super Key", "Any dependency from non-super-key", "Zero FD redundancy; lossless join"],
          ],
        }
      ),
      dq(
        39,
        "What are Lossless-Join Decomposition and Dependency Preservation?",
        "When you split table `R` into `R1` and `R2`: Lossless-Join ensures joining `R1 ⋈ R2` reconstructs the exact original rows without creating fake extra ('spurious') rows (guaranteed if `R1 ∩ R2` is a super key of either `R1` or `R2`). Dependency Preservation ensures all functional dependencies can still be checked within individual tables without needing expensive joins."
      ),
      dq(
        40,
        "What is Denormalization and when is it used (OLTP vs OLAP)?",
        "Denormalization deliberately re-introduces controlled duplicate columns or pre-joined summary tables to speed up read-heavy queries by avoiding multi-table JOINs. OLTP systems (user apps, checkout, banking) stay normalized (3NF) for fast, consistent writes, whereas OLAP systems (analytics warehouses, BI dashboards) often denormalize into Star or Snowflake schemas for fast aggregation."
      ),
    ]
  ),
];
