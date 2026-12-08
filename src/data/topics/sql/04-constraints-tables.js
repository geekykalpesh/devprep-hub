import { makeSqlTopic } from "./helper.js";

const MOD = "4. Constraints & Table Management";

export const sqlModule04ConstraintsTables = [
  makeSqlTopic({
    num: 47,
    slug: "not-null",
    module: MOD,
    title: "NOT NULL",
    difficulty: "Beginner",
    readTime: "3 min",
    tags: ["constraints", "not-null", "schema"],
    simpleAnalogy:
      "`NOT NULL` is the red asterisk `*` on a signup form—you literally cannot submit the row unless that box has a value.",
    interviewPitch:
      "`NOT NULL` enforces that a column must always hold a non-null value. In PostgreSQL, adding `NOT NULL` to a huge existing table normally scans the whole table with an `ACCESS EXCLUSIVE` lock—unless you first add a `CHECK (col IS NOT NULL) NOT VALID` constraint, validate it concurrently, and then `SET NOT NULL`.",
    definition:
      "`NOT NULL` is a column-level constraint guaranteeing that no row can contain a `NULL` value in that column.",
    whyItMatters:
      "Prevents null-pointer bugs in applications and simplifies SQL logic (no `IS NULL` or `NOT IN` surprises).",
    flowSteps: [
      "Declare `col TYPE NOT NULL` at table creation",
      "Or alter existing column: `ALTER TABLE t ALTER COLUMN c SET NOT NULL`",
      "PostgreSQL rejects any INSERT/UPDATE attempting to set NULL",
    ],
    code: `-- Column-level NOT NULL
CREATE TABLE accounts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  owner_name TEXT NOT NULL,
  balance NUMERIC(12, 2) NOT NULL DEFAULT 0.00
);

-- Zero-downtime NOT NULL pattern on large existing table (PG 12+)
ALTER TABLE accounts ADD CONSTRAINT chk_owner_nn CHECK (owner_name IS NOT NULL) NOT VALID;
ALTER TABLE accounts VALIDATE CONSTRAINT chk_owner_nn;
ALTER TABLE accounts ALTER COLUMN owner_name SET NOT NULL;
ALTER TABLE accounts DROP CONSTRAINT chk_owner_nn;`,
    expectedOutput: `CREATE TABLE
ALTER TABLE
ALTER TABLE
ALTER TABLE
ALTER TABLE`,
    codeWalkthrough: [
      "`NOT NULL` is always a column constraint (though in PG 16+ it can be inspected in `pg_constraint`).",
      "Before adding `SET NOT NULL` to an existing table, backfill existing `NULL`s (`UPDATE ... SET col = ... WHERE col IS NULL`).",
    ],
    practicalUseCases: [
      "Requiring `email`, `password_hash`, `created_at`, and `status` on user/order tables.",
      "Zero-downtime constraint rollouts on multi-million-row production tables.",
    ],
    commonMistakes: [
      "Trying `ALTER TABLE ... ALTER COLUMN col SET NOT NULL` when rows with `NULL` still exist in the table.",
      "Forgetting that empty string `''` is NOT `NULL`, so `NOT NULL` alone allows `''` (pair with `CHECK (LENGTH(TRIM(col)) > 0)` if needed).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a `tasks` table with `id` (PK) and `title` (`TEXT NOT NULL`).",
        solution: `CREATE TABLE tasks (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, title TEXT NOT NULL);`,
      },
      {
        difficulty: "Intermediate",
        question: "Backfill `NULL` values in `employees.department` to `'General'` and then apply `NOT NULL` to `department`.",
        solution: `UPDATE employees SET department = 'General' WHERE department IS NULL;\nALTER TABLE employees ALTER COLUMN department SET NOT NULL;`,
      },
      {
        difficulty: "Advanced",
        question: "Remove the `NOT NULL` constraint from `employees.department`.",
        solution: `ALTER TABLE employees ALTER COLUMN department DROP NOT NULL;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Does `NOT NULL` prevent inserting an empty string `''` into a `TEXT` column in PostgreSQL?",
        answer: "No. `''` is a valid zero-length string, not `NULL`. Add `CHECK (col <> '')` if empty strings must also be rejected.",
      },
      {
        difficulty: "Advanced",
        category: "Scenario",
        question: "How do you add `NOT NULL` to a 50-million-row table in PostgreSQL without blocking reads/writes during the full table scan?",
        answer:
          "Add `CHECK (col IS NOT NULL) NOT VALID`, run `VALIDATE CONSTRAINT` (which takes only a `SHARE UPDATE EXCLUSIVE` lock allowing reads & writes), then `ALTER COLUMN col SET NOT NULL` (instant metadata check in PG 12+!), and drop the temp `CHECK` constraint.",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "How does `ALTER TABLE` syntax for adding `NOT NULL` differ from adding `UNIQUE` or `CHECK`?",
        answer: "`NOT NULL` uses `ALTER COLUMN col SET NOT NULL`, whereas `UNIQUE`/`CHECK` use `ADD CONSTRAINT ...`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write an `ALTER TABLE` command to make `orders.status` non-nullable.",
        answer: "ALTER TABLE orders ALTER COLUMN status SET NOT NULL;",
      },
    ],
  }),

  makeSqlTopic({
    num: 48,
    slug: "unique",
    module: MOD,
    title: "UNIQUE",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["constraints", "unique", "nulls-not-distinct"],
    simpleAnalogy:
      "`UNIQUE` is like assigning employee badge numbers or usernames: two people cannot hold `'@kartik'`, though multiple people could leave an optional field blank (`NULL`).",
    interviewPitch:
      "`UNIQUE` ensures no two rows share the same value(s) in a column or column group, backed automatically by a unique B-tree index. By default, multiple `NULL`s are permitted because `NULL` is unknown—though PostgreSQL 15+ added `UNIQUE NULLS NOT DISTINCT` to forbid duplicate `NULL`s too.",
    definition:
      "`UNIQUE` is a constraint guaranteeing that all non-null values (or tuples of values) in the constrained column(s) are distinct across the table.",
    whyItMatters:
      "Enforces business uniqueness (`email`, `sku`, `(user_id, course_id)`) reliably even under high concurrency where app-level `SELECT`-then-`INSERT` checks suffer race conditions.",
    flowSteps: [
      "Declare column UNIQUE or table constraint UNIQUE (col1, col2)",
      "PostgreSQL automatically creates a Unique B-tree index",
      "Concurrent inserts racing on same key serialize cleanly via index",
      "PG 15+: `UNIQUE NULLS NOT DISTINCT` treats multiple NULLs as duplicates",
    ],
    code: `CREATE TABLE users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  CONSTRAINT uq_users_phone UNIQUE NULLS NOT DISTINCT (phone) -- PG 15+
);

-- Composite unique constraint (1 review per user per product)
CREATE TABLE reviews (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  rating INT NOT NULL,
  CONSTRAINT uq_user_product_review UNIQUE (user_id, product_id)
);`,
    expectedOutput: `CREATE TABLE
CREATE TABLE`,
    codeWalkthrough: [
      "Under concurrency, checking `if (!exists)` in Node.js/Python before `INSERT` causes race conditions—a `UNIQUE` constraint in PostgreSQL is mandatory!",
      "Composite `UNIQUE (user_id, product_id)` allows User 1 on Product A & Product B, and User 2 on Product A, while blocking User 1 from reviewing Product A twice.",
    ],
    practicalUseCases: [
      "Preventing duplicate user accounts (`UNIQUE (email)`).",
      "Preventing duplicate likes/bookmarks (`UNIQUE (user_id, post_id)`).",
    ],
    commonMistakes: [
      "Assuming `UNIQUE` prevents duplicate `NULL`s in older Postgres (use `UNIQUE NULLS NOT DISTINCT` in PG 15+ or partial index `WHERE col IS NULL`).",
      "Forgetting case sensitivity on `email` (`'A@b.com'` vs `'a@b.com'`)—use a unique index on `LOWER(email)`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a `coupons` table where `code` is `TEXT UNIQUE NOT NULL`.",
        solution: `CREATE TABLE coupons (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, code TEXT UNIQUE NOT NULL);`,
      },
      {
        difficulty: "Intermediate",
        question: "Add a composite unique constraint named `uq_dept_emp_badge` on `(dept_id, badge_number)` in `employees`.",
        solution: `ALTER TABLE employees ADD CONSTRAINT uq_dept_emp_badge UNIQUE (dept_id, badge_number);`,
      },
      {
        difficulty: "Advanced",
        question: "Create a case-insensitive unique index on `users(email)` so `'Sam@X.com'` and `'sam@x.com'` cannot both exist.",
        solution: `CREATE UNIQUE INDEX uq_users_lower_email ON users (LOWER(email));`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "How many `UNIQUE` constraints can a single table have, and how many `NULL`s can a `UNIQUE` column contain?",
        answer:
          "A table can have as many `UNIQUE` constraints as needed. Standard `UNIQUE` allows unlimited `NULL` values (unless `NULLS NOT DISTINCT` is set in PG 15+).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare `PRIMARY KEY` vs. `UNIQUE`.",
        answer:
          "`PRIMARY KEY` allows only 1 per table and forbids `NULL`. `UNIQUE` allows multiple per table and permits `NULL` by default. Both create unique B-tree indexes.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Your Node.js API checks `SELECT 1 FROM users WHERE email = $1` before `INSERT`, yet production still gets duplicate emails occasionally. Why?",
        answer:
          "Classic TOCTOU (Time-of-Check to Time-of-Use) race condition between two concurrent requests. Enforcing `UNIQUE` at the PostgreSQL level (and catching error code `23505` or using `ON CONFLICT`) fixes it atomically.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a constraint ensuring a user cannot bookmark the same `article_id` twice in `bookmarks(user_id, article_id)`.",
        answer: "ALTER TABLE bookmarks ADD CONSTRAINT uq_bookmark UNIQUE (user_id, article_id);",
      },
    ],
  }),

  makeSqlTopic({
    num: 49,
    slug: "check",
    module: MOD,
    title: "CHECK",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["constraints", "check", "validation"],
    simpleAnalogy:
      "`CHECK` is a rulebook inspector on a column: 'age must be >= 18' or 'end_date must be after start_date'. If an insert breaks the rule, PostgreSQL rejects it immediately.",
    interviewPitch:
      "`CHECK` validates that values in a row satisfy a boolean expression (`CHECK (price > 0)` or multi-column `CHECK (end_at > start_at)`). Note a subtle SQL quirk: a `CHECK` constraint passes if the expression evaluates to **TRUE or UNKNOWN (`NULL`)**—it only rejects **FALSE**!",
    definition:
      "`CHECK` is a constraint specifying a boolean predicate that every inserted or updated row must not violate (must evaluate to `TRUE` or `UNKNOWN`).",
    whyItMatters:
      "Enforces domain invariants (`rating BETWEEN 1 AND 5`, `status IN (...)`, `discount <= price`) right in the database.",
    flowSteps: [
      "Write boolean expression referencing columns of the current row",
      "On INSERT / UPDATE, evaluate expression",
      "TRUE or NULL (UNKNOWN) -> allowed!",
      "FALSE -> rejected with constraint violation (`23514`)",
    ],
    code: `CREATE TABLE bookings (
  booking_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  guests INT NOT NULL CHECK (guests BETWEEN 1 AND 10),
  nightly_rate NUMERIC(10, 2) NOT NULL CHECK (nightly_rate > 0),
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  CONSTRAINT chk_valid_dates CHECK (check_out > check_in)
);`,
    expectedOutput: `CREATE TABLE`,
    codeWalkthrough: [
      "Naming constraints (`CONSTRAINT chk_valid_dates`) produces clear error messages and makes dropping/altering them easy.",
      "Multi-column `CHECK` (`check_out > check_in`) must be a table-level constraint.",
      "`CHECK` expressions cannot contain subqueries or reference other tables (use triggers for cross-table rules).",
    ],
    practicalUseCases: [
      "Enforcing valid enum strings without rigid `CREATE TYPE` migrations (`CHECK (status IN ('open', 'closed'))`).",
      "Preventing negative inventory quantities or negative wallet balances (`CHECK (balance >= 0)`).",
    ],
    commonMistakes: [
      "Forgetting that `CHECK (age >= 18)` allows `age = NULL` unless `NOT NULL` is also specified!",
      "Trying to reference another table inside a `CHECK` constraint (not allowed in PostgreSQL).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a `reviews` table where `rating` must be an integer between `1` and `5`.",
        solution: `CREATE TABLE reviews (\n  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5)\n);`,
      },
      {
        difficulty: "Intermediate",
        question: "Add a named `CHECK` constraint `chk_discount_valid` to `products(price, discount)` ensuring `discount >= 0 AND discount < price`.",
        solution: `ALTER TABLE products ADD CONSTRAINT chk_discount_valid CHECK (discount >= 0 AND discount < price);`,
      },
      {
        difficulty: "Advanced",
        question: "Add `CHECK (status IN ('pending', 'paid', 'failed'))` to a large table `payments` using `NOT VALID` and `VALIDATE CONSTRAINT`.",
        solution: `ALTER TABLE payments ADD CONSTRAINT chk_pay_status CHECK (status IN ('pending', 'paid', 'failed')) NOT VALID;\nALTER TABLE payments VALIDATE CONSTRAINT chk_pay_status;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "Does `CHECK (salary > 0)` block a `NULL` value in `salary`?",
        answer:
          "No! `NULL > 0` evaluates to `UNKNOWN`, and `CHECK` constraints only fail when the predicate evaluates to `FALSE`. Pair with `NOT NULL` if `NULL` must also be blocked.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare using a `CHECK (status IN (...))` constraint vs. a PostgreSQL `ENUM` type.",
        answer:
          "`CHECK` uses standard `TEXT`, making renaming/removing statuses easy via `ALTER TABLE`, whereas `ENUM` saves a few bytes (4B integer internally) but cannot easily drop or reorder enum labels in older workflows.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "A table has `balance NUMERIC CHECK (balance >= 0)`. Can two concurrent withdrawals drive balance negative?",
        answer:
          "No—PostgreSQL enforces the `CHECK` constraint atomically on the updated row version, throwing error `23514` if any transaction tries to commit a negative balance.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a table constraint ensuring `end_time` is strictly after `start_time` on `events`.",
        answer: "ALTER TABLE events ADD CONSTRAINT chk_time_order CHECK (end_time > start_time);",
      },
    ],
  }),

  makeSqlTopic({
    num: 50,
    slug: "default",
    module: MOD,
    title: "DEFAULT",
    difficulty: "Beginner",
    readTime: "3 min",
    tags: ["constraints", "default", "timestamps"],
    simpleAnalogy:
      "`DEFAULT` is a pre-filled value on a paper form—if you leave 'Country' blank when inserting a row, PostgreSQL automatically writes `'India'` or `NOW()` for you.",
    interviewPitch:
      "`DEFAULT` supplies a fallback value (literal or function expression like `NOW()`, `gen_random_uuid()`, `'pending'`) when an `INSERT` omits that column. Adding a constant `DEFAULT` to an existing large table in PostgreSQL 11+ is an instant metadata-only operation!",
    definition:
      "`DEFAULT` specifies an expression automatically inserted into a column whenever an `INSERT` statement omits that column (or explicitly passes `DEFAULT`).",
    whyItMatters:
      "Keeps application code clean from boilerplate timestamps, flags, and UUIDs, and ensures newly added columns backfill cleanly.",
    flowSteps: [
      "Specify `DEFAULT expr` in CREATE TABLE or ALTER COLUMN SET DEFAULT",
      "Omit column in INSERT -> PostgreSQL evaluates DEFAULT",
      "Passing explicit NULL overrides DEFAULT (inserts NULL unless NOT NULL)",
      "PG 11+: adding constant/non-volatile DEFAULT does NOT rewrite table!",
    ],
    code: `CREATE TABLE support_tickets (
  ticket_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'normal',
  is_resolved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Instant metadata operation on existing table (PG 11+)
ALTER TABLE support_tickets ADD COLUMN retries INT NOT NULL DEFAULT 0;`,
    expectedOutput: `CREATE TABLE
ALTER TABLE`,
    codeWalkthrough: [
      "If an `INSERT` explicitly writes `VALUES ('Login bug', NULL)`, PostgreSQL tries to insert `NULL` (NOT the default!). Omit the column or use the keyword `DEFAULT` to trigger it.",
      "Since PostgreSQL 11, `ALTER TABLE ... ADD COLUMN ... DEFAULT <constant>` does not rewrite existing table rows on disk.",
    ],
    practicalUseCases: [
      "Auto-populating `created_at TIMESTAMPTZ DEFAULT NOW()` and `id UUID DEFAULT gen_random_uuid()`.",
      "Defaulting workflow states (`status DEFAULT 'draft'`).",
    ],
    commonMistakes: [
      "Expecting `DEFAULT` to run on `UPDATE` (it only runs on `INSERT`! Use a `BEFORE UPDATE` trigger for `updated_at`).",
      "Explicitly passing `NULL` in `INSERT` and wondering why `DEFAULT` wasn't used.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create an `articles` table with `status` defaulting to `'draft'` and `views` defaulting to `0`.",
        solution: `CREATE TABLE articles (\n  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  title TEXT NOT NULL,\n  status TEXT NOT NULL DEFAULT 'draft',\n  views INT NOT NULL DEFAULT 0\n);`,
      },
      {
        difficulty: "Intermediate",
        question: "Change the default value of `articles.status` to `'pending_review'` via `ALTER TABLE`.",
        solution: `ALTER TABLE articles ALTER COLUMN status SET DEFAULT 'pending_review';`,
      },
      {
        difficulty: "Advanced",
        question: "Insert a row into `articles` passing `'Hello World'` for `title` and explicitly invoking the column defaults with the `DEFAULT` keyword.",
        solution: `INSERT INTO articles (title, status, views) VALUES ('Hello World', DEFAULT, DEFAULT) RETURNING *;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What happens if you pass `NULL` explicitly to a column that has a `DEFAULT` value?",
        answer: "PostgreSQL tries to store `NULL` (or throws a `NOT NULL` error if constrained)—`DEFAULT` is only used when the column is omitted or `DEFAULT` keyword is passed.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Does adding `ALTER TABLE orders ADD COLUMN version INT NOT NULL DEFAULT 1;` lock and rewrite a 100GB table in PostgreSQL 16?",
        answer:
          "No! Since PostgreSQL 11, adding a column with a non-volatile `DEFAULT` updates only the table metadata (`pg_attribute`) instantaneously without rewriting the heap.",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "Does `DEFAULT NOW()` automatically update `updated_at` when a row is modified with `UPDATE`?",
        answer: "No—`DEFAULT` only applies during `INSERT`. Updating `updated_at` on every `UPDATE` requires a `BEFORE UPDATE` trigger (or explicit assignment).",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a command to remove the `DEFAULT` value from `articles.views`.",
        answer: "ALTER TABLE articles ALTER COLUMN views DROP DEFAULT;",
      },
    ],
  }),

  makeSqlTopic({
    num: 51,
    slug: "composite-primary-key",
    module: MOD,
    title: "Composite Primary Key",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["primary-key", "composite-key", "junction-table"],
    simpleAnalogy:
      "A single student ID doesn't identify an enrollment row alone, and a single course ID doesn't either—but the pair `(student_id, course_id)` together uniquely identifies that enrollment.",
    interviewPitch:
      "A Composite Primary Key spans two or more columns (`PRIMARY KEY (col1, col2)`) where the *combination* must be unique and neither column may be `NULL`. It is the gold standard for M:N junction tables, saving storage and preventing duplicate associations without needing an extra surrogate `id`.",
    definition:
      "A Composite Primary Key is a `PRIMARY KEY` constraint defined across two or more columns whose combined tuple uniquely identifies each row.",
    whyItMatters:
      "Prevents duplicate Many-to-Many links and creates a single multi-column B-tree index covering queries filtered by the leading column or the pair.",
    flowSteps: [
      "Define `PRIMARY KEY (col1, col2)` at table level (cannot use inline)",
      "Both col1 and col2 become NOT NULL automatically",
      "Pairs (1, 10) and (1, 20) are valid; second (1, 10) is rejected",
      "Put the most frequently queried/selective column first in the key!",
    ],
    code: `CREATE TABLE course_enrollments (
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (student_id, course_id)
);

-- Lookup by student_id uses PK index; add secondary index for reverse lookup!
CREATE INDEX idx_enrollments_course ON course_enrollments (course_id);`,
    expectedOutput: `CREATE TABLE
CREATE INDEX`,
    codeWalkthrough: [
      "A composite PK `(student_id, course_id)` creates a B-tree index ordered by `student_id`, then `course_id`.",
      "Queries filtering solely on `student_id` use that PK index directly, while filtering solely on `course_id` benefits from a separate index on `(course_id)`.",
    ],
    practicalUseCases: [
      "Junction tables (`user_roles`, `post_tags`, `order_items`, `followers`).",
      "Time-series / tenant tables (`(tenant_id, item_id)`).",
    ],
    commonMistakes: [
      "Trying to write `PRIMARY KEY` inline on two separate columns (throws `multiple primary keys for table are not allowed`).",
      "Forgetting a reverse index on the second column `(course_id)` when querying in both directions.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a `post_tags` table with composite Primary Key `(post_id, tag_id)`.",
        solution: `CREATE TABLE post_tags (\n  post_id BIGINT NOT NULL,\n  tag_id BIGINT NOT NULL,\n  PRIMARY KEY (post_id, tag_id)\n);`,
      },
      {
        difficulty: "Intermediate",
        question: "Create a `followers(follower_id, following_id, created_at)` table preventing duplicate follows AND preventing a user from following themselves.",
        solution: `CREATE TABLE followers (\n  follower_id BIGINT NOT NULL REFERENCES users(id),\n  following_id BIGINT NOT NULL REFERENCES users(id),\n  created_at TIMESTAMPTZ DEFAULT NOW(),\n  PRIMARY KEY (follower_id, following_id),\n  CHECK (follower_id <> following_id)\n);`,
      },
      {
        difficulty: "Advanced",
        question: "Given composite PK `(user_id, role_id)` on `user_roles`, add the missing index to accelerate `WHERE role_id = $1` queries.",
        solution: `CREATE INDEX idx_user_roles_role_id ON user_roles (role_id);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Can either column inside a Composite Primary Key be `NULL`?",
        answer: "No—every column participating in a `PRIMARY KEY` (single or composite) is strictly enforced as `NOT NULL`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "In a junction table, should you use a Composite PK `(a_id, b_id)` or a surrogate `id` + `UNIQUE (a_id, b_id)`?",
        answer:
          "Use Composite PK `(a_id, b_id)` when nothing else references the junction row (saves 8 bytes + one extra index). Use a surrogate `id` + `UNIQUE (a_id, b_id)` if child tables need a simple single-column Foreign Key pointing to that row (or if ORMs require a single `id`).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You have `PRIMARY KEY (student_id, course_id)`. Does `WHERE course_id = 5` efficiently use that PK index?",
        answer:
          "Not optimally (B-tree indexes sort by the leading column `student_id` first). Create an additional index on `(course_id)` for fast reverse lookups.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write an upsert into `post_tags(post_id, tag_id)` that ignores duplicates cleanly.",
        answer: "INSERT INTO post_tags (post_id, tag_id) VALUES (10, 3) ON CONFLICT (post_id, tag_id) DO NOTHING;",
      },
    ],
  }),

  makeSqlTopic({
    num: 52,
    slug: "foreign-key-constraints",
    module: MOD,
    title: "Foreign Key Constraints",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["foreign-key", "constraints", "deferrable"],
    simpleAnalogy:
      "Foreign Key constraints are bridges with traffic control—they can check immediately on each row, or wait until the end of a transaction (`DEFERRABLE`) when two rows point at each other.",
    interviewPitch:
      "Foreign Key constraints enforce cross-table referential integrity and support composite FKs, named constraints (`CONSTRAINT fk_name`), and PostgreSQL `DEFERRABLE INITIALLY DEFERRED` checking so mutually referencing rows can be inserted within one transaction.",
    definition:
      "Foreign Key constraints formalize parent-child dependencies, allowing named definitions, multi-column matching, and immediate or deferred validation.",
    whyItMatters:
      "Provides clean error diagnostics, supports circular references inside transactions via `DEFERRABLE`, and locks down multi-tenant integrity.",
    flowSteps: [
      "Define named FK (`CONSTRAINT fk_child_parent FOREIGN KEY ...`)",
      "Optionally match composite keys (`FOREIGN KEY (a, b) REFERENCES p(a, b)`)",
      "Default validation happens per statement (IMMEDIATE)",
      "Use `DEFERRABLE INITIALLY DEFERRED` to validate at COMMIT",
    ],
    code: `-- Named + Deferrable Foreign Key example
CREATE TABLE team_members (
  member_id INT PRIMARY KEY,
  team_id INT NOT NULL,
  CONSTRAINT fk_member_team FOREIGN KEY (team_id)
    REFERENCES teams(team_id)
    DEFERRABLE INITIALLY DEFERRED
);`,
    expectedOutput: `CREATE TABLE`,
    codeWalkthrough: [
      "Named constraints (`CONSTRAINT fk_member_team`) make migrations (`DROP CONSTRAINT fk_member_team`) predictable across environments.",
      "Composite Foreign Keys `(tenant_id, user_id)` guarantee a user in Tenant A can never be linked to an order in Tenant B!",
    ],
    practicalUseCases: [
      "Multi-tenant isolation using composite FKs `(tenant_id, user_id)`.",
      "Bulk data loading or circular parent/child inserts using `DEFERRABLE INITIALLY DEFERRED`.",
    ],
    commonMistakes: [
      "Leaving constraints unnamed, forcing you to look up auto-generated names like `orders_customer_id_fkey` before dropping them.",
      "Dropping a Foreign Key temporarily during maintenance without re-validating existing bad data (`NOT VALID` + `VALIDATE CONSTRAINT`).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Add a named Foreign Key `fk_invoices_customer` on `invoices(customer_id)` referencing `customers(customer_id)`.",
        solution: `ALTER TABLE invoices ADD CONSTRAINT fk_invoices_customer FOREIGN KEY (customer_id) REFERENCES customers(customer_id);`,
      },
      {
        difficulty: "Intermediate",
        question: "Write a composite Foreign Key ensuring `tenant_orders(tenant_id, user_id)` matches `tenant_users(tenant_id, user_id)`.",
        solution: `ALTER TABLE tenant_orders\nADD CONSTRAINT fk_tenant_order_user\nFOREIGN KEY (tenant_id, user_id)\nREFERENCES tenant_users(tenant_id, user_id);`,
      },
      {
        difficulty: "Advanced",
        question: "Explain how to add a Foreign Key to a huge production table without holding a long `ACCESS EXCLUSIVE` validation lock, then validate it safely.",
        solution: `ALTER TABLE orders ADD CONSTRAINT fk_ord_cust FOREIGN KEY (customer_id) REFERENCES customers(customer_id) NOT VALID;\nALTER TABLE orders VALIDATE CONSTRAINT fk_ord_cust;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "What does `DEFERRABLE INITIALLY DEFERRED` do on a PostgreSQL Foreign Key?",
        answer:
          "It postpones constraint validation from the individual `INSERT`/`UPDATE` statement until `COMMIT`, allowing circular references or out-of-order inserts within a single transaction.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How do you prevent a multi-tenant bug where an order for Tenant 1 accidentally links to a user belonging to Tenant 2?",
        answer:
          "Use a Composite Foreign Key: put `UNIQUE (tenant_id, user_id)` on `users` and `FOREIGN KEY (tenant_id, user_id) REFERENCES users(tenant_id, user_id)` on `orders`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What does `NOT VALID` do when adding a Foreign Key via `ALTER TABLE`?",
        answer:
          "It enforces the FK immediately on all *new* inserts/updates without scanning old rows under an exclusive lock; you then run `VALIDATE CONSTRAINT` under a lighter `SHARE UPDATE EXCLUSIVE` lock.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a command to drop a Foreign Key constraint named `fk_invoices_customer` from `invoices`.",
        answer: "ALTER TABLE invoices DROP CONSTRAINT fk_invoices_customer;",
      },
    ],
  }),

  makeSqlTopic({
    num: 53,
    slug: "on-delete-and-on-update",
    module: MOD,
    title: "ON DELETE and ON UPDATE",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["foreign-key", "cascade", "restrict", "set-null"],
    simpleAnalogy:
      "If a customer deletes their account, what happens to their orders? `RESTRICT` says 'Block the delete!'; `CASCADE` says 'Delete all their orders too!'; `SET NULL` says 'Keep the orders for accounting, just clear `customer_id`.'",
    interviewPitch:
      "Referential actions define what happens to child rows when a parent PK is deleted or updated: `NO ACTION` (default, deferrable), `RESTRICT` (immediate error), `CASCADE` (propagate delete/update to children), `SET NULL`, and `SET DEFAULT`.",
    definition:
      "`ON DELETE` and `ON UPDATE` clauses specify automatic actions PostgreSQL takes on child rows whenever a referenced parent key is deleted or updated.",
    whyItMatters:
      "Prevents orphaned rows while protecting critical financial/audit records from accidental cascading wipes.",
    flowSteps: [
      "NO ACTION / RESTRICT: Reject parent delete/update if child rows exist",
      "CASCADE: Automatically delete/update matching child rows",
      "SET NULL: Clear child FK column to NULL (column must be nullable)",
      "SET DEFAULT: Reset child FK column to its DEFAULT value",
    ],
    code: `CREATE TABLE order_items (
  item_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  product_id BIGINT REFERENCES products(product_id) ON DELETE SET NULL,
  quantity INT NOT NULL
);`,
    expectedOutput: `CREATE TABLE`,
    codeWalkthrough: [
      "Use `ON DELETE CASCADE` for tightly owned parts (`order → order_items`, `post → post_tags`), NEVER casually on `customer → invoices`!",
      "Use `ON DELETE RESTRICT` (or `NO ACTION`) when financial/audit history must prevent deleting the parent.",
      "PostgreSQL 15+ even lets you write `ON DELETE SET NULL (col1)` to null out only specific columns in a composite FK!",
    ],
    practicalUseCases: [
      "Deleting a post automatically cleans up its `post_likes` (`ON DELETE CASCADE`).",
      "Deleting a manager sets direct reports' `manager_id` to `NULL` (`ON DELETE SET NULL`).",
    ],
    commonMistakes: [
      "Putting `ON DELETE CASCADE` on `users → financial_transactions` (one accidental user delete wipes accounting records!).",
      "Using `ON DELETE SET NULL` on a column marked `NOT NULL` (fails at runtime when parent is deleted).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create `comments(id, post_id, body)` so deleting a `post` automatically deletes all its `comments`.",
        solution: `CREATE TABLE comments (\n  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  post_id BIGINT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,\n  body TEXT NOT NULL\n);`,
      },
      {
        difficulty: "Intermediate",
        question: "Modify `employees(manager_id)` so deleting a manager sets subordinates' `manager_id` to `NULL`.",
        solution: `ALTER TABLE employees DROP CONSTRAINT IF EXISTS employees_manager_id_fkey;\nALTER TABLE employees ADD CONSTRAINT fk_emp_manager FOREIGN KEY (manager_id) REFERENCES employees(emp_id) ON DELETE SET NULL;`,
      },
      {
        difficulty: "Advanced",
        question: "Create `tickets(id, assignee_id)` with `ON DELETE SET DEFAULT` where `assignee_id` defaults to `0` (triage queue).",
        solution: `CREATE TABLE tickets (\n  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  assignee_id BIGINT NOT NULL DEFAULT 0 REFERENCES users(id) ON DELETE SET DEFAULT\n);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the subtle difference between `ON DELETE NO ACTION` and `ON DELETE RESTRICT` in PostgreSQL?",
        answer:
          "`RESTRICT` checks and fails *immediately* before any deferred constraints or `AFTER` triggers run (and cannot be `DEFERRABLE`). `NO ACTION` (the default) can be deferred until the end of the transaction (`DEFERRABLE`).",
      },
      {
        difficulty: "Beginner",
        category: "Scenario",
        question: "Should `invoices(customer_id)` use `ON DELETE CASCADE` or `ON DELETE RESTRICT`?",
        answer:
          "`ON DELETE RESTRICT` (or soft-delete customers), because invoices are legal financial records that must never be wiped silently when a customer closes their account.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Name the five `ON DELETE` actions supported by PostgreSQL.",
        answer: "`NO ACTION`, `RESTRICT`, `CASCADE`, `SET NULL`, and `SET DEFAULT`.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write DDL for `session_tokens(token, user_id)` that auto-deletes tokens when a user is deleted.",
        answer: "CREATE TABLE session_tokens (token TEXT PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE);",
      },
    ],
  }),

  makeSqlTopic({
    num: 54,
    slug: "alter-table",
    module: MOD,
    title: "ALTER TABLE",
    difficulty: "Beginner",
    readTime: "5 min",
    tags: ["ddl", "alter-table", "migrations"],
    simpleAnalogy:
      "`ALTER TABLE` is renovating a house while keeping the furniture inside—adding a new room (`ADD COLUMN`), changing a doorway's size (`ALTER COLUMN TYPE`), or hanging a rule sign (`ADD CONSTRAINT`).",
    interviewPitch:
      "`ALTER TABLE` modifies an existing table's schema without recreating it. Key PostgreSQL lock awareness: `ADD COLUMN` with a constant `DEFAULT` is metadata-only and instant, whereas `ALTER COLUMN TYPE` between incompatible types rewrites the entire table under an `ACCESS EXCLUSIVE` lock.",
    definition:
      "`ALTER TABLE` is a DDL command used to add, modify, rename, or drop columns and constraints on an existing table.",
    whyItMatters:
      "Every production schema evolution (migrations) relies on `ALTER TABLE`—doing it safely prevents production outages and lock queues.",
    flowSteps: [
      "Acquire lock (`ACCESS EXCLUSIVE` briefly for metadata changes)",
      "Add columns, constraints, or alter defaults/types",
      "Check if operation triggers full table rewrite (e.g., changing INT -> TEXT)",
      "Commit transactionally in PostgreSQL",
    ],
    code: `-- Add column, alter column type, and add constraint
ALTER TABLE employees
  ADD COLUMN phone VARCHAR(20),
  ALTER COLUMN full_name TYPE TEXT,
  ADD CONSTRAINT chk_salary_pos CHECK (salary > 0);`,
    expectedOutput: `ALTER TABLE`,
    codeWalkthrough: [
      "You can batch multiple actions inside one `ALTER TABLE` statement so the table is scanned at most once.",
      "Changing `VARCHAR(100)` to `TEXT` or `VARCHAR(255)` in PostgreSQL is instant (no table rewrite!), whereas `INT` to `BIGINT` or `TEXT` rewrites the table.",
      "Always set `SET lock_timeout = '2s';` before running `ALTER TABLE` in production so a blocked migration doesn't pile up queries behind it!",
    ],
    practicalUseCases: [
      "Adding new feature flags or nullable columns via forward migrations.",
      "Widening `VARCHAR(50)` to `TEXT` without downtime.",
    ],
    commonMistakes: [
      "Running `ALTER TABLE` on a busy table without `lock_timeout`, causing all incoming `SELECT`s to queue behind a waiting `ACCESS EXCLUSIVE` lock!",
      "Changing `INT` to `BIGINT` directly on a massive live table instead of using a shadow column backfill.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Add a `bio TEXT` column to `users`.",
        solution: `ALTER TABLE users ADD COLUMN bio TEXT;`,
      },
      {
        difficulty: "Intermediate",
        question: "Add `is_verified BOOLEAN NOT NULL DEFAULT FALSE` and `CHECK (age >= 13)` to `users` in a single `ALTER TABLE` statement.",
        solution: `ALTER TABLE users\n  ADD COLUMN is_verified BOOLEAN NOT NULL DEFAULT FALSE,\n  ADD CONSTRAINT chk_users_age CHECK (age >= 13);`,
      },
      {
        difficulty: "Advanced",
        question: "Convert a `TEXT` column `zip_code` to `INTEGER` safely using `USING zip_code::INTEGER`.",
        solution: `ALTER TABLE addresses\nALTER COLUMN zip_code TYPE INTEGER USING zip_code::INTEGER;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why should production migrations set `SET lock_timeout = '3s'` before running `ALTER TABLE`?",
        answer:
          "`ALTER TABLE` requests an `ACCESS EXCLUSIVE` lock. If a long-running query currently holds a lock, the waiting `ALTER TABLE` blocks *every subsequent `SELECT`* behind it in the lock queue—`lock_timeout` aborts safely instead of causing an outage.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Which `ALTER TABLE` type changes trigger a full table rewrite in PostgreSQL vs. instant metadata update?",
        answer:
          "Increasing `VARCHAR(50)` to `VARCHAR(200)` or `TEXT` is instant (binary-compatible). Changing `INT` → `BIGINT` or `TEXT` → `INT` requires rewriting the entire table and rebuilding its indexes.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does the `USING` subclause do in `ALTER TABLE ... ALTER COLUMN col TYPE new_type USING expr`?",
        answer: "It tells PostgreSQL how to compute the new column value from the existing data when no implicit cast exists (e.g. `TEXT` → `INT` or `TEXT` → `JSONB`).",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write an `ALTER TABLE` statement adding a `deleted_at TIMESTAMPTZ` column to `orders`.",
        answer: "ALTER TABLE orders ADD COLUMN deleted_at TIMESTAMPTZ;",
      },
    ],
  }),

  makeSqlTopic({
    num: 55,
    slug: "rename-table-and-column",
    module: MOD,
    title: "RENAME TABLE and COLUMN",
    difficulty: "Beginner",
    readTime: "3 min",
    tags: ["ddl", "rename", "alter-table"],
    simpleAnalogy:
      "Renaming a table or column is like swapping the nameplate on an office door—the files inside stay untouched, just the label changes (so make sure everyone using the old name updates their address book!).",
    interviewPitch:
      "PostgreSQL renames tables via `ALTER TABLE old_name RENAME TO new_name` and columns via `ALTER TABLE tbl RENAME COLUMN old_col TO new_col`. Both are instant metadata-only updates—and PostgreSQL automatically updates dependent views/FK internal OIDs, though raw SQL queries and application code must be updated!",
    definition:
      "`RENAME TO` and `RENAME COLUMN ... TO` change the identifier of an existing table or column in the PostgreSQL catalog.",
    whyItMatters:
      "Allows cleaning up confusing legacy names while reminding engineers of backward-compatibility risks in zero-downtime deployments.",
    flowSteps: [
      "Table rename: `ALTER TABLE old_tbl RENAME TO new_tbl;`",
      "Column rename: `ALTER TABLE tbl RENAME COLUMN old_col TO new_col;`",
      "PostgreSQL updates system catalog (`pg_class` / `pg_attribute`) instantly",
      "Verify app queries, triggers, and views referencing the string name",
    ],
    code: `-- Rename a table
ALTER TABLE staff RENAME TO team_members;

-- Rename a column
ALTER TABLE team_members RENAME COLUMN full_name TO display_name;`,
    expectedOutput: `ALTER TABLE
ALTER TABLE`,
    codeWalkthrough: [
      "PostgreSQL uses `ALTER TABLE ... RENAME TO` (note: `RENAME TABLE a TO b` is MySQL syntax, invalid in Postgres).",
      "Internally, PostgreSQL tracks views and FKs by numeric OID, so existing views still work (displaying the new column name if `SELECT *` wasn't expanded).",
      "In zero-downtime deployments, renaming a column breaks running app instances! Prefer expand-and-contract (add new col → dual-write/view → drop old col).",
    ],
    practicalUseCases: [
      "Renaming staging tables into production during table swaps (`old` → `backup`, `new` → `live`).",
      "Standardizing column naming conventions early in development.",
    ],
    commonMistakes: [
      "Writing MySQL's `RENAME TABLE a TO b;` in PostgreSQL.",
      "Renaming a column directly while old application pods are still running in production.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Rename table `users` to `app_users` in PostgreSQL.",
        solution: `ALTER TABLE users RENAME TO app_users;`,
      },
      {
        difficulty: "Intermediate",
        question: "Rename column `total` to `total_amount` on table `orders`.",
        solution: `ALTER TABLE orders RENAME COLUMN total TO total_amount;`,
      },
      {
        difficulty: "Advanced",
        question: "Atomically swap `orders` and `orders_new` inside a single PostgreSQL transaction.",
        solution: `BEGIN;\nALTER TABLE orders RENAME TO orders_old;\nALTER TABLE orders_new RENAME TO orders;\nCOMMIT;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "What is the exact PostgreSQL syntax to rename column `name` to `title` in table `books`?",
        answer: "ALTER TABLE books RENAME COLUMN name TO title;",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why is directly running `RENAME COLUMN` dangerous during a rolling deployment of a backend API?",
        answer:
          "Existing backend instances still issue queries referencing the old column name, causing 500 errors until rollout finishes. Use a temporary view or expand-and-contract dual-column migration instead.",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "Does renaming a table in PostgreSQL move or rewrite all of its rows on disk?",
        answer: "No—it is an instant metadata update in `pg_class`.",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "If a Foreign Key points to `customers(customer_id)` and you rename `customers` to `clients`, does the Foreign Key break?",
        answer: "No! PostgreSQL binds constraints by internal table/column OIDs, so the Foreign Key automatically follows the renamed table.",
      },
    ],
  }),

  makeSqlTopic({
    num: 56,
    slug: "drop-column",
    module: MOD,
    title: "DROP COLUMN",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["ddl", "drop-column", "alter-table"],
    simpleAnalogy:
      "`DROP COLUMN` hides a column immediately by marking it invisible in the catalog—the old values sit dormant in existing rows until future updates or `VACUUM FULL` rewrite them.",
    interviewPitch:
      "`ALTER TABLE ... DROP COLUMN` removes a column from a table's visible schema. Interestingly in PostgreSQL, dropping a column does **not** rewrite the table or immediately reclaim disk space—it marks `attisdropped = true` in `pg_attribute` in milliseconds (and drops indexes/constraints solely on that column).",
    definition:
      "`ALTER TABLE tbl DROP COLUMN col` removes a column definition (and any single-column indexes/constraints on it) from a table.",
    whyItMatters:
      "Completes cleanup migrations—and understanding that disk space isn't instantly reclaimed prevents surprises after dropping wide columns.",
    flowSteps: [
      "Check dependent views or multi-column constraints",
      "Fail if dependent views exist (unless CASCADE specified)",
      "Mark column dropped in `pg_attribute` (instant!)",
      "Physical bytes reclaimed gradually on future row updates or VACUUM FULL",
    ],
    code: `-- Safe drop if column exists
ALTER TABLE employees DROP COLUMN IF EXISTS middle_name;

-- Drop column along with dependent views/constraints
ALTER TABLE employees DROP COLUMN IF EXISTS legacy_code CASCADE;`,
    expectedOutput: `ALTER TABLE
ALTER TABLE`,
    codeWalkthrough: [
      "`IF EXISTS` prevents errors if the column was already removed.",
      "Dropping a column does NOT shrink table size immediately—use `VACUUM FULL` or `pg_repack` if reclaiming gigabytes of space is critical.",
      "In zero-downtime deploys, stop reading/writing the column in application code *before* running `DROP COLUMN`.",
    ],
    practicalUseCases: [
      "Final 'contract' phase of an expand-and-contract migration.",
      "Removing deprecated PII fields.",
    ],
    commonMistakes: [
      "Dropping a column while live application code or ORM models (`SELECT *` / mapped entities) still query it.",
      "Expecting `DROP COLUMN` to immediately shrink a 50GB table on disk.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Safely drop column `fax` from `customers` only if it exists.",
        solution: `ALTER TABLE customers DROP COLUMN IF EXISTS fax;`,
      },
      {
        difficulty: "Intermediate",
        question: "Drop both `temp_flag` and `legacy_id` from `orders` in a single `ALTER TABLE` statement.",
        solution: `ALTER TABLE orders\n  DROP COLUMN IF EXISTS temp_flag,\n  DROP COLUMN IF EXISTS legacy_id;`,
      },
      {
        difficulty: "Advanced",
        question: "Drop column `old_status` from `orders` including any views depending on it.",
        solution: `ALTER TABLE orders DROP COLUMN IF EXISTS old_status CASCADE;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "Does `ALTER TABLE big_tbl DROP COLUMN notes;` rewrite all rows in PostgreSQL?",
        answer:
          "No! PostgreSQL marks `attisdropped = true` in `pg_attribute` in constant time without rewriting the heap. Physical space is reclaimed only as rows are rewritten later (or via `VACUUM FULL` / `pg_repack`).",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What happens if a View selects `col_a` and you run `ALTER TABLE tbl DROP COLUMN col_a;` without `CASCADE`?",
        answer: "PostgreSQL rejects the `DROP COLUMN` with a dependency error to protect the view.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You dropped a huge `raw_html TEXT` column containing 40 GB of data, yet `pg_total_relation_size` stayed the same. Why?",
        answer:
          "`DROP COLUMN` only hides the column in system metadata; existing tuples still carry the old bytes on disk until rewritten or repacked.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a command to safely remove `nickname` from `users`.",
        answer: "ALTER TABLE users DROP COLUMN IF EXISTS nickname;",
      },
    ],
  }),

  makeSqlTopic({
    num: 57,
    slug: "truncate-vs-delete-vs-drop",
    module: MOD,
    title: "TRUNCATE vs DELETE vs DROP",
    difficulty: "Beginner",
    readTime: "5 min",
    tags: ["truncate", "delete", "drop", "comparison"],
    simpleAnalogy:
      "`DELETE` erases specific lines from a notebook with an eraser; `TRUNCATE` rips out all the pages leaving blank paper inside the cover; `DROP` throws the entire notebook into the shredder.",
    interviewPitch:
      "All three remove data, but differ in scope, speed, and DDL/DML classification: `DELETE` (DML) removes filtered rows row-by-row and fires triggers; `TRUNCATE` (DDL) wipes all rows instantly by deallocating pages and reclaiming space; `DROP` (DDL) destroys the table structure itself. In PostgreSQL, all three are transactional!",
    definition:
      "A core comparison of SQL's three data-removal commands across command category, `WHERE` support, triggers, identity reset, disk reclamation, and rollback behavior.",
    whyItMatters:
      "One of the top 5 most asked SQL interview questions—knowing the PostgreSQL nuances (transactional DDL/TRUNCATE + MVCC dead tuples) makes your answer stand out.",
    flowSteps: [
      "DELETE (DML): Row-by-row, supports WHERE, fires triggers, leaves dead tuples",
      "TRUNCATE (DDL): Whole table, no WHERE, page deallocation, optional RESTART IDENTITY",
      "DROP (DDL): Destroys table + indexes + constraints + metadata",
      "PostgreSQL note: ALL THREE can be rolled back inside BEGIN ... ROLLBACK!",
    ],
    code: `-- 1. DELETE: specific rows, keeps structure & identity counter
DELETE FROM orders WHERE status = 'cancelled';

-- 2. TRUNCATE: all rows fast, keeps structure, resets IDs
TRUNCATE TABLE staging_orders RESTART IDENTITY;

-- 3. DROP: deletes data AND table schema completely
DROP TABLE IF EXISTS old_staging_orders;`,
    expectedOutput: `DELETE 2
TRUNCATE TABLE
DROP TABLE`,
    codeWalkthrough: [
      "Speed ranking (emptying 10M rows): `DROP` ≈ `TRUNCATE` (milliseconds) >> `DELETE` (minutes + WAL/VACUUM overhead).",
      "Only `DELETE` accepts a `WHERE` clause.",
      "Unlike MySQL/Oracle, PostgreSQL allows rolling back `DELETE`, `TRUNCATE`, AND `DROP` if executed inside an explicit `BEGIN` transaction.",
    ],
    practicalUseCases: [
      "Use `DELETE` when removing a subset of rows (`WHERE ...`).",
      "Use `TRUNCATE` when resetting an entire staging/test table.",
      "Use `DROP` when retiring a table permanently.",
    ],
    commonMistakes: [
      "Telling an interviewer that `TRUNCATE` or `DROP` can *never* be rolled back (true in MySQL/Oracle, FALSE in PostgreSQL!).",
      "Running `DELETE FROM big_table;` without `WHERE` instead of `TRUNCATE TABLE big_table;`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Choose the right command for: (a) remove users under age 18, (b) wipe a test table and reset IDs to 1, (c) remove an unused table permanently.",
        solution: `-- (a) DELETE FROM users WHERE age < 18;\n-- (b) TRUNCATE TABLE users RESTART IDENTITY;\n-- (c) DROP TABLE users;`,
      },
      {
        difficulty: "Intermediate",
        question: "Write a PostgreSQL transaction proving that `TRUNCATE` can be rolled back without losing rows.",
        solution: `BEGIN;\nTRUNCATE TABLE employees;\nSELECT COUNT(*) FROM employees; -- 0\nROLLBACK;\nSELECT COUNT(*) FROM employees; -- Original count restored!`,
      },
      {
        difficulty: "Advanced",
        question: "Which command fires `BEFORE DELETE` row-level triggers: `DELETE`, `TRUNCATE`, or `DROP`?",
        solution: `-- Only DELETE fires row-level BEFORE/AFTER DELETE triggers.\n-- TRUNCATE only fires statement-level ON TRUNCATE triggers (if defined).`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "Compare `DELETE`, `TRUNCATE`, and `DROP` across: SQL category, `WHERE` support, triggers, and disk space.",
        answer:
          "`DELETE` is DML, supports `WHERE`, fires row-level triggers, and leaves dead tuples until `VACUUM`. `TRUNCATE` is DDL, wipes the whole table without `WHERE`, skips row triggers, and immediately frees disk space. `DROP` is DDL and removes the table schema, indexes, and data completely.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Can `TRUNCATE` and `DROP` be rolled back in PostgreSQL?",
        answer:
          "Yes! PostgreSQL implements transactional DDL, so wrapping `TRUNCATE` or `DROP` inside `BEGIN ... ROLLBACK` restores everything cleanly.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You need to empty a 50-million-row temporary ETL table every night and reset its `id` sequence to 1. Which command should you use?",
        answer: "`TRUNCATE TABLE etl_stage RESTART IDENTITY;` — instant execution, frees disk space, and resets the sequence.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write the three commands to (1) delete unpaid orders, (2) truncate `logs`, and (3) drop `temp_table`.",
        answer: "DELETE FROM orders WHERE status = 'unpaid'; TRUNCATE TABLE logs; DROP TABLE IF EXISTS temp_table;",
      },
    ],
  }),
];
