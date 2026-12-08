import { makeSqlTopic } from "./helper.js";

const MOD = "10. Advanced PostgreSQL";

export const sqlModule10AdvancedPostgresql = [
  makeSqlTopic({
    num: 108,
    slug: "sql-functions",
    module: MOD,
    title: "SQL Functions",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["functions", "volatility", "sql-language"],
    simpleAnalogy:
      "A PostgreSQL SQL Function is a reusable macro stored inside the database—call `calculate_tax(100)` anywhere inside a `SELECT` or `WHERE` just like built-in `ROUND()`!",
    interviewPitch:
      "User-Defined Functions (`CREATE FUNCTION`) accept parameters, return a scalar value or table (`RETURNS TABLE`), and can be called directly inside `SELECT`, `WHERE`, and `JOIN`. Marking pure SQL functions `IMMUTABLE` or `STABLE` (and writing lightweight ones in `LANGUAGE sql` rather than `plpgsql`) lets PostgreSQL's planner inline them and use indexes!",
    definition:
      "A PostgreSQL Function (`CREATE OR REPLACE FUNCTION`) is a named, reusable routine that executes SQL or procedural logic and returns a value or result set.",
    whyItMatters:
      "Centralizes reusable domain formulas and allows clean parameterized table-valued functions (`RETURNS TABLE(...)`).",
    flowSteps: [
      "Define signature: `CREATE FUNCTION fn(args) RETURNS type`",
      "Specify volatility: `IMMUTABLE`, `STABLE`, or `VOLATILE` (default)",
      "Choose `LANGUAGE sql` (can be inlined by planner!) or `plpgsql`",
      "Call inside any SELECT query: `SELECT fn(col) FROM tbl;`",
    ],
    code: `-- Pure SQL function (IMMUTABLE allows indexing & planner inlining!)
CREATE OR REPLACE FUNCTION calc_discount_price(price NUMERIC, pct NUMERIC)
RETURNS NUMERIC
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT ROUND(price * (1 - pct / 100.0), 2);
$$;

SELECT name, price, calc_discount_price(price, 15) AS sale_price
FROM products;`,
    expectedOutput: `CREATE FUNCTION
    name    | price  | sale_price
------------+--------+------------
 Mechanical | 120.00 |     102.00`,
    codeWalkthrough: [
      "`IMMUTABLE`: always returns the exact same output for the same inputs (required for Expression Indexes!).",
      "`STABLE`: constant within a single query (e.g., reads tables or `NOW()`). `VOLATILE` (default): can modify DB or vary per call (e.g., `random()`).",
      "Functions CANNOT execute `COMMIT` or `ROLLBACK` (use Stored Procedures for transaction control).",
    ],
    practicalUseCases: [
      "Reusable business tax/discount calculations (`IMMUTABLE`).",
      "Parameterized virtual views via `RETURNS TABLE (...)`.",
    ],
    commonMistakes: [
      "Marking a function `IMMUTABLE` when it actually queries a table or calls `NOW()` (causes silent wrong/stale query results!).",
      "Using `VOLATILE` (default) on a pure function called in `WHERE`, blocking index usage and parallel query execution.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a `LANGUAGE sql` `IMMUTABLE` function `to_annual(monthly_sal NUMERIC)` returning `monthly_sal * 12`.",
        solution: `CREATE OR REPLACE FUNCTION to_annual(monthly_sal NUMERIC)\nRETURNS NUMERIC LANGUAGE sql IMMUTABLE AS $$\n  SELECT monthly_sal * 12;\n$$;`,
      },
      {
        difficulty: "Intermediate",
        question: "Create a table-returning function `get_dept_employees(p_dept TEXT)` returning `(emp_id INT, full_name TEXT, salary NUMERIC)`.",
        solution: `CREATE OR REPLACE FUNCTION get_dept_employees(p_dept TEXT)\nRETURNS TABLE (emp_id INT, full_name TEXT, salary NUMERIC)\nLANGUAGE sql STABLE AS $$\n  SELECT emp_id, full_name, salary FROM employees WHERE department = p_dept;\n$$;`,
      },
      {
        difficulty: "Advanced",
        question: "Create an `IMMUTABLE` helper function `normalize_email(e TEXT)` and build an expression index using it on `users`.",
        solution: `CREATE OR REPLACE FUNCTION normalize_email(e TEXT)\nRETURNS TEXT LANGUAGE sql IMMUTABLE STRICT AS $$\n  SELECT LOWER(TRIM(e));\n$$;\nCREATE UNIQUE INDEX idx_users_norm_email ON users (normalize_email(email));`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Explain the three PostgreSQL function volatility categories: `IMMUTABLE`, `STABLE`, and `VOLATILE`.",
        answer:
          "`IMMUTABLE`: pure function depending solely on inputs (safe for expression indexes & constant folding). `STABLE`: reads tables/time (`NOW()`) without modifying data, consistent within one scan. `VOLATILE` (default): can mutate DB or return different values on every call.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why can a `LANGUAGE sql` function be faster than an equivalent `LANGUAGE plpgsql` function?",
        answer:
          "PostgreSQL's planner can **inline** simple `LANGUAGE sql` functions directly into the outer SQL query tree, enabling index scans and predicate pushdown—whereas `plpgsql` functions act as black boxes.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `STRICT` (or `RETURNS NULL ON NULL INPUT`) do on a PostgreSQL function?",
        answer: "If any argument passed is `NULL`, PostgreSQL skips executing the function body and immediately returns `NULL`.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query calling a table-returning function `get_dept_employees('Engineering')`.",
        answer: "SELECT * FROM get_dept_employees('Engineering');",
      },
    ],
  }),

  makeSqlTopic({
    num: 109,
    slug: "stored-procedures",
    module: MOD,
    title: "Stored Procedures",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["procedures", "call", "transactions"],
    simpleAnalogy:
      "A Function computes an answer inside a `SELECT`; a Stored Procedure (`CALL`) is a batch script runner that can perform work, `COMMIT` a batch, and keep going in a new transaction!",
    interviewPitch:
      "Introduced in PostgreSQL 11, Stored Procedures (`CREATE PROCEDURE ... CALL proc()`) do not return a direct result set like functions, but uniquely allow **transaction control (`COMMIT` and `ROLLBACK`) inside their body**—making them ideal for long-running batch cleanups that commit every 10,000 rows without holding huge locks.",
    definition:
      "A Stored Procedure is a named procedural routine invoked via `CALL` that can execute DML/DDL and manage transaction boundaries (`COMMIT`/`ROLLBACK`) internally.",
    whyItMatters:
      "Enables chunked batch archiving/deletion inside the database without blowing up transaction log locks or WAL bloat.",
    flowSteps: [
      "Define via `CREATE OR REPLACE PROCEDURE name(params) LANGUAGE plpgsql AS $$ ... $$`",
      "Invoke via `CALL name(args);` (NOT `SELECT`!)",
      "Can execute `COMMIT;` or `ROLLBACK;` between loop batches",
      "Optionally return values via `INOUT` parameters",
    ],
    code: `CREATE OR REPLACE PROCEDURE transfer_funds(
  sender_id INT,
  receiver_id INT,
  amount NUMERIC
)
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE bank_accounts SET balance = balance - amount WHERE id = sender_id;
  UPDATE bank_accounts SET balance = balance + amount WHERE id = receiver_id;
  COMMIT;
END;
$$;

CALL transfer_funds(1, 2, 250.00);`,
    expectedOutput: `CREATE PROCEDURE
CALL`,
    codeWalkthrough: [
      "Notice `CALL transfer_funds(...)`—calling a procedure with `SELECT` throws an error!",
      "If you call a procedure *from inside* an outer explicit `BEGIN; ...` block or another function, `COMMIT` inside the procedure is forbidden.",
    ],
    practicalUseCases: [
      "Chunked batch deletes (`DELETE ... LIMIT 10000; COMMIT;` in a loop) avoiding massive lock queues.",
      "Encapsulating multi-step administrative maintenance routines.",
    ],
    commonMistakes: [
      "Trying to invoke a procedure with `SELECT my_proc();` instead of `CALL my_proc();`.",
      "Calling a procedure that runs `COMMIT` inside an outer `BEGIN ...` transaction block.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Create a simple procedure `log_event(msg TEXT)` that inserts into `audit_logs(message)` and invoke it with `CALL`.",
        solution: `CREATE OR REPLACE PROCEDURE log_event(msg TEXT)\nLANGUAGE plpgsql AS $$\nBEGIN\n  INSERT INTO audit_logs (message) VALUES (msg);\nEND;\n$$;\nCALL log_event('Backup started');`,
      },
      {
        difficulty: "Intermediate",
        question: "Create a procedure with an `INOUT total_deleted INT` parameter that deletes expired rows in `sessions` and returns how many were deleted.",
        solution: `CREATE OR REPLACE PROCEDURE cleanup_sessions(INOUT total_deleted INT DEFAULT 0)\nLANGUAGE plpgsql AS $$\nBEGIN\n  DELETE FROM sessions WHERE expires_at < NOW();\n  GET DIAGNOSTICS total_deleted = ROW_COUNT;\n  COMMIT;\nEND;\n$$;`,
      },
      {
        difficulty: "Advanced",
        question: "Write a batch-cleanup procedure deleting old `logs` in chunks of 5,000 rows and calling `COMMIT;` after each chunk.",
        solution: `CREATE OR REPLACE PROCEDURE purge_old_logs()\nLANGUAGE plpgsql AS $$\nDECLARE rows_gone INT;\nBEGIN\n  LOOP\n    DELETE FROM logs WHERE ctid IN (\n      SELECT ctid FROM logs WHERE created_at < NOW() - INTERVAL '90 days' LIMIT 5000\n    );\n    GET DIAGNOSTICS rows_gone = ROW_COUNT;\n    COMMIT;\n    EXIT WHEN rows_gone = 0;\n  END LOOP;\nEND;\n$$;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What are the main differences between a PostgreSQL `FUNCTION` and a `PROCEDURE`?",
        answer:
          "1) Functions are called in `SELECT` and must return a value/set; Procedures are invoked with `CALL` and don't return a result set (only optional `INOUT` params). 2) Procedures can `COMMIT` and `ROLLBACK` inside their body; Functions cannot.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "When is a Stored Procedure with internal `COMMIT` vastly better than a single huge `DELETE` statement?",
        answer:
          "When deleting 50 million old rows: a single `DELETE` locks rows, generates massive WAL spikes, and slows down replication. A procedure looping in 5,000-row batches with `COMMIT` keeps locks brief and WAL smooth.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "How do you execute a Stored Procedure named `nightly_cleanup` taking no arguments?",
        answer: "CALL nightly_cleanup();",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "In which PostgreSQL version were Stored Procedures (`CREATE PROCEDURE`) introduced?",
        answer: "PostgreSQL 11.",
      },
    ],
  }),

  makeSqlTopic({
    num: 110,
    slug: "triggers",
    module: MOD,
    title: "Triggers",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["triggers", "audit", "updated-at"],
    simpleAnalogy:
      "A Trigger is an automatic motion-sensor light in a hallway: whenever an `INSERT`, `UPDATE`, or `DELETE` walks past that table, PostgreSQL automatically fires your trigger function!",
    interviewPitch:
      "In PostgreSQL, triggers are defined in two steps: 1) create a **Trigger Function** (`RETURNS TRIGGER`) with access to `NEW`, `OLD`, and `TG_OP`, and 2) bind it with `CREATE TRIGGER` (`BEFORE` or `AFTER`, `FOR EACH ROW` or `FOR EACH STATEMENT`). Keep triggers lightweight—heavy network/business logic inside triggers hides side-effects and slows down writes!",
    definition:
      "A Trigger is a database callback automatically invoked by PostgreSQL before, after, or instead of `INSERT`, `UPDATE`, `DELETE`, or `TRUNCATE` events on a table or view.",
    whyItMatters:
      "Automates `updated_at` timestamps, immutable audit logs, and full-text `tsvector` maintenance reliably regardless of which script edits the table.",
    flowSteps: [
      "1. Write trigger function returning `TRIGGER` (uses `NEW` / `OLD` records)",
      "2. Attach via `CREATE TRIGGER trg_name BEFORE/AFTER event ON tbl FOR EACH ROW`",
      "3. `BEFORE` trigger can modify `NEW.col` or return `NULL` to cancel row op",
      "4. `AFTER` trigger logs audit history after constraints have passed",
    ],
    code: `-- Step 1: Trigger Function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

-- Step 2: Attach trigger to orders table
CREATE TRIGGER trg_orders_updated_at
BEFORE UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();`,
    expectedOutput: `CREATE FUNCTION
CREATE TRIGGER`,
    codeWalkthrough: [
      "`NEW` holds the incoming row on `INSERT`/`UPDATE` (`NULL` on `DELETE`). `OLD` holds the prior row on `UPDATE`/`DELETE` (`NULL` on `INSERT`).",
      "A `BEFORE` row trigger returning `NEW` saves the modified row; returning `NULL` silently skips that row's write.",
      "Use `WHEN (OLD.status IS DISTINCT FROM NEW.status)` on `CREATE TRIGGER` to avoid firing needlessly when unrelated columns change!",
    ],
    practicalUseCases: [
      "Auto-stamping `updated_at = NOW()` on every `UPDATE`.",
      "Writing tamper-proof audit logs (`AFTER INSERT OR UPDATE OR DELETE`).",
    ],
    commonMistakes: [
      "Forgetting `RETURN NEW;` in a `BEFORE INSERT/UPDATE` trigger (causes `control reached end of trigger procedure without RETURN` error!).",
      "Creating an `AFTER UPDATE` trigger that runs `UPDATE` on the *same* table without a guard condition, triggering infinite recursion!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Write a trigger function + `CREATE TRIGGER` that automatically normalizes `NEW.email = LOWER(TRIM(NEW.email))` before inserting or updating `users`.",
        solution: `CREATE OR REPLACE FUNCTION norm_user_email() RETURNS TRIGGER LANGUAGE plpgsql AS $$\nBEGIN\n  NEW.email := LOWER(TRIM(NEW.email));\n  RETURN NEW;\nEND;\n$$;\nCREATE TRIGGER trg_users_norm_email BEFORE INSERT OR UPDATE ON users FOR EACH ROW EXECUTE FUNCTION norm_user_email();`,
      },
      {
        difficulty: "Intermediate",
        question: "Write an `AFTER UPDATE` trigger that inserts an entry into `salary_audit(emp_id, old_sal, new_sal, changed_at)` ONLY when `salary` actually changes.",
        solution: `CREATE OR REPLACE FUNCTION log_salary_change() RETURNS TRIGGER LANGUAGE plpgsql AS $$\nBEGIN\n  INSERT INTO salary_audit (emp_id, old_sal, new_sal, changed_at)\n  VALUES (NEW.emp_id, OLD.salary, NEW.salary, NOW());\n  RETURN NULL;\nEND;\n$$;\nCREATE TRIGGER trg_emp_sal_audit AFTER UPDATE OF salary ON employees\nFOR EACH ROW WHEN (OLD.salary IS DISTINCT FROM NEW.salary)\nEXECUTE FUNCTION log_salary_change();`,
      },
      {
        difficulty: "Advanced",
        question: "Explain in comments and DDL how to prevent rows in `audit_logs` from ever being `UPDATE`d or `DELETE`d using a trigger.",
        solution: `CREATE OR REPLACE FUNCTION forbid_audit_mutation() RETURNS TRIGGER LANGUAGE plpgsql AS $$\nBEGIN\n  RAISE EXCEPTION 'audit_logs is append-only!';\nEND;\n$$;\nCREATE TRIGGER trg_audit_immutable BEFORE UPDATE OR DELETE ON audit_logs FOR EACH ROW EXECUTE FUNCTION forbid_audit_mutation();`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "Compare `BEFORE` triggers vs. `AFTER` triggers in PostgreSQL.",
        answer:
          "`BEFORE` triggers run before the row hits disk or constraints check it—ideal for modifying `NEW` values (like `updated_at`) or rejecting invalid changes. `AFTER` triggers run after constraints succeed—ideal for cascading actions or writing audit logs.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between `FOR EACH ROW` and `FOR EACH STATEMENT` triggers?",
        answer:
          "If an `UPDATE` modifies 1,000 rows, a `FOR EACH ROW` trigger fires 1,000 times (with `NEW`/`OLD`). A `FOR EACH STATEMENT` trigger fires strictly once per SQL statement (and can use `REFERENCING NEW TABLE AS ...` transition tables in PG 10+!).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "What happens if an `AFTER UPDATE` trigger runs an `UPDATE` on the exact same table, and how do you avoid infinite loops?",
        answer:
          "It can recurse infinitely until hitting stack depth! Prevent it by firing `BEFORE UPDATE` and mutating `NEW` directly instead of issuing another `UPDATE`, or adding `WHEN (pg_trigger_depth() < 1)`.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Which special record variables are available inside a PostgreSQL row-level trigger (`NEW` vs `OLD`)?",
        answer: "`INSERT` has `NEW` only; `DELETE` has `OLD` only; `UPDATE` has both `OLD` and `NEW`.",
      },
    ],
  }),

  makeSqlTopic({
    num: 111,
    slug: "plpgsql",
    module: MOD,
    title: "PL/pgSQL",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["plpgsql", "procedural", "variables", "loops"],
    simpleAnalogy:
      "Standard SQL asks questions in one single sentence; `PL/pgSQL` wraps SQL inside variables, `IF / ELSE`, `FOR` loops, and error handling—like adding Python/JS control flow directly inside PostgreSQL!",
    interviewPitch:
      "PL/pgSQL is PostgreSQL's built-in procedural extension to SQL used in functions, procedures, triggers, and anonymous `DO $$ ... $$` blocks. It adds variable declaration (`DECLARE`), conditionals (`IF/ELSIF`), loops (`FOR rec IN SELECT ...`), and `RAISE` logging/errors directly near the data to eliminate network round-trips.",
    definition:
      "PL/pgSQL (Procedural Language/PostgreSQL) is a block-structured procedural language integrated into PostgreSQL for writing functions, stored procedures, triggers, and `DO` scripts.",
    whyItMatters:
      "Ideal for complex data migrations (`DO $$ ... $$`), triggers, and transactional multi-step database workflows.",
    flowSteps: [
      "`DECLARE` variables (supports anchored types like `employees.salary%TYPE`)",
      "`BEGIN` procedural code block",
      "Use `SELECT ... INTO var`, `IF ... THEN ... END IF`, and `FOR ... LOOP`",
      "End with `END;` (inside `$$ ... $$` dollar-quoted strings)",
    ],
    code: `-- Anonymous PL/pgSQL block using DO $$ ... $$
DO $$
DECLARE
  v_count INT;
  v_avg   NUMERIC(10, 2);
BEGIN
  SELECT COUNT(*), ROUND(AVG(salary), 2)
  INTO v_count, v_avg
  FROM employees;

  IF v_count > 0 THEN
    RAISE NOTICE 'Employees: %, Avg Salary: %', v_count, v_avg;
  ELSE
    RAISE NOTICE 'No employees found';
  END IF;
END $$;`,
    expectedOutput: `NOTICE:  Employees: 3, Avg Salary: 85000.00
DO`,
    codeWalkthrough: [
      "Dollar quoting `$$ ... $$` removes the headache of escaping single quotes inside SQL strings!",
      "`SELECT ... INTO v_var` assigns query results into variables (use `INTO STRICT` to throw an error if 0 or >1 rows match!).",
      "`employees.salary%TYPE` dynamically inherits the exact type of that column.",
    ],
    practicalUseCases: [
      "Writing idempotent migration scripts inside `DO $$ BEGIN IF NOT EXISTS ... END $$;`.",
      "Building triggers and stored procedures.",
    ],
    commonMistakes: [
      "Naming a PL/pgSQL variable the same as a table column (e.g., `salary` instead of `v_salary` or `p_salary`)—causes `column reference is ambiguous` bugs!",
      "Forgetting `STRICT` on `SELECT INTO` when expecting strictly 1 row.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Write an anonymous `DO $$` block declaring a variable `v_total INT` counting `orders` and printing it with `RAISE NOTICE`.",
        solution: `DO $$\nDECLARE v_total INT;\nBEGIN\n  SELECT COUNT(*) INTO v_total FROM orders;\n  RAISE NOTICE 'Total orders: %', v_total;\nEND $$;`,
      },
      {
        difficulty: "Intermediate",
        question: "Write a PL/pgSQL loop iterating through all `'Engineering'` employees (`FOR rec IN SELECT ...`) and raising a `NOTICE` with each `full_name`.",
        solution: `DO $$\nDECLARE rec RECORD;\nBEGIN\n  FOR rec IN SELECT full_name, salary FROM employees WHERE department = 'Engineering' LOOP\n    RAISE NOTICE '% earns %', rec.full_name, rec.salary;\n  END LOOP;\nEND $$;`,
      },
      {
        difficulty: "Advanced",
        question: "Use `SELECT ... INTO STRICT` inside a function `get_salary(p_emp_id INT)` so missing or duplicate IDs raise an error automatically.",
        solution: `CREATE OR REPLACE FUNCTION get_salary(p_emp_id INT)\nRETURNS NUMERIC LANGUAGE plpgsql AS $$\nDECLARE v_sal employees.salary%TYPE;\nBEGIN\n  SELECT salary INTO STRICT v_sal FROM employees WHERE emp_id = p_emp_id;\n  RETURN v_sal;\nEND;\n$$;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What does `DO $$ ... $$;` do in PostgreSQL?",
        answer: "It executes an anonymous, one-off PL/pgSQL block immediately without creating a permanent stored function.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between `SELECT ... INTO v_var` and `SELECT ... INTO STRICT v_var` in PL/pgSQL?",
        answer:
          "`INTO` silently sets `v_var = NULL` if 0 rows match and picks the first row if >1 rows match. `INTO STRICT` throws `NO_DATA_FOUND` (0 rows) or `TOO_MANY_ROWS` (>1 rows).",
      },
      {
        difficulty: "Beginner",
        category: "Scenario",
        question: "Why do PostgreSQL developers prefix PL/pgSQL variables with `v_` or `p_`?",
        answer: "To prevent variable names from colliding with column names inside SQL queries (e.g. `WHERE emp_id = p_emp_id` instead of `WHERE emp_id = emp_id`).",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a `DO` block that checks if index `idx_emp_dept` exists and logs a `NOTICE`.",
        answer:
          "DO $$ BEGIN IF EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_emp_dept') THEN RAISE NOTICE 'Index exists'; END IF; END $$;",
      },
    ],
  }),

  makeSqlTopic({
    num: 112,
    slug: "exception-handling",
    module: MOD,
    title: "Exception Handling",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["plpgsql", "exceptions", "sqlstate", "error-handling"],
    simpleAnalogy:
      "An `EXCEPTION WHEN ... THEN` block in PL/pgSQL is `try / catch` for SQL—catching errors like division by zero or duplicate keys gracefully instead of crashing your procedure.",
    interviewPitch:
      "PL/pgSQL handles runtime errors via `BEGIN ... EXCEPTION WHEN condition THEN ... END;`. Under the hood, PostgreSQL wraps every `EXCEPTION` block in an implicit subtransaction (`SAVEPOINT`) so changes inside the failing `BEGIN` block roll back cleanly while earlier outer work survives. Use `GET STACKED DIAGNOSTICS` for detailed error info, and avoid `EXCEPTION` inside hot loops (prefer `ON CONFLICT`).",
    definition:
      "Exception Handling in PL/pgSQL intercepts SQLSTATE errors inside a `BEGIN ... EXCEPTION ... END` block, rolls back the block's partial work, and runs recovery logic.",
    whyItMatters:
      "Allows custom business validation errors (`RAISE EXCEPTION ... USING ERRCODE = ...`) and graceful recovery in stored routines.",
    flowSteps: [
      "Enter `BEGIN ... EXCEPTION` block (PostgreSQL opens implicit SAVEPOINT)",
      "If error occurs, undo partial writes inside that block",
      "Match `WHEN unique_violation`, `WHEN division_by_zero`, or `WHEN OTHERS`",
      "Optionally inspect `SQLSTATE` / `SQLERRM` or `GET STACKED DIAGNOSTICS`",
    ],
    code: `CREATE OR REPLACE FUNCTION safe_divide(a NUMERIC, b NUMERIC)
RETURNS NUMERIC
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN a / b;
EXCEPTION
  WHEN division_by_zero THEN
    RAISE NOTICE 'Division by zero caught (SQLSTATE: %)', SQLSTATE;
    RETURN NULL;
END;
$$;

SELECT safe_divide(10, 2) AS ok_val, safe_divide(10, 0) AS err_val;`,
    expectedOutput: `NOTICE:  Division by zero caught (SQLSTATE: 22012)
 ok_val | err_val
--------+---------
   5.00 |    NULL`,
    codeWalkthrough: [
      "Always catch specific error names (`unique_violation`, `foreign_key_violation`, `division_by_zero`) instead of blindly swallowing `WHEN OTHERS`.",
      "Remember the hidden cost: each `EXCEPTION` block creates a subtransaction (`SAVEPOINT`), so don't place it inside a 100,000-row loop when `INSERT ... ON CONFLICT` works!",
    ],
    practicalUseCases: [
      "Throwing clean custom application errors (`RAISE EXCEPTION 'Insufficient funds' USING ERRCODE = 'P0001'`).",
      "Catching `no_data_found` from `SELECT INTO STRICT`.",
    ],
    commonMistakes: [
      "Swallowing `WHEN OTHERS THEN NULL;` silently and hiding real bugs or disk-full errors!",
      "Using `BEGIN ... EXCEPTION WHEN unique_violation` inside tight loops instead of `INSERT ... ON CONFLICT DO NOTHING`.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Write a PL/pgSQL `DO` block that attempts `10 / 0` and catches `division_by_zero` with a `RAISE NOTICE`.",
        solution: `DO $$\nDECLARE x INT;\nBEGIN\n  x := 10 / 0;\nEXCEPTION WHEN division_by_zero THEN\n  RAISE NOTICE 'Caught division by zero!';\nEND $$;`,
      },
      {
        difficulty: "Intermediate",
        question: "Raise a custom exception if a withdrawal `amount` exceeds `balance`, specifying custom `ERRCODE = 'P0002'` and `HINT`.",
        solution: `DO $$\nDECLARE v_bal NUMERIC := 50; v_amt NUMERIC := 100;\nBEGIN\n  IF v_amt > v_bal THEN\n    RAISE EXCEPTION 'Insufficient balance (% < %)', v_bal, v_amt\n      USING ERRCODE = 'P0002', HINT = 'Deposit more funds first';\n  END IF;\nEND $$;`,
      },
      {
        difficulty: "Advanced",
        question: "Capture `RETURNED_SQLSTATE` and `MESSAGE_TEXT` inside an `EXCEPTION` handler using `GET STACKED DIAGNOSTICS`.",
        solution: `DO $$\nDECLARE v_state TEXT; v_msg TEXT;\nBEGIN\n  PERFORM 1 / 0;\nEXCEPTION WHEN OTHERS THEN\n  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;\n  RAISE NOTICE 'Code: %, Message: %', v_state, v_msg;\nEND $$;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "How does PostgreSQL implement `BEGIN ... EXCEPTION ... END` under the hood?",
        answer:
          "By wrapping the protected block in an implicit **subtransaction (`SAVEPOINT`)**. If an error is raised, PostgreSQL rolls back only to that internal savepoint before jumping into the `EXCEPTION` handler.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why is `INSERT ... ON CONFLICT DO UPDATE` much faster than catching `unique_violation` inside a PL/pgSQL `EXCEPTION` loop?",
        answer:
          "Each `EXCEPTION` block creates a subtransaction XID; exceeding 64 active subtransactions per session triggers `SubtransSLRU` contention and degrades performance across replicas too. `ON CONFLICT` handles duplicates atomically with zero subtransactions.",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `RAISE NOTICE` and `RAISE EXCEPTION`?",
        answer: "`RAISE NOTICE` logs an informational message and continues execution; `RAISE EXCEPTION` aborts the current block/transaction with an error unless caught.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a PL/pgSQL statement raising an exception `'Invalid age'` with hint `'Age must be >= 18'`.",
        answer: "RAISE EXCEPTION 'Invalid age' USING HINT = 'Age must be >= 18';",
      },
    ],
  }),

  makeSqlTopic({
    num: 113,
    slug: "cursors",
    module: MOD,
    title: "Cursors",
    difficulty: "Advanced",
    readTime: "4 min",
    tags: ["cursors", "streaming", "plpgsql", "fetch"],
    simpleAnalogy:
      "Reading 10 million rows at once is like downloading an entire 4K movie before pressing Play. A Cursor is streaming it chunk-by-chunk (`FETCH 1000`), keeping your client's RAM tiny!",
    interviewPitch:
      "A Cursor (`DECLARE ... CURSOR FOR SELECT ...` + `FETCH`) points into an active query result and streams rows incrementally instead of buffering the whole result set in memory. In PostgreSQL, standard cursors must live inside a transaction (`BEGIN ... COMMIT`) unless declared `WITH HOLD`—and set-based SQL (`UPDATE`/`JOIN`/window functions) is always preferred over row-by-row cursor loops!",
    definition:
      "A Cursor is a database pointer/iterator over the result set of a query that retrieves rows sequentially in controlled batches.",
    whyItMatters:
      "Prevents client/driver OOM crashes when exporting or streaming millions of rows, while highlighting why row-by-row cursor loops in SQL are an anti-pattern compared to set-based SQL.",
    flowSteps: [
      "Open transaction (`BEGIN;`)",
      "`DECLARE cur CURSOR FOR SELECT ...`",
      "`FETCH FORWARD 1000 FROM cur;` repeatedly until 0 rows",
      "`CLOSE cur;` and `COMMIT;`",
    ],
    code: `BEGIN;
  DECLARE emp_cursor CURSOR FOR
    SELECT emp_id, full_name, salary FROM employees ORDER BY emp_id;

  FETCH 2 FROM emp_cursor;
  FETCH 2 FROM emp_cursor;
  CLOSE emp_cursor;
COMMIT;`,
    expectedOutput: `BEGIN
DECLARE CURSOR
 emp_id |  full_name  |  salary
--------+-------------+----------
      1 | Aarav Mehta | 95000.00
      2 | Priya Nair  | 88000.00
 emp_id |  full_name  |  salary
--------+-------------+----------
      3 | Rohan Das   | 72000.00
CLOSE CURSOR
COMMIT`,
    codeWalkthrough: [
      "Cursor streaming in application drivers (like `pg-cursor` in Node.js or server-side cursors in Python `psycopg`) uses this exact `DECLARE` + `FETCH n` mechanism!",
      "`MOVE 100 FROM cur` skips rows without transferring them over the network.",
      "Do NOT write a PL/pgSQL cursor loop just to `UPDATE` rows one by one—a single set-based `UPDATE` is 50× faster!",
    ],
    practicalUseCases: [
      "Streaming a 5-million-row CSV export from a backend API without crashing Node.js/Python RAM.",
      "Returning a `REFCURSOR` from a PL/pgSQL function for paginated client consumption.",
    ],
    commonMistakes: [
      "Using row-by-row cursor loops (RBAR: Row-By-Agonizing-Row) instead of a single set-based `UPDATE` or `INSERT ... SELECT`.",
      "Using `WITH HOLD` cursors carelessly (materializes the entire cursor on disk at `COMMIT`!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Inside a transaction, declare a cursor `ord_cur` over `orders ORDER BY order_id` and fetch the first 5 rows.",
        solution: `BEGIN;\nDECLARE ord_cur CURSOR FOR SELECT order_id, total FROM orders ORDER BY order_id;\nFETCH 5 FROM ord_cur;\nCLOSE ord_cur;\nCOMMIT;`,
      },
      {
        difficulty: "Intermediate",
        question: "Declare a `SCROLL` cursor over `employees` and demonstrate fetching forward 2 rows, then `FETCH PRIOR` to step backward 1 row.",
        solution: `BEGIN;\nDECLARE emp_scroll SCROLL CURSOR FOR SELECT emp_id, full_name FROM employees ORDER BY emp_id;\nFETCH 2 FROM emp_scroll;\nFETCH PRIOR FROM emp_scroll;\nCLOSE emp_scroll;\nCOMMIT;`,
      },
      {
        difficulty: "Advanced",
        question: "Refactor this slow PL/pgSQL cursor loop into a single fast set-based SQL `UPDATE`: looping over `employees` and adding `1000` to `Engineering` salaries.",
        solution: `-- Set-based SQL (50x faster than a cursor loop!):\nUPDATE employees SET salary = salary + 1000 WHERE department = 'Engineering';`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What is a SQL Cursor, and when is it legitimately useful?",
        answer:
          "A cursor streams query rows in small batches (`FETCH 1000`). It is genuinely useful in backend drivers for streaming massive exports without blowing up application memory.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why should you prefer set-based SQL (`UPDATE ...`, `JOIN`, Window Functions) over cursor loops inside PL/pgSQL?",
        answer:
          "Set-based SQL lets PostgreSQL's optimizer use Hash/Merge joins, parallel workers, and bulk page I/O—whereas a cursor processes Row-By-Agonizing-Row (RBAR), executing thousands of context switches and index lookups.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "What happens if you declare a cursor `WITH HOLD` and then run `COMMIT`?",
        answer:
          "Normally cursors close automatically on `COMMIT`. `WITH HOLD` keeps the cursor alive across transactions, forcing PostgreSQL to materialize any remaining unread rows into a temporary buffer on disk at commit time.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write the SQL commands to fetch the next 100 rows from an open cursor named `export_cur` and then close it.",
        answer: "FETCH 100 FROM export_cur; CLOSE export_cur;",
      },
    ],
  }),

  makeSqlTopic({
    num: 114,
    slug: "json-and-jsonb",
    module: MOD,
    title: "JSON and JSONB",
    difficulty: "Intermediate",
    readTime: "6 min",
    tags: ["json", "jsonb", "gin", "postgresql"],
    simpleAnalogy:
      "`JSON` stores raw text just like you typed it (keeping spaces & duplicate keys). `JSONB` parses it into a super-fast **Binary** tree at write time so PostgreSQL can index and query keys inside it instantaneously!",
    interviewPitch:
      "PostgreSQL has industry-leading semi-structured support via `JSON` and `JSONB`. **Always prefer `JSONB`**: it decomposes JSON into an efficient binary format, drops whitespace/duplicate keys, supports `GIN` indexing (`@>`, `?`, `?|`), and offers rich operators (`->` returns JSONB, `->>` returns `TEXT`, `jsonb_set` updates paths).",
    definition:
      "`JSONB` is PostgreSQL's decomposed binary JSON data type supporting nested document storage, indexing (`GIN`), and path-based querying inside relational tables.",
    whyItMatters:
      "Lets you combine strict relational integrity for core columns with flexible, indexable JSON attributes (`metadata`, `webhook_payload`, `settings`) in one database.",
    flowSteps: [
      "`->` extracts JSONB field as JSONB; `->>` extracts field as TEXT",
      "`#>> '{a,b}'` extracts deeply nested path as TEXT",
      "`@>` checks JSONB containment (uses GIN index!)",
      "`jsonb_set(doc, '{path}', '\"val\"')` updates nested keys cleanly",
    ],
    code: `CREATE TABLE user_events (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  payload JSONB NOT NULL
);

CREATE INDEX idx_events_payload ON user_events USING GIN (payload);

INSERT INTO user_events (payload) VALUES
  ('{"event": "signup", "plan": "pro", "meta": {"country": "IN"}}');

-- Containment (@>) uses the GIN index!
SELECT
  payload->>'event' AS event_name,
  payload#>>'{meta,country}' AS country
FROM user_events
WHERE payload @> '{"plan": "pro"}';`,
    expectedOutput: `CREATE TABLE
CREATE INDEX
INSERT 0 1
 event_name | country
------------+---------
 signup     | IN`,
    codeWalkthrough: [
      "Remember: `->` returns `JSONB` (e.g. `\"signup\"` with quotes), whereas `->>` returns `TEXT` (`signup` without quotes).",
      "`WHERE payload @> '{\"plan\": \"pro\"}'` uses a `GIN` index cleanly; `WHERE payload->>'plan' = 'pro'` does NOT use a generic `GIN(payload)` index (needs an expression B-tree index on `(payload->>'plan')`!).",
    ],
    practicalUseCases: [
      "Storing dynamic user preferences, third-party webhook payloads, or e-commerce product specs (`RAM`, `color`, `screen_size`).",
      "Querying nested JSON arrays via `jsonb_array_elements` or SQL/JSON `JSON_TABLE` (PG 17+).",
    ],
    commonMistakes: [
      "Choosing `JSON` instead of `JSONB` (re-parses text on every query and cannot use GIN indexes!).",
      "Using `JSONB` for every column instead of proper relational tables (loses Foreign Keys, compact column storage, and planner column statistics).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Extract `theme` as `TEXT` and `notifications.email` as `BOOLEAN` from `settings(prefs JSONB)`.",
        solution: `SELECT prefs->>'theme' AS theme,\n       (prefs#>>'{notifications,email}')::BOOLEAN AS email_notif\nFROM settings;`,
      },
      {
        difficulty: "Intermediate",
        question: "Find all `user_events` whose `payload` contains `{\"meta\": {\"country\": \"IN\"}}` using `@>`.",
        solution: `SELECT id, payload FROM user_events WHERE payload @> '{"meta": {"country": "IN"}}';`,
      },
      {
        difficulty: "Advanced",
        question: "Update `user_events.payload` for `id = 1` to set `plan` to `'enterprise'` using `jsonb_set`.",
        solution: `UPDATE user_events\nSET payload = jsonb_set(payload, '{plan}', '"enterprise"')\nWHERE id = 1\nRETURNING payload;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `JSON` and `JSONB` in PostgreSQL?",
        answer:
          "`JSON` stores an exact text copy (re-parsed on every read, preserves whitespace/key order/duplicates, no GIN indexing). `JSONB` stores decomposed binary JSON (faster reads, deduplicates keys, supports `GIN` indexing—almost always preferred).",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `->` and `->>` in PostgreSQL JSONB queries?",
        answer: "`->` returns a `JSONB` value (still JSON-typed), whereas `->>` extracts the value as plain `TEXT`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "You created `CREATE INDEX idx ON events USING GIN (payload);`, yet `WHERE payload->>'type' = 'click'` still runs a Sequential Scan. Why?",
        answer:
          "A GIN index on `payload` accelerates `@>`, `?`, `?|`, and `?&` operators—not `->>` equality! Either rewrite the query as `WHERE payload @> '{\"type\": \"click\"}'` or create a B-tree expression index on `(payload->>'type')`.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query expanding a JSONB array column `tags` (`'[\"sql\", \"pg\"]'`) into rows using `jsonb_array_elements_text`.",
        answer: "SELECT id, jsonb_array_elements_text(payload->'tags') AS tag FROM user_events;",
      },
    ],
  }),

  makeSqlTopic({
    num: 115,
    slug: "array-operations",
    module: MOD,
    title: "Array Operations",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["arrays", "unnest", "gin", "postgresql"],
    simpleAnalogy:
      "PostgreSQL lets a single column hold a typed list like `ARRAY['react', 'sql']`—and gives you superpowers like `ANY(...)` to check membership, `@>` to check containment, and `UNNEST()` to explode an array back into regular table rows!",
    interviewPitch:
      "Every built-in type in PostgreSQL has a corresponding array type (`TEXT[]`, `INT[]`). Arrays support `ANY` (`'sql' = ANY(tags)`), containment/overlap (`@>`, `&&`) accelerated by `GIN` indexes, `ARRAY_AGG()` to collapse rows into an array, and `UNNEST()` to expand an array back into rows. Note: PostgreSQL array indexing is **1-based**!",
    definition:
      "PostgreSQL Array types store ordered, variable-length collections of homogeneous elements inside a single column, complete with aggregation, unnesting, and GIN index operators.",
    whyItMatters:
      "Great for tags, feature flags, and passing dynamic parameter lists (`WHERE id = ANY($1::int[])`) cleanly from backend APIs.",
    flowSteps: [
      "Declare column: `tags TEXT[]`",
      "Search elements: `'sql' = ANY(tags)` or `tags @> ARRAY['sql']` (GIN-indexable!)",
      "Check overlap: `tags && ARRAY['sql', 'node']`",
      "Convert rows ↔ array via `ARRAY_AGG()` and `UNNEST()`",
    ],
    code: `-- Querying, aggregating, and unnesting PostgreSQL arrays
SELECT
  ARRAY['postgresql', 'sql', 'react'] AS skills,
  'sql' = ANY(ARRAY['postgresql', 'sql']) AS has_sql,
  ARRAY[1, 2, 3] @> ARRAY[2, 3] AS contains_both,
  ARRAY[1, 2] && ARRAY[2, 9] AS has_overlap;

-- Explode an array into rows with UNNEST()
SELECT UNNEST(ARRAY['A', 'B', 'C']) AS item;`,
    expectedOutput: `       skills        | has_sql | contains_both | has_overlap
---------------------+---------+---------------+-------------
 {postgresql,sql,react} | t    | t             | t

 item
------
 A
 B
 C`,
    codeWalkthrough: [
      "Array elements in PostgreSQL are **1-indexed** (`arr[1]` is the first item, NOT `arr[0]`!).",
      "`tags @> ARRAY['sql']` and `tags && ARRAY['sql', 'react']` both use `CREATE INDEX ... USING GIN (tags)`!",
      "If you need Foreign Key integrity on elements (e.g., referencing `tags(id)`), use a normalized junction table instead of an array.",
    ],
    practicalUseCases: [
      "Tag filtering (`WHERE tags && ARRAY['backend', 'postgres']`).",
      "Bulk API lookups (`WHERE user_id = ANY($1::bigint[])`) & bulk inserts via `UNNEST($1::text[], $2::int[])`.",
    ],
    commonMistakes: [
      "Accessing `arr[0]` expecting the first element (returns `NULL` in PostgreSQL because arrays start at index `1`!).",
      "Writing `'sql' = ANY(tags)` when you have a `GIN` index—use `tags @> ARRAY['sql']` so PostgreSQL actually uses the GIN index!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Find all `articles` whose `tags TEXT[]` column contains BOTH `'sql'` and `'postgres'` using `@>`.",
        solution: `SELECT id, title, tags FROM articles WHERE tags @> ARRAY['sql', 'postgres'];`,
      },
      {
        difficulty: "Intermediate",
        question: "Aggregate all employee `full_name`s per `department` into a sorted `TEXT[]` array using `ARRAY_AGG`.",
        solution: `SELECT department, ARRAY_AGG(full_name ORDER BY full_name) AS team_members\nFROM employees\nGROUP BY department;`,
      },
      {
        difficulty: "Advanced",
        question: "Bulk-insert 3 users `(name, age)` from parallel arrays in ONE `SELECT` using PostgreSQL's multi-argument `UNNEST`.",
        solution: `INSERT INTO users (full_name, age)\nSELECT * FROM UNNEST(ARRAY['Aarav', 'Priya', 'Rohan'], ARRAY[28, 26, 24])\nRETURNING *;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Are PostgreSQL arrays 0-based or 1-based?",
        answer: "1-based by default (`arr[1]` is the first element).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare `'sql' = ANY(tags)` vs. `tags @> ARRAY['sql']` with respect to GIN indexes.",
        answer:
          "They return the same boolean result for non-NULL values, but `tags @> ARRAY['sql']` can utilize a `GIN` index on `tags`, whereas `= ANY(tags)` cannot use a GIN index!",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "When should you NOT store IDs in a PostgreSQL `INT[]` column and use a junction table instead?",
        answer:
          "Whenever you need Foreign Key constraints (`ON DELETE CASCADE`, referential integrity), per-relationship metadata, or frequent reverse joins—PostgreSQL arrays cannot enforce Foreign Keys on elements.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query finding every tag and how many articles use it from `articles(id, tags TEXT[])` using `UNNEST`.",
        answer: "SELECT tag, COUNT(*) AS usage_count FROM articles, UNNEST(tags) AS tag GROUP BY tag ORDER BY usage_count DESC;",
      },
    ],
  }),

  makeSqlTopic({
    num: 116,
    slug: "full-text-search",
    module: MOD,
    title: "Full-Text Search",
    difficulty: "Advanced",
    readTime: "6 min",
    tags: ["full-text-search", "tsvector", "tsquery", "gin"],
    simpleAnalogy:
      "`LIKE '%running%'` checks characters blindly and misses `'runs'` or `'ran'`. Full-Text Search breaks text into root dictionary stems (`'run'`), skips stop-words (`'the'`, `'is'`), ranks matches by relevance, and searches millions of documents in milliseconds via a GIN index!",
    interviewPitch:
      "PostgreSQL includes built-in Full-Text Search using two types: `tsvector` (a sorted list of normalized lexemes/stems with positions) and `tsquery` (a search query with `&`, `|`, `!`). Paired with a stored generated `tsvector` column + `GIN` index and `websearch_to_tsquery` + `ts_rank`, Postgres handles fast, stemmed, ranked search natively without needing Elasticsearch for small-to-medium apps!",
    definition:
      "PostgreSQL Full-Text Search tokenizes, stems, and indexes natural-language documents as `tsvector` values matched against `tsquery` predicates using `@@`.",
    whyItMatters:
      "Replaces slow `ILIKE '%word%'` scans with linguistic stemming, boolean operators, relevance ranking, and snippet highlighting (`ts_headline`) natively inside Postgres.",
    flowSteps: [
      "Create stored `tsvector` column: `GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || body)) STORED`",
      "Create GIN index on that `tsvector` column",
      "Parse user input safely via `websearch_to_tsquery('english', $1)`",
      "Match with `@@` and sort by `ts_rank(...) DESC`",
    ],
    code: `CREATE TABLE docs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  search_vec TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(body, '')), 'B')
  ) STORED
);

CREATE INDEX idx_docs_search_gin ON docs USING GIN (search_vec);

-- Google-style user search ("postgres indexing" or -mysql)
SELECT id, title, ts_rank(search_vec, q) AS rank
FROM docs, websearch_to_tsquery('english', 'postgres indexes') AS q
WHERE search_vec @@ q
ORDER BY rank DESC;`,
    expectedOutput: `CREATE TABLE
CREATE INDEX
CREATE INDEX
 id |       title        |   rank
----+--------------------+----------
  1 | PostgreSQL Indexes | 0.607927`,
    codeWalkthrough: [
      "`websearch_to_tsquery` (PG 11+) safely parses raw Google-like user input (`\"exact phrase\" OR word -excluded`) without ever throwing syntax errors!",
      "`setweight(..., 'A')` boosts matches in `title` higher than matches in `body` when computing `ts_rank`.",
      "Precomputing `search_vec` via a `GENERATED ALWAYS ... STORED` column avoids recomputing `to_tsvector` and keeps the GIN index effortlessly synchronized!",
    ],
    practicalUseCases: [
      "Blog, documentation, or knowledge-base search (like DevPrep Hub itself!).",
      "Product catalog search combining keyword relevance with relational filters (`WHERE price < 500 AND search_vec @@ q`).",
    ],
    commonMistakes: [
      "Passing raw user input to `to_tsquery(...)` instead of `websearch_to_tsquery` or `plainto_tsquery` (raw spaces throw syntax errors!).",
      "Mismatching languages: indexing with `to_tsvector('english', ...)` while querying with `to_tsquery('simple', ...)` (fails to match stemmed words!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Test in a `SELECT` how `to_tsvector('english', 'The cats are running quickly')` stems words and drops stop-words.",
        solution: `SELECT to_tsvector('english', 'The cats are running quickly');\n-- Returns: 'cat':2 'quick':5 'run':4`,
      },
      {
        difficulty: "Intermediate",
        question: "Write a search query on `docs(search_vec)` matching `'window functions'` using `websearch_to_tsquery` and highlighting matched snippets with `ts_headline`.",
        solution: `SELECT id, title,\n       ts_headline('english', body, q) AS snippet\nFROM docs, websearch_to_tsquery('english', 'window functions') AS q\nWHERE search_vec @@ q;`,
      },
      {
        difficulty: "Advanced",
        question: "Write DDL adding a weighted `search_vec TSVECTOR GENERATED ALWAYS AS ... STORED` column + GIN index to an existing `articles(title, content)` table.",
        solution: `ALTER TABLE articles\nADD COLUMN search_vec TSVECTOR GENERATED ALWAYS AS (\n  setweight(to_tsvector('english', COALESCE(title, '')), 'A') ||\n  setweight(to_tsvector('english', COALESCE(content, '')), 'B')\n) STORED;\nCREATE INDEX CONCURRENTLY idx_articles_fts ON articles USING GIN (search_vec);`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What are `tsvector` and `tsquery` in PostgreSQL?",
        answer:
          "`tsvector` represents a normalized document as a sorted list of stemmed lexemes and positions. `tsquery` represents a search expression (supporting AND `&`, OR `|`, NOT `!`), matched against `tsvector` using `@@`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare `to_tsquery`, `plainto_tsquery`, and `websearch_to_tsquery`.",
        answer:
          "`to_tsquery` expects strict boolean syntax (`'cat & dog'`) and errors on raw user text. `plainto_tsquery` ANDs all plain words safely. `websearch_to_tsquery` supports intuitive Google-style syntax (`\"phrase\"`, `OR`, `-exclude`) safely on untrusted input.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why might you use PostgreSQL Full-Text Search instead of spinning up Elasticsearch?",
        answer:
          "Zero sync lag (transactional consistency with relational filters), zero extra infrastructure to operate, and sub-10ms GIN index performance for hundreds of thousands to millions of documents.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a query ranking `articles` matching `'react hooks'` using `ts_rank`.",
        answer:
          "SELECT title, ts_rank(search_vec, q) AS score FROM articles, websearch_to_tsquery('english', 'react hooks') q WHERE search_vec @@ q ORDER BY score DESC;",
      },
    ],
  }),

  makeSqlTopic({
    num: 117,
    slug: "postgresql-extensions",
    module: MOD,
    title: "PostgreSQL Extensions",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["extensions", "pg-stat-statements", "pg-trgm", "pgvector"],
    simpleAnalogy:
      "PostgreSQL Extensions are official plug-and-play superchargers: install `pg_trgm` for fuzzy typo search, `pg_stat_statements` for slow-query X-ray vision, `PostGIS` for GPS maps, or `pgvector` for AI embeddings!",
    interviewPitch:
      "PostgreSQL's extensible architecture lets you load compiled modules into your database with `CREATE EXTENSION IF NOT EXISTS ext_name`. Must-know production extensions include `pg_stat_statements` (query profiling), `pg_trgm` (fuzzy `ILIKE '%...%'` + similarity), `citext` (case-insensitive text), `PostGIS` (geospatial), and `pgvector` (AI vector similarity).",
    definition:
      "PostgreSQL Extensions are installable packages (`CREATE EXTENSION`) that add new data types, index methods, functions, and monitoring views directly into the database engine.",
    whyItMatters:
      "Turns PostgreSQL into a Swiss-Army data platform (observability, geospatial, fuzzy search, AI vector search) without adding separate databases.",
    flowSteps: [
      "Check available extensions in `pg_available_extensions`",
      "Enable inside DB: `CREATE EXTENSION IF NOT EXISTS pg_trgm;`",
      "Use extension operators/types (e.g. `similarity()`, `<->`, `ST_Distance`)",
      "Note: Some extensions (like `pg_stat_statements`) also require `shared_preload_libraries` in `postgresql.conf`",
    ],
    code: `-- Inspect installed extensions
SELECT extname, extversion FROM pg_extension;

-- Enable trigram fuzzy search & speed up ILIKE '%term%'
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_emp_name_trgm ON employees USING GIN (full_name gin_trgm_ops);

-- Typo-tolerant similarity match!
SELECT full_name, similarity(full_name, 'Arav Mhta') AS sim
FROM employees
WHERE full_name % 'Arav Mhta';`,
    expectedOutput: `CREATE EXTENSION
CREATE INDEX
  full_name  |   sim
-------------+----------
 Aarav Mehta | 0.533333`,
    codeWalkthrough: [
      "`pg_trgm` splits strings into 3-character trigrams, accelerating BOTH `ILIKE '%sub%'` AND fuzzy typo matching (`%` operator / `similarity()`).",
      "`pg_stat_statements` tracks `calls`, `total_exec_time`, and `shared_blks_read` for every normalized SQL query—essential for performance tuning!",
    ],
    practicalUseCases: [
      "Observability: finding top slow queries with `pg_stat_statements`.",
      "AI/RAG search: storing OpenAI/Gemini embeddings in `VECTOR(1536)` with `pgvector` HNSW indexes.",
      "Location apps ('find restaurants within 5 km') with `PostGIS`.",
    ],
    commonMistakes: [
      "Installing extensions into `public` when your schema setup isolates extensions in a dedicated `extensions` schema.",
      "Forgetting that `pg_stat_statements` needs `shared_preload_libraries = 'pg_stat_statements'` + server restart before `CREATE EXTENSION` collects stats.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Query `pg_extension` to list all currently installed extensions and their versions.",
        solution: `SELECT extname, extversion FROM pg_extension ORDER BY extname;`,
      },
      {
        difficulty: "Intermediate",
        question: "Enable `pg_trgm` and create a GIN trigram index on `products(name)` to accelerate `WHERE name ILIKE '%lap%'`.",
        solution: `CREATE EXTENSION IF NOT EXISTS pg_trgm;\nCREATE INDEX CONCURRENTLY idx_products_name_trgm ON products USING GIN (name gin_trgm_ops);`,
      },
      {
        difficulty: "Advanced",
        question: "Query `pg_stat_statements` to find the top 5 queries consuming the most cumulative execution time.",
        solution: `SELECT calls, ROUND(total_exec_time::NUMERIC, 2) AS total_ms,\n       ROUND(mean_exec_time::NUMERIC, 2) AS avg_ms,\n       LEFT(query, 80) AS query_preview\nFROM pg_stat_statements\nORDER BY total_exec_time DESC\nLIMIT 5;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Name four popular PostgreSQL extensions and what each adds.",
        answer:
          "1) `pg_stat_statements`: query execution statistics. 2) `pg_trgm`: trigram fuzzy search & fast `%abc%` `ILIKE`. 3) `PostGIS`: geospatial GIS queries. 4) `pgvector`: high-dimensional AI vector similarity search.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How do you identify which exact SQL queries are causing 80% of CPU load on a live PostgreSQL server?",
        answer:
          "Enable `pg_stat_statements` and sort by `total_exec_time DESC` (or `mean_exec_time DESC`) to pinpoint both high-frequency slow queries and heavy I/O queries.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare `pg_trgm` vs. PostgreSQL Full-Text Search (`tsvector`).",
        answer:
          "`tsvector` does dictionary word stemming (`running` → `run`) and relevance ranking for natural-language sentences. `pg_trgm` breaks strings into 3-character chunks, ideal for partial substrings (`ILIKE '%mac%'`), product SKUs, and fuzzy typo tolerance.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write the command to list all extensions available for installation on the current PostgreSQL server.",
        answer: "SELECT name, default_version, comment FROM pg_available_extensions ORDER BY name;",
      },
    ],
  }),
];
