import { dq, makeDbmsTopic } from "./helper.js";

export const dbmsPart1FundamentalsModeling = [
  makeDbmsTopic(
    1,
    "dbms-fundamentals-architecture",
    "DBMS Fundamentals & Architecture",
    "Beginner",
    ["fundamentals", "architecture", "rdbms", "nosql"],
    [
      dq(
        1,
        "What is a DBMS and why do we use it instead of storing data in plain files?",
        "A DBMS (Database Management System) is software that stores, organizes, secures, and retrieves data efficiently. Plain file systems suffer from data duplication, inconsistent updates, slow searching, no concurrent multi-user locking, and weak crash recovery—all of which a DBMS solves out of the box.",
        {
          headers: ["Feature", "Plain File System", "DBMS"],
          rows: [
            ["Data Redundancy", "High (same data repeated across files)", "Controlled via normalization & schemas"],
            ["Concurrent Access", "Risk of file corruption", "Managed via locks, MVCC & transactions"],
            ["Querying", "Requires custom app code per lookup", "Declarative queries (SQL / MQL)"],
            ["Crash Recovery", "Manual or lost changes", "Automatic WAL logs & ACID guarantees"],
            ["Security", "OS folder/file level only", "Fine-grained roles, views, row permissions"],
          ],
        }
      ),
      dq(
        2,
        "What is the difference between DBMS and RDBMS?",
        "A DBMS is any system that manages data (including hierarchical, XML, key-value, or file-based stores), whereas an RDBMS (Relational DBMS like PostgreSQL, MySQL, Oracle) stores data specifically in structured tables (rows and columns) linked by keys and enforces relational integrity and ACID transactions.",
        {
          headers: ["Aspect", "DBMS (General)", "RDBMS (Relational)"],
          rows: [
            ["Storage Model", "Files, trees, graphs, documents, or key-value", "Tables (relations) with rows and columns"],
            ["Relationships", "Often handled in app logic or pointers", "Foreign keys & JOINs enforced by DB"],
            ["Normalization", "Not required", "Supported & encouraged (1NF–BCNF)"],
            ["Examples", "Redis, MongoDB, XML DB", "PostgreSQL, MySQL, SQL Server, Oracle"],
          ],
        }
      ),
      dq(
        3,
        "What is the difference between Data, Information, and Metadata?",
        "Data consists of raw, unprocessed facts (for example, `4200` or `'Kartik'`). Information is processed, meaningful context derived from data (for example, 'Total sales in May = 4200'). Metadata is 'data about data'—such as table names, column data types, constraints, and index definitions stored inside the DBMS data dictionary (catalog).",
        `-- Inspect table metadata stored inside PostgreSQL's information_schema
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'employees';`
      ),
      dq(
        4,
        "What is the Three-Schema Architecture in DBMS?",
        "The Three-Schema Architecture separates database details into three abstraction layers so changes in storage hardware or app views don't break everything else: the External level shows user-specific views, the Conceptual (Logical) level describes all tables, types, and relationships, and the Internal (Physical) level controls disk blocks, compression, and indexes.",
        {
          headers: ["Level", "Also Called", "Who Sees It", "Focus"],
          rows: [
            ["External Level", "View Level", "End users, frontend APIs", "Custom views hiding sensitive columns"],
            ["Conceptual Level", "Logical Level", "Developers, DB Designers", "Tables, columns, data types, keys, relationships"],
            ["Internal Level", "Physical Level", "DBA, Storage Engine", "Disk pages, B+ tree files, compression, partitions"],
          ],
        }
      ),
      dq(
        5,
        "What is Data Independence (Logical vs Physical Data Independence)?",
        "Data Independence means changing a schema at one level without rewriting code at the level above it. Physical Data Independence lets you add an index, move files to SSDs, or partition a table without changing SQL queries or table definitions. Logical Data Independence lets you split a table or add a column while keeping existing user views compatible (harder to achieve than physical independence).",
        {
          headers: ["Type", "What Changes Below", "What Stays Unchanged Above"],
          rows: [
            ["Physical Data Independence", "Indexes, file format, disk layout, compression", "Conceptual tables and application SQL queries"],
            ["Logical Data Independence", "Adding columns, splitting/merging tables", "External views and existing client APIs"],
          ],
        }
      ),
      dq(
        6,
        "What are the main types of Databases (Relational, Document, Key-Value, Columnar, Graph)?",
        "Modern architectures choose the database model that fits how data is shaped and queried.",
        {
          headers: ["DB Type", "Data Format", "Best For", "Examples"],
          rows: [
            ["Relational (RDBMS)", "Tables (rows & columns)", "Orders, banking, structured relationships", "PostgreSQL, MySQL"],
            ["Document (NoSQL)", "JSON / BSON documents", "Catalogs, CMS, flexible nested schemas", "MongoDB, Firestore"],
            ["Key-Value", "Hash map (key -> value)", "Sessions, caching, rate limiting", "Redis, DynamoDB"],
            ["Wide-Column", "Column families", "Time-series, massive write-heavy logs", "Cassandra, ScyllaDB"],
            ["Graph", "Nodes & Edges", "Social networks, fraud rings, recommendations", "Neo4j"],
          ],
        }
      ),
      dq(
        7,
        "What is the difference between SQL (Relational) and NoSQL Databases?",
        "SQL databases enforce fixed schemas and strong ACID transactions across normalized tables. NoSQL databases (like MongoDB) favor flexible document/key schemas and effortless horizontal sharding across servers.",
        {
          headers: ["Feature", "SQL (e.g., PostgreSQL)", "NoSQL (e.g., MongoDB)"],
          rows: [
            ["Schema", "Strict predefined tables", "Dynamic / flexible schema"],
            ["Relationships", "JOINs + Foreign Keys", "Embedded subdocuments or manual refs"],
            ["Scaling", "Typically vertical + read replicas/sharding", "Built for horizontal sharding"],
            ["Consistency", "Strong ACID guarantees by default", "Configurable (tunable consistency / ACID per doc or multi-doc)"],
            ["Best Fit", "Finance, ERP, complex relational queries", "Rapidly evolving objects, high-volume catalogs & feeds"],
          ],
        }
      ),
      dq(
        8,
        "When should you pick a Relational DB (SQL) vs a Document DB (MongoDB)?",
        "Pick an RDBMS (PostgreSQL) when your entities have many-to-many relationships, strict financial consistency, or complex analytical joins. Pick MongoDB when each record is a self-contained nested object (like product specs, user activity logs, or CMS pages) whose fields vary per item and need fast horizontal scaling.",
        `-- Relational fit: strict foreign-key order integrity
CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  customer_id INT NOT NULL REFERENCES customers(customer_id),
  total NUMERIC(10, 2) NOT NULL
);`
      ),
      dq(
        9,
        "What is the difference between a Database Schema and a Database Instance?",
        "A Schema is the blueprint or skeleton of the database (table names, columns, data types, constraints)—it changes rarely. An Instance (or database state) is the actual snapshot of all rows stored in the database at a specific moment—it changes constantly on every INSERT, UPDATE, or DELETE."
      ),
      dq(
        10,
        "Who are the main Database Users and what are DBMS Languages?",
        "Database users include DBAs (manage backups, tuning, permissions), Database Designers (design schemas & ER models), Application Developers (write queries & transactions), and End Users. They interact using four sub-languages: DDL (structure: CREATE/ALTER/DROP), DML (data: SELECT/INSERT/UPDATE/DELETE), DCL (permissions: GRANT/REVOKE), and TCL (transactions: COMMIT/ROLLBACK)."
      ),
    ]
  ),
  makeDbmsTopic(
    2,
    "data-models-er-modeling",
    "Data Models & ER Modeling",
    "Beginner",
    ["er-diagram", "data-models", "entities", "relationships"],
    [
      dq(
        11,
        "What is a Data Model and what are the main types?",
        "A Data Model is a conceptual blueprint describing how data is structured, related, and constrained. Classic models include Hierarchical (tree-shaped parent-child) and Network (graph pointers); modern systems center on the Entity-Relationship (ER) model for design, the Relational model for SQL databases, and the Document/Object model for NoSQL."
      ),
      dq(
        12,
        "What is an ER (Entity-Relationship) Diagram and why do we draw it first?",
        "An ER Diagram is a visual design map showing Entities (things like Student, Course, Order), their Attributes (name, email, price), and the Relationships connecting them (Enrolls, Places). Drawing an ER diagram before writing SQL prevents awkward schema mistakes and missing foreign keys."
      ),
      dq(
        13,
        "What are the different types of Attributes in an ER Model?",
        "Attributes describe properties of an entity and map cleanly into table columns or separate child tables during database design.",
        {
          headers: ["Attribute Type", "Meaning", "Example", "How Mapped to SQL"],
          rows: [
            ["Simple (Atomic)", "Cannot be split further", "age, email", "Single column"],
            ["Composite", "Made of smaller sub-parts", "full_name -> first + last; address", "Flattened into separate columns"],
            ["Single-Valued", "One value per entity", "date_of_birth", "Single column"],
            ["Multi-Valued", "Multiple values for one entity", "phone_numbers, skills", "Separate child table with FK"],
            ["Derived", "Computed from stored attributes", "age (from birth_date)", "Computed in query / view, not stored"],
          ],
        }
      ),
      dq(
        14,
        "What is the difference between a Strong Entity and a Weak Entity?",
        "A Strong Entity has its own primary key that uniquely identifies every instance independently (e.g., `Employee` with `emp_id`, or `Order` with `order_id`). A Weak Entity cannot be uniquely identified without its parent ('owner') entity—for example, `OrderItem` identified only by `(order_id, item_seq)` or `Dependent` identified by `(emp_id, dependent_name)`. Weak entities always have total participation in their identifying relationship."
      ),
      dq(
        15,
        "What is the Degree of a Relationship (Unary, Binary, Ternary)?",
        "The degree is how many entity types participate in a relationship: Unary (Recursive) connects an entity to itself (e.g., `Employee manages Employee`); Binary connects two entities (e.g., `Customer places Order`, most common); Ternary connects three entities simultaneously (e.g., `Supplier supplies Part to Project`)."
      ),
      dq(
        16,
        "What are Cardinality Ratios (1:1, 1:N, M:N)?",
        "Cardinality specifies the maximum number of entity instances that can participate in a relationship.",
        {
          headers: ["Cardinality", "Meaning", "Example", "SQL Implementation"],
          rows: [
            ["One-to-One (1:1)", "1 A pairs with at most 1 B", "User <-> Passport", "FK + UNIQUE constraint on either table"],
            ["One-to-Many (1:N)", "1 A pairs with many B's", "Department -> Employees", "FK placed on the 'Many' (Employee) table"],
            ["Many-to-Many (M:N)", "Many A's pair with many B's", "Students <-> Courses", "Junction table with composite PK (student_id, course_id)"],
          ],
        }
      ),
      dq(
        17,
        "What is Total Participation vs Partial Participation?",
        "Participation defines the minimum cardinality (whether an entity must join a relationship). Total Participation (mandatory, drawn as a double line) means every entity must be linked—for instance, every `Order` must belong to a `Customer` (`cust_id NOT NULL`). Partial Participation (optional, single line) means some entities might not link—for example, not every `Customer` has placed an `Order` yet."
      ),
      dq(
        18,
        "What are Generalization, Specialization, and Aggregation in Extended ER?",
        "Specialization is top-down: splitting a general entity like `Account` into sub-types `SavingsAccount` and `CheckingAccount` with extra fields. Generalization is bottom-up: merging `Car` and `Bike` into a shared superclass `Vehicle`. Aggregation treats a whole relationship (e.g., `Employee works_on Project`) as a single higher-level unit so another entity like `Manager` can oversee that pairing."
      ),
      dq(
        19,
        "How do you convert an ER Diagram (1:N and M:N) into SQL Tables?",
        "Rule of thumb: each Strong Entity becomes a table; 1:N puts the parent's PK as an FK on the 'N' child table; Multi-valued attributes become their own table; M:N creates a Junction Table holding both FKs.",
        `-- Strong Entities: Students & Courses + M:N Relationship: Enrollments
CREATE TABLE students (
  student_id INT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL
);

CREATE TABLE courses (
  course_id INT PRIMARY KEY,
  title VARCHAR(120) NOT NULL
);

-- M:N Junction Table (Weak-style composite key + relationship attributes)
CREATE TABLE enrollments (
  student_id INT REFERENCES students(student_id),
  course_id INT REFERENCES courses(course_id),
  grade CHAR(2),
  PRIMARY KEY (student_id, course_id)
);`
      ),
      dq(
        20,
        "How is a Weak Entity converted into a Relational Table?",
        "Create a table for the weak entity containing all its attributes plus the primary key of its owner entity as a `NOT NULL` foreign key with `ON DELETE CASCADE`. Its Primary Key becomes the composite key `(owner_pk, partial_key)`.",
        `CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  ordered_at DATE NOT NULL
);

-- Weak Entity: cannot exist without an order
CREATE TABLE order_items (
  order_id INT REFERENCES orders(order_id) ON DELETE CASCADE,
  line_no INT NOT NULL,
  product_name VARCHAR(100) NOT NULL,
  qty INT NOT NULL,
  PRIMARY KEY (order_id, line_no)
);`
      ),
    ]
  ),
];
