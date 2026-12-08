import { makeSqlTopic } from "./helper.js";

const MOD = "9. Transactions";

export const sqlModule09Transactions = [
  makeSqlTopic({
    num: 98,
    slug: "transactions",
    module: MOD,
    title: "Transactions",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["transactions", "atomicity", "autocommit"],
    simpleAnalogy:
      "A Transaction is an 'all-or-nothing' money transfer envelope: either BOTH the $100 debit from Alice AND the $100 credit to Bob happen together, or NEITHER happens!",
    interviewPitch:
      "A Transaction is a single logical unit of work wrapping one or more SQL statements so they execute atomically—either all changes persist (`COMMIT`) or none do (`ROLLBACK`). By default, standalone statements in PostgreSQL run in implicit single-statement autocommit transactions unless wrapped in `BEGIN ... COMMIT`.",
    definition:
      "A Database Transaction is an atomic, isolated, consistent, and durable sequence of one or more SQL operations treated as a single indivisible unit.",
    whyItMatters:
      "Prevents partial-failure corruption (deducting money without crediting the recipient, or creating an order without its order items).",
    flowSteps: [
      "Start explicit block with `BEGIN;`",
      "Execute multiple DML/DDL statements safely",
      "If any error occurs, transaction enters aborted state until `ROLLBACK;`",
      "Finish with `COMMIT;` to make all changes visible and durable",
    ],
    code: `BEGIN;
  UPDATE bank_accounts SET balance = balance - 500 WHERE id = 1;
  UPDATE bank_accounts SET balance = balance + 500 WHERE id = 2;
  INSERT INTO transfer_logs (from_id, to_id, amount) VALUES (1, 2, 500);
COMMIT;`,
    expectedOutput: `BEGIN
UPDATE 1
UPDATE 1
INSERT 0 1
COMMIT`,
    codeWalkthrough: [
      "Other users NEVER see the intermediate state where Account 1 lost 500 before Account 2 received 500.",
      "In PostgreSQL, if any statement inside a transaction throws an error, you CANNOT ignore it and continue—you must `ROLLBACK;` (or roll back to a `SAVEPOINT`).",
    ],
    practicalUseCases: [
      "Bank transfers, e-commerce checkout (decrement stock + create order + record payment).",
      "Multi-step database migrations in PostgreSQL (including DDL!).",
    ],
    commonMistakes: [
      "Leaving an interactive transaction idle-in-transaction (`BEGIN;` without `COMMIT;` or `ROLLBACK;`), which blocks `VACUUM` from reclaiming dead tuples across the entire database!",
      "Making external HTTP calls (like Stripe API) *inside* an open DB transaction, holding database locks and connections for seconds!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Wrap two `UPDATE` statements transferring `200` from account `1` to account `2` inside an atomic transaction.",
        solution: `BEGIN;\nUPDATE bank_accounts SET balance = balance - 200 WHERE id = 1;\nUPDATE bank_accounts SET balance = balance + 200 WHERE id = 2;\nCOMMIT;`,
      },
      {
        difficulty: "Intermediate",
        question: "Demonstrate an aborted transaction in PostgreSQL where an error requires `ROLLBACK` before running further commands.",
        solution: `BEGIN;\nINSERT INTO bank_accounts (id, balance) VALUES (99, 100);\nSELECT 1 / 0; -- error aborts transaction!\nROLLBACK;`,
      },
      {
        difficulty: "Advanced",
        question: "Explain why keeping an `idle in transaction` session open for 30 minutes harms PostgreSQL health.",
        solution: `-- Long open transactions pin the XID horizon (xmin), preventing VACUUM from cleaning dead tuples created anywhere in the cluster and holding row/table locks!`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What happens if you run a standalone `UPDATE` without typing `BEGIN;` first in PostgreSQL?",
        answer: "PostgreSQL runs it in autocommit mode—implicitly wrapping that single statement in its own `BEGIN ... COMMIT`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why should you NEVER call slow external HTTP APIs (payment gateway, email service) while holding an open PostgreSQL transaction?",
        answer:
          "External network calls can take seconds or time out, holding DB connections, row locks, and MVCC snapshots open—causing lock contention, connection-pool exhaustion, and table bloat.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "In PostgreSQL vs. MySQL, what happens if statement #2 inside a transaction fails with a division-by-zero error?",
        answer:
          "In PostgreSQL, the whole transaction enters an aborted state (`current transaction is aborted, commands ignored until end of transaction block`) until `ROLLBACK` or `ROLLBACK TO SAVEPOINT`. MySQL only rolls back the failing statement unless your app explicitly rolls back.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a transaction inserting a new `order` and its `order_items` atomically.",
        answer:
          "BEGIN; INSERT INTO orders (order_id, customer_id, total) VALUES (10, 1, 50); INSERT INTO order_items (order_id, product_id, qty) VALUES (10, 3, 2); COMMIT;",
      },
    ],
  }),

  makeSqlTopic({
    num: 99,
    slug: "begin",
    module: MOD,
    title: "BEGIN",
    difficulty: "Beginner",
    readTime: "3 min",
    tags: ["tcl", "begin", "start-transaction"],
    simpleAnalogy:
      "`BEGIN;` opens a safety sandbox—changes you make inside it stay invisible to everyone else until you explicitly seal them with `COMMIT;`.",
    interviewPitch:
      "`BEGIN` (or ANSI-standard `START TRANSACTION`) initiates an explicit transaction block in PostgreSQL, disabling per-statement autocommit until `COMMIT` or `ROLLBACK`. It can optionally set the transaction's isolation level (`ISOLATION LEVEL SERIALIZABLE`) and access mode (`READ ONLY`) up front.",
    definition:
      "`BEGIN` (or `BEGIN TRANSACTION` / `START TRANSACTION`) is a TCL command that starts an explicit multi-statement transaction block.",
    whyItMatters:
      "Lets you group multiple operations atomically and test manual production fixes safely before committing.",
    flowSteps: [
      "Issue `BEGIN;` (or `BEGIN ISOLATION LEVEL REPEATABLE READ;`)",
      "PostgreSQL assigns a virtual XID (and real XID on first write)",
      "All subsequent statements share that transaction boundary",
      "Terminate with COMMIT or ROLLBACK",
    ],
    code: `-- Standard BEGIN
BEGIN;
  DELETE FROM employees WHERE emp_id = 3;
ROLLBACK;

-- BEGIN with explicit Isolation Level and Read-Only safety
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
  SELECT COUNT(*) FROM orders;
  SELECT SUM(total) FROM orders;
COMMIT;`,
    expectedOutput: `BEGIN
DELETE 1
ROLLBACK
BEGIN
 count
-------
     3
 sum
------
 ...
COMMIT`,
    codeWalkthrough: [
      "PostgreSQL only allocates a real write Transaction ID (`XID`) when the transaction actually modifies data—read-only `BEGIN ... COMMIT` blocks are super cheap!",
      "In `READ ONLY` transactions, any `INSERT`/`UPDATE`/`DELETE` is immediately rejected—great for reporting queries.",
    ],
    practicalUseCases: [
      "Safe manual production fixes (`BEGIN; UPDATE ...; -- verify! COMMIT;`).",
      "Consistent multi-query reports using `BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;`.",
    ],
    commonMistakes: [
      "Running `BEGIN;` inside a `PL/pgSQL` `DO $$ BEGIN ... END $$;` block confusing SQL `BEGIN` (transaction) with PL/pgSQL `BEGIN` (code block)!",
      "Forgetting to end a `BEGIN` block before closing a script or leaving a terminal open.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Start a transaction, update `employees` setting `salary = 100000` for `emp_id = 1`, verify it, and roll it back.",
        solution: `BEGIN;\nUPDATE employees SET salary = 100000 WHERE emp_id = 1;\nSELECT salary FROM employees WHERE emp_id = 1;\nROLLBACK;`,
      },
      {
        difficulty: "Intermediate",
        question: "Start a `READ ONLY` transaction at `REPEATABLE READ` isolation level to run two consistent summary queries.",
        solution: `BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;\nSELECT COUNT(*) FROM orders;\nSELECT SUM(total) FROM orders;\nCOMMIT;`,
      },
      {
        difficulty: "Advanced",
        question: "Set `idle_in_transaction_session_timeout = '10s'` inside a session to automatically kill forgotten `BEGIN;` blocks.",
        solution: `SET idle_in_transaction_session_timeout = '10s';`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What is the ANSI SQL equivalent of PostgreSQL's `BEGIN`?",
        answer: "`START TRANSACTION` (PostgreSQL supports both `BEGIN` and `START TRANSACTION`).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between `BEGIN;` in SQL vs. `BEGIN ... END;` inside a PL/pgSQL function?",
        answer:
          "Top-level SQL `BEGIN;` starts a database transaction. Inside PL/pgSQL functions/triggers, `BEGIN ... END` groups procedural statements (and functions cannot run `COMMIT`/`ROLLBACK` directly; only `PROCEDURE`s can).",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Why might you run two `SELECT` queries inside `BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;` for a PDF report?",
        answer:
          "In `READ COMMITTED` (default), concurrent writes between Query 1 and Query 2 could make totals inconsistent. `REPEATABLE READ` guarantees both queries see the exact same frozen snapshot!",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write the command to start a `SERIALIZABLE` transaction in PostgreSQL.",
        answer: "BEGIN ISOLATION LEVEL SERIALIZABLE;",
      },
    ],
  }),

  makeSqlTopic({
    num: 100,
    slug: "commit",
    module: MOD,
    title: "COMMIT",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["tcl", "commit", "wal", "durability"],
    simpleAnalogy:
      "`COMMIT;` is clicking 'Confirm & Pay': PostgreSQL writes the changes permanently into its Write-Ahead Log (WAL) on disk, drops your locks, and reveals the new data to everyone else.",
    interviewPitch:
      "`COMMIT` permanently finalizes all changes made during the current transaction. To guarantee **Durability (D in ACID)** without rewriting random data pages immediately, PostgreSQL flushes the transaction's WAL records to disk (`fsync`) before returning `COMMIT` success, then releases all transaction locks.",
    definition:
      "`COMMIT` is a TCL command that marks a transaction as successfully completed, persists its changes durably via WAL, and releases all locks.",
    whyItMatters:
      "Guarantees committed data survives power outages or crashes immediately upon receiving `COMMIT` confirmation.",
    flowSteps: [
      "Validate any `DEFERRABLE` constraints at commit time",
      "Write commit record to Write-Ahead Log (WAL) and flush to disk (`fsync`)",
      "Mark transaction XID committed in CLOG (`pg_xact`)",
      "Release row and table locks; make rows visible to concurrent snapshots",
    ],
    code: `BEGIN;
  INSERT INTO orders (customer_id, total) VALUES (1, 199.99);
  UPDATE customers SET total_orders = total_orders + 1 WHERE customer_id = 1;
COMMIT;`,
    expectedOutput: `BEGIN
INSERT 0 1
UPDATE 1
COMMIT`,
    codeWalkthrough: [
      "Only once `COMMIT` succeeds are your changes visible to other sessions.",
      "`COMMIT AND CHAIN` (PG 12+) commits and immediately opens a new transaction with the same isolation properties.",
    ],
    practicalUseCases: [
      "Finalizing multi-table mutations cleanly.",
      "Batching 1,000 `INSERT`s inside a single `BEGIN ... COMMIT` so PostgreSQL only `fsync`s WAL once instead of 1,000 times (10×+ faster!).",
    ],
    commonMistakes: [
      "Running 10,000 separate `INSERT`s in autocommit mode (forcing 10,000 individual WAL disk flushes) instead of batching inside `BEGIN ... COMMIT`.",
      "Assuming `COMMIT` succeeded after an earlier error inside the block—in PostgreSQL, calling `COMMIT` on an aborted transaction actually executes a `ROLLBACK`!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Commit a transaction that inserts a new department `'AI Research'` into `departments`.",
        solution: `BEGIN;\nINSERT INTO departments (dept_name) VALUES ('AI Research');\nCOMMIT;`,
      },
      {
        difficulty: "Intermediate",
        question: "Demonstrate `COMMIT AND CHAIN` in PostgreSQL to commit one insert and immediately begin the next transaction.",
        solution: `BEGIN;\nINSERT INTO departments (dept_name) VALUES ('Security');\nCOMMIT AND CHAIN;\nINSERT INTO departments (dept_name) VALUES ('Data');\nCOMMIT;`,
      },
      {
        difficulty: "Advanced",
        question: "Explain why wrapping 5,000 single-row `INSERT`s in a single `BEGIN ... COMMIT` makes loading drastically faster.",
        solution: `-- Autocommit performs 5,000 separate WAL fsync disk flushes; wrapping in BEGIN...COMMIT batches into 1 commit fsync!`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "How does PostgreSQL make `COMMIT` both fast and crash-safe (Durable)?",
        answer:
          "Using Write-Ahead Logging (WAL): instead of randomly flushing dirty heap/index pages across disk, PostgreSQL appends sequential log records to WAL and `fsync`s only the WAL before acknowledging `COMMIT`.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "In PostgreSQL, statement #2 in a transaction fails with a unique constraint error, and the client ignores it and sends `COMMIT;`. Does statement #1 commit?",
        answer:
          "No! PostgreSQL treats `COMMIT` on an aborted transaction block as `ROLLBACK` (returning `ROLLBACK` as the command tag), keeping statement #1 rolled back.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What does `synchronous_commit = off` trade off in PostgreSQL?",
        answer:
          "It lets `COMMIT` return immediately before WAL is flushed to disk (higher write throughput, zero corruption risk, but up to a few hundred milliseconds of recently committed transactions could be lost on an OS crash).",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a complete transaction transferring `50` points from `user 1` to `user 2` and committing it.",
        answer: "BEGIN; UPDATE users SET points = points - 50 WHERE id = 1; UPDATE users SET points = points + 50 WHERE id = 2; COMMIT;",
      },
    ],
  }),

  makeSqlTopic({
    num: 101,
    slug: "rollback",
    module: MOD,
    title: "ROLLBACK",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["tcl", "rollback", "atomicity"],
    simpleAnalogy:
      "`ROLLBACK;` is Ctrl+Z for an open database transaction—undoing every `INSERT`, `UPDATE`, `DELETE`, and even `DROP` inside that `BEGIN` block as if it never happened.",
    interviewPitch:
      "`ROLLBACK` aborts the current transaction, discarding all uncommitted changes and releasing all held locks. Under PostgreSQL's MVCC architecture, rollbacks are nearly **instant** regardless of how many million rows were modified—because old tuple versions never left the disk and the XID is simply marked aborted in `pg_xact`!",
    definition:
      "`ROLLBACK` is a TCL command that undoes all changes made since the start of the active transaction (or since a named `SAVEPOINT`).",
    whyItMatters:
      "Guarantees Atomicity on errors or exceptions and gives developers a safe undo mechanism for manual SQL testing.",
    flowSteps: [
      "Transaction encounters an error or app calls `ROLLBACK;`",
      "PostgreSQL marks transaction XID aborted in `pg_xact` (instant!)",
      "Modified/inserted tuples remain invisible to all sessions (cleaned later by VACUUM)",
      "All acquired locks are released immediately",
    ],
    code: `BEGIN;
  UPDATE employees SET salary = 0; -- Oops! Forgot WHERE!
  SELECT COUNT(*), MIN(salary) FROM employees;
ROLLBACK; -- Instant undo, including even DDL!

-- Verify original salaries are untouched
SELECT emp_id, salary FROM employees;`,
    expectedOutput: `BEGIN
UPDATE 3
 count | min
-------+-----
     3 |   0
ROLLBACK
 emp_id |  salary
--------+----------
      1 | 95000.00`,
    codeWalkthrough: [
      "Because PostgreSQL never overwrites existing tuples in-place (MVCC), rolling back an `UPDATE` of 10 million rows takes microseconds—unlike undo-log engines that have to copy 10M rows backward!",
      "Remember: sequences (`nextval` / `IDENTITY`) are **not** rolled back by `ROLLBACK;`.",
    ],
    practicalUseCases: [
      "Catching application exceptions in `try { ... } catch { await db.query('ROLLBACK'); }`.",
      "Dry-running schema migrations or data fixes in `psql` (`BEGIN; ... ROLLBACK;`).",
    ],
    commonMistakes: [
      "Thinking `ROLLBACK` resets auto-increment `IDENTITY` / `SERIAL` IDs back down (it doesn't).",
      "Forgetting to execute `ROLLBACK` in a `catch` block before returning a pooled DB connection back to the pool!",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Start a transaction, delete all rows from `employees`, check `COUNT(*)`, and `ROLLBACK` so nothing is lost.",
        solution: `BEGIN;\nDELETE FROM employees;\nSELECT COUNT(*) FROM employees;\nROLLBACK;`,
      },
      {
        difficulty: "Intermediate",
        question: "Test dropping a column inside a transaction and rolling it back safely in PostgreSQL.",
        solution: `BEGIN;\nALTER TABLE employees DROP COLUMN department;\nROLLBACK;\nSELECT department FROM employees LIMIT 1;`,
      },
      {
        difficulty: "Advanced",
        question: "Explain what happens to `nextval('invoice_seq')` if an `INSERT` runs inside `BEGIN ... ROLLBACK`.",
        solution: `-- Sequence increments persist even after ROLLBACK! So the skipped invoice number will not be reused by subsequent inserts.`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why is `ROLLBACK` nearly instantaneous in PostgreSQL (even after updating millions of rows), compared to undo-log engines like MySQL InnoDB?",
        answer:
          "InnoDB modifies pages in-place and must replay undo logs backward on rollback. PostgreSQL keeps old row versions in the heap (MVCC) and only marks the transaction aborted in a 2-bit-per-XID commit log (`pg_xact`)—leaving cleanup for `VACUUM`.",
      },
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What happens to a database transaction if the client process crashes or disconnects abruptly before sending `COMMIT`?",
        answer: "PostgreSQL automatically executes an implicit `ROLLBACK` for that uncommitted transaction and releases all its locks.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "Can `ROLLBACK` undo `TRUNCATE TABLE` or `DROP TABLE` in PostgreSQL?",
        answer: "Yes! PostgreSQL supports transactional DDL, so both `TRUNCATE` and `DROP TABLE` inside `BEGIN ... ROLLBACK` are completely undone.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write a transaction that rolls back only a partial chunk of work back to checkpoint `sp1`.",
        answer: "ROLLBACK TO SAVEPOINT sp1;",
      },
    ],
  }),

  makeSqlTopic({
    num: 102,
    slug: "savepoint",
    module: MOD,
    title: "SAVEPOINT",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["tcl", "savepoint", "partial-rollback"],
    simpleAnalogy:
      "A `SAVEPOINT` is a video-game checkpoint inside a transaction: if you hit a trap in Room 3, you reload back to Checkpoint 2 without restarting the entire level from the beginning!",
    interviewPitch:
      "`SAVEPOINT name` creates a named sub-transaction rollback marker inside an active transaction. Using `ROLLBACK TO SAVEPOINT name` undoes only statements executed after that marker—crucial in PostgreSQL where any error normally aborts the entire transaction.",
    definition:
      "`SAVEPOINT` establishes a rollback checkpoint inside a transaction, allowing partial rollbacks (`ROLLBACK TO SAVEPOINT`) without aborting earlier committed-in-tx work.",
    whyItMatters:
      "In PostgreSQL, a single failed statement freezes the whole transaction unless protected by a `SAVEPOINT` (which is also how PL/pgSQL `EXCEPTION` blocks work under the hood!).",
    flowSteps: [
      "`BEGIN;` starts transaction",
      "`SAVEPOINT sp1;` sets checkpoint",
      "Run risky operation (e.g., insert that may fail)",
      "`ROLLBACK TO SAVEPOINT sp1;` undoes ONLY changes after sp1 (restores healthy tx!)",
      "`RELEASE SAVEPOINT sp1;` frees checkpoint when done",
    ],
    code: `BEGIN;
  INSERT INTO customers (customer_id, full_name) VALUES (10, 'Kiran');
  SAVEPOINT before_order;

  -- Suppose this fails or we change our mind:
  INSERT INTO orders (order_id, customer_id, total) VALUES (999, 10, -50);
  ROLLBACK TO SAVEPOINT before_order; -- Undoes order, keeps Kiran!

  INSERT INTO orders (order_id, customer_id, total) VALUES (1000, 10, 500);
COMMIT;`,
    expectedOutput: `BEGIN
INSERT 0 1
SAVEPOINT
ERROR / ROLLBACK
ROLLBACK
INSERT 0 1
COMMIT`,
    codeWalkthrough: [
      "`ROLLBACK TO SAVEPOINT sp1` keeps the savepoint itself active so you can roll back to it again—call `RELEASE SAVEPOINT sp1` when you no longer need it.",
      "Avoid creating thousands of savepoints inside tight loops (`subtransaction overflow` harms PostgreSQL multi-XID performance at scale!).",
    ],
    practicalUseCases: [
      "Retrying or skipping individual failing items during a batch import inside a single transaction.",
      "Allowing an optional side-effect (`SAVEPOINT -> try insert -> ROLLBACK TO SAVEPOINT on conflict`) without aborting the main transaction.",
    ],
    commonMistakes: [
      "Running `ROLLBACK;` instead of `ROLLBACK TO SAVEPOINT sp1;` (wipes the entire transaction!).",
      "Overusing subtransactions/savepoints inside loops (>64 active subtransactions per session degrades PostgreSQL `SubtransSLRU` performance).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Write a transaction inserting row A, creating `SAVEPOINT sp1`, inserting row B, rolling back to `sp1`, and committing so only row A persists.",
        solution: `BEGIN;\nINSERT INTO logs (msg) VALUES ('Step A');\nSAVEPOINT sp1;\nINSERT INTO logs (msg) VALUES ('Step B');\nROLLBACK TO SAVEPOINT sp1;\nCOMMIT;`,
      },
      {
        difficulty: "Intermediate",
        question: "Use `SAVEPOINT` inside a transaction to survive a failing `1 / 0` query and still commit an earlier `INSERT`.",
        solution: `BEGIN;\nINSERT INTO logs (msg) VALUES ('Saved safely');\nSAVEPOINT try_math;\nSELECT 1 / 0;\nROLLBACK TO SAVEPOINT try_math;\nCOMMIT;`,
      },
      {
        difficulty: "Advanced",
        question: "Release an active savepoint `sp1` and explain why creating 1,000 nested savepoints in one transaction hurts PostgreSQL throughput.",
        solution: `RELEASE SAVEPOINT sp1;\n-- Excess subtransactions (>64 per backend) overflow PostgreSQL's SubtransSLRU cache, causing heavy disk/lock contention on snapshots!`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What is the purpose of a `SAVEPOINT` inside a SQL transaction?",
        answer: "It lets you roll back only a portion of a transaction back to that named checkpoint instead of aborting the whole transaction.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "In PostgreSQL, if you put `BEGIN ... EXCEPTION WHEN unique_violation THEN ... END` inside a PL/pgSQL loop of 10,000 rows, why might database CPU spike?",
        answer:
          "Each `EXCEPTION` block implicitly creates a PostgreSQL subtransaction (`SAVEPOINT`). Having >64 active subtransactions in a transaction overflows the `SubtransSLRU` cache, causing severe contention—prefer `INSERT ... ON CONFLICT` instead!",
      },
      {
        difficulty: "Beginner",
        category: "Difference",
        question: "What is the difference between `ROLLBACK TO SAVEPOINT sp1` and `RELEASE SAVEPOINT sp1`?",
        answer:
          "`ROLLBACK TO SAVEPOINT sp1` undoes work back to `sp1` (and keeps `sp1` alive). `RELEASE SAVEPOINT sp1` destroys the checkpoint while keeping all the work done after it.",
      },
      {
        difficulty: "Beginner",
        category: "Query-Writing",
        question: "Write the commands to create checkpoint `chk1`, then roll back to it.",
        answer: "SAVEPOINT chk1; ROLLBACK TO SAVEPOINT chk1;",
      },
    ],
  }),

  makeSqlTopic({
    num: 103,
    slug: "acid-properties",
    module: MOD,
    title: "ACID Properties",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["acid", "atomicity", "consistency", "isolation", "durability"],
    simpleAnalogy:
      "**A**tomicity = all-or-nothing; **C**onsistency = rules never broken (`balance >= 0`); **I**solation = concurrent users don't step on each other's toes; **D**urability = once confirmed, survives a power outage!",
    interviewPitch:
      "ACID guarantees reliable transaction processing: **Atomicity** (via MVCC commit/abort flags), **Consistency** (via constraints, FKs, triggers, and app invariants), **Isolation** (via MVCC snapshots + row locks across isolation levels), and **Durability** (via Write-Ahead Logging `WAL` flushed with `fsync` on `COMMIT`).",
    definition:
      "ACID is the four-property guarantee (Atomicity, Consistency, Isolation, Durability) ensuring relational database transactions remain reliable despite concurrency and crashes.",
    whyItMatters:
      "The core reason systems choose PostgreSQL for financial ledgers, inventory, and critical business state.",
    flowSteps: [
      "Atomicity: All statements commit together or abort together (pg_xact)",
      "Consistency: Database transitions only from one valid state to another (PK/FK/CHECK)",
      "Isolation: Concurrent transactions don't corrupt each other (MVCC + Locks)",
      "Durability: Committed data survives crashes via WAL fsync",
    ],
    code: `-- ACID in action: Atomic transfer obeying CHECK (balance >= 0)
CREATE TABLE wallets (
  id INT PRIMARY KEY,
  balance NUMERIC(10, 2) NOT NULL CHECK (balance >= 0) -- Consistency!
);

BEGIN; -- Atomicity & Isolation boundary
  UPDATE wallets SET balance = balance - 100 WHERE id = 1;
  UPDATE wallets SET balance = balance + 100 WHERE id = 2;
COMMIT; -- Durability via WAL flush!`,
    expectedOutput: `CREATE TABLE
BEGIN
UPDATE 1
UPDATE 1
COMMIT`,
    codeWalkthrough: [
      "**A**tomicity: If `balance - 100` violates `CHECK (balance >= 0)` on Wallet 1, or power dies before `COMMIT`, Wallet 2 is never credited.",
      "**D**urability: Once `COMMIT` returns, PostgreSQL has already `fsync`ed the WAL to non-volatile disk.",
    ],
    practicalUseCases: [
      "Explaining PostgreSQL internals cleanly in system design and backend interviews.",
      "Designing double-entry ledgers and inventory reservation systems.",
    ],
    commonMistakes: [
      "Confusing Consistency in **ACID** (constraints/invariants hold before & after transaction) with Consistency in **CAP theorem** (linearizable read-after-write across distributed nodes).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "List what A, C, I, and D stand for and map each to how PostgreSQL implements it.",
        solution: `-- A: Atomicity (tx commits/aborts as 1 unit in pg_xact)\n-- C: Consistency (PK, FK, UNIQUE, CHECK, triggers)\n-- I: Isolation (MVCC snapshots + row/predicate locks)\n-- D: Durability (WAL Write-Ahead Log flushed to disk)`,
      },
      {
        difficulty: "Intermediate",
        question: "Write a transaction that demonstrates Consistency + Atomicity failing cleanly if `balance` would drop below 0.",
        solution: `BEGIN;\nUPDATE wallets SET balance = balance + 500 WHERE id = 2;\nUPDATE wallets SET balance = balance - 999999 WHERE id = 1; -- violates CHECK (balance >= 0)!\nROLLBACK;`,
      },
      {
        difficulty: "Advanced",
        question: "Explain how WAL guarantees Durability even if PostgreSQL crashes BEFORE dirty data pages are written to table heap files.",
        solution: `-- On restart, PostgreSQL runs Crash Recovery by replaying all committed WAL records from the last Checkpoint forward, reconstructing every committed change!`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "Explain each letter of ACID in one clear sentence.",
        answer:
          "**Atomicity**: all operations succeed or all abort. **Consistency**: every transaction preserves all DB constraints/invariants. **Isolation**: concurrent transactions behave safely without corrupting each other. **Durability**: committed data survives crashes.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between Consistency in ACID vs. Consistency in CAP?",
        answer:
          "ACID Consistency means database integrity constraints (`CHECK`, `FK`, balances summing) remain valid across transactions. CAP Consistency means every distributed replica returns the exact most recent write.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "How does PostgreSQL maintain Durability without writing every single modified 8KB table page synchronously on every `COMMIT`?",
        answer:
          "It sequentially appends change records to the Write-Ahead Log (WAL) and `fsync`s the WAL buffer on `COMMIT`. Random dirty heap pages are flushed asynchronously in the background by the Checkpointer/Background Writer.",
      },
      {
        difficulty: "Beginner",
        category: "Scenario",
        question: "Which ACID property is violated if Session A reads uncommitted changes from Session B that later get rolled back?",
        answer: "**Isolation** (a Dirty Read anomaly—prevented completely in all PostgreSQL isolation levels!).",
      },
    ],
  }),

  makeSqlTopic({
    num: 104,
    slug: "isolation-levels",
    module: MOD,
    title: "Isolation Levels",
    difficulty: "Advanced",
    readTime: "6 min",
    tags: ["isolation-levels", "read-committed", "repeatable-read", "serializable"],
    simpleAnalogy:
      "**Read Committed** refreshes your view of the database before every single SQL statement; **Repeatable Read** takes one frozen Polaroid photo at the start of the transaction; **Serializable** ensures concurrent transactions yield the exact same outcome as running one after another!",
    interviewPitch:
      "SQL defines four isolation levels trading concurrency performance against read anomalies: `READ UNCOMMITTED`, `READ COMMITTED` (PostgreSQL default), `REPEATABLE READ`, and `SERIALIZABLE`. Crucial PostgreSQL fact: PostgreSQL **never** allows Dirty Reads (even `READ UNCOMMITTED` behaves as `READ COMMITTED`), and PostgreSQL's `REPEATABLE READ` also prevents Phantom Reads via MVCC snapshots (implementing SSI for `SERIALIZABLE`)!",
    definition:
      "Transaction Isolation Levels govern which changes made by concurrent transactions are visible to the current transaction and what concurrency anomalies are prevented.",
    whyItMatters:
      "Prevents lost updates, write skew, and inconsistent multi-query reports in concurrent backends.",
    flowSteps: [
      "READ UNCOMMITTED -> maps to READ COMMITTED in Postgres (zero dirty reads)",
      "READ COMMITTED (Default) -> fresh snapshot per statement",
      "REPEATABLE READ -> frozen snapshot for whole transaction (retry on 40001 conflict!)",
      "SERIALIZABLE -> uses SSI (predicate locks) to prevent write skew (retry on 40001!)",
    ],
    code: `-- Set snapshot isolation for consistent multi-query analytics
BEGIN ISOLATION LEVEL REPEATABLE READ;
  SELECT COUNT(*) FROM orders;
  -- Even if another session inserts orders right now,
  -- this second query sees the EXACT same count!
  SELECT COUNT(*) FROM orders;
COMMIT;`,
    expectedOutput: `BEGIN
 count
-------
   100
 count
-------
   100
COMMIT`,
    codeWalkthrough: [
      "Under `READ COMMITTED` (default), two `SELECT`s inside one `BEGIN` can return different numbers if another transaction commits in between!",
      "Under `REPEATABLE READ` or `SERIALIZABLE`, if you try to `UPDATE` a row modified by another concurrent transaction (or trigger a serialization cycle), PostgreSQL aborts with SQLSTATE `40001` (`could not serialize access`)—your application must retry!",
    ],
    practicalUseCases: [
      "Using `REPEATABLE READ READ ONLY` for consistent backups (`pg_dump`) and financial reports.",
      "Using `SERIALIZABLE` (with retry loop) to prevent double-booking / write skew without manual locks.",
    ],
    commonMistakes: [
      "Using `REPEATABLE READ` or `SERIALIZABLE` in application code WITHOUT implementing automatic retry logic for `40001` serialization failures.",
      "Assuming `READ COMMITTED` prevents Lost Updates when reading a balance into Node.js (`balance = 100`), adding 50 in JS, and running `UPDATE SET balance = 150` (use `SET balance = balance + 50` or `SELECT ... FOR UPDATE`!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Check your current session's active transaction isolation level in PostgreSQL.",
        solution: `SHOW default_transaction_isolation;`,
      },
      {
        difficulty: "Intermediate",
        question: "Start a `REPEATABLE READ` transaction and explain what happens if two concurrent `REPEATABLE READ` transactions update the same row.",
        solution: `BEGIN ISOLATION LEVEL REPEATABLE READ;\nUPDATE accounts SET balance = balance - 10 WHERE id = 1;\n-- If another tx committed an update to id=1 after our BEGIN, Postgres throws SQLSTATE 40001 (must retry)!`,
      },
      {
        difficulty: "Advanced",
        question: "Describe Write Skew (an anomaly possible in `REPEATABLE READ` Snapshot Isolation, prevented by `SERIALIZABLE`) with an on-call doctors example.",
        solution: `-- Doctors table requires >= 1 doctor on call. Alice & Bob are both on call.\n-- Tx1 checks COUNT(on_call) = 2 -> takes Alice off call.\n-- Tx2 checks COUNT(on_call) = 2 -> takes Bob off call.\n-- Both touch DIFFERENT rows so REPEATABLE READ allows both -> 0 doctors left on call!\n-- SERIALIZABLE (SSI) detects the rw-antidependency cycle and aborts one with 40001.`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What is PostgreSQL's default transaction isolation level?",
        answer: "`READ COMMITTED`.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "How does PostgreSQL's `READ UNCOMMITTED` and `REPEATABLE READ` differ from the SQL standard table?",
        answer:
          "In PostgreSQL, `READ UNCOMMITTED` actually executes as `READ COMMITTED` (Dirty Reads are impossible). Furthermore, PostgreSQL's MVCC `REPEATABLE READ` already prevents **Phantom Reads** as well—only Write Skew requires `SERIALIZABLE`.",
      },
      {
        difficulty: "Advanced",
        category: "Scenario",
        question: "What is **Write Skew**, and which isolation level prevents it in PostgreSQL?",
        answer:
          "Write Skew happens when two concurrent transactions read an overlapping condition (e.g., 2 doctors on call) and then update *disjoint* rows (one updates Alice, one updates Bob), violating a combined invariant. Only `SERIALIZABLE` (via Serializable Snapshot Isolation) prevents it automatically.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "When using `REPEATABLE READ` or `SERIALIZABLE`, what error code must your backend catch and retry?",
        answer: "SQLSTATE `40001` (`serialization_failure`).",
      },
    ],
  }),

  makeSqlTopic({
    num: 105,
    slug: "locks",
    module: MOD,
    title: "Locks",
    difficulty: "Advanced",
    readTime: "5 min",
    tags: ["locks", "for-update", "skip-locked", "nowait"],
    simpleAnalogy:
      "A Row Lock (`FOR UPDATE`) is putting your hand on the last concert ticket at the box office so nobody else can sell that exact ticket until you finish paying or walk away!",
    interviewPitch:
      "PostgreSQL uses multi-granularity locking (table locks, row locks, advisory locks) alongside MVCC so **readers never block writers and writers never block readers**. To serialize competing updates safely, use `SELECT ... FOR UPDATE` (or `FOR UPDATE SKIP LOCKED` for concurrent job queues!).",
    definition:
      "Locks are concurrency-control primitives coordinating competing writes or DDL changes on tables, rows, or application-defined keys.",
    whyItMatters:
      "Prevents double-spending, overselling limited inventory, and lock-queue outages during migrations.",
    flowSteps: [
      "MVCC Rule: Plain SELECTs take zero row locks and never block UPDATEs!",
      "Explicit Row Lock: `SELECT ... FOR UPDATE` locks selected rows until COMMIT/ROLLBACK",
      "`NOWAIT`: fail immediately if row is already locked",
      "`SKIP LOCKED`: skip locked rows (gold standard for SQL job queues!)",
    ],
    code: `-- Safe inventory reservation with FOR UPDATE
BEGIN;
  SELECT stock FROM products WHERE product_id = 5 FOR UPDATE;
  -- App verifies stock >= 1, then decrements:
  UPDATE products SET stock = stock - 1 WHERE product_id = 5;
COMMIT;

-- Concurrent worker queue pattern (SKIP LOCKED!)
UPDATE background_jobs
SET status = 'running'
WHERE id = (
  SELECT id FROM background_jobs
  WHERE status = 'pending'
  ORDER BY created_at
  FOR UPDATE SKIP LOCKED
  LIMIT 1
)
RETURNING *;`,
    expectedOutput: `BEGIN
 stock
-------
    12
UPDATE 1
COMMIT`,
    codeWalkthrough: [
      "`FOR UPDATE SKIP LOCKED` lets 50 background workers pick distinct pending jobs simultaneously with zero lock contention!",
      "`FOR SHARE` lets multiple readers lock a row against deletion/modification while still allowing other `FOR SHARE` readers.",
      "Always inspect active blockers using `pg_stat_activity` and `pg_blocking_pids(pid)`.",
    ],
    practicalUseCases: [
      "Building high-throughput PostgreSQL job queues (`FOR UPDATE SKIP LOCKED`).",
      "Preventing double-booking of limited seats/inventory (`SELECT ... FOR UPDATE`).",
    ],
    commonMistakes: [
      "Running `SELECT stock` *without* `FOR UPDATE` before checking `if (stock > 0)` and `UPDATE stock = stock - 1` (allows overselling race condition!).",
      "Running `ALTER TABLE` without `lock_timeout` when long-running transactions hold table locks.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Write a query inside a transaction to lock row `id = 1` in `wallets` for safe balance withdrawal.",
        solution: `BEGIN;\nSELECT balance FROM wallets WHERE id = 1 FOR UPDATE;\nUPDATE wallets SET balance = balance - 50 WHERE id = 1;\nCOMMIT;`,
      },
      {
        difficulty: "Intermediate",
        question: "Lock a seat in `seats(seat_id, is_booked)` failing immediately (`NOWAIT`) if another user is currently locking it.",
        solution: `SELECT seat_id, is_booked FROM seats WHERE seat_id = 14 FOR UPDATE NOWAIT;`,
      },
      {
        difficulty: "Advanced",
        question: "Write a query claiming the next available `'queued'` email task from `email_queue` safely across 20 concurrent workers using `SKIP LOCKED`.",
        solution: `WITH next_task AS (\n  SELECT id FROM email_queue\n  WHERE status = 'queued'\n  ORDER BY id ASC\n  FOR UPDATE SKIP LOCKED\n  LIMIT 1\n)\nUPDATE email_queue q\nSET status = 'processing'\nFROM next_task nt\nWHERE q.id = nt.id\nRETURNING q.*;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "In PostgreSQL, do `SELECT` queries acquire row locks that block `UPDATE`s (or vice versa)?",
        answer:
          "No! Thanks to MVCC, plain `SELECT`s only acquire a lightweight `ACCESS SHARE` table lock (blocking only DDL like `DROP`/`ALTER`)—readers never block writers, and writers never block readers.",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Compare `FOR UPDATE`, `FOR UPDATE NOWAIT`, and `FOR UPDATE SKIP LOCKED`.",
        answer:
          "`FOR UPDATE` waits until any existing row lock releases. `NOWAIT` throws an immediate error (`55P03`) if already locked. `SKIP LOCKED` skips locked rows and grabs the next unlocked row—ideal for job queues.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "What are PostgreSQL Advisory Locks (`pg_advisory_lock(key)`) used for?",
        answer:
          "Application-defined distributed locks keyed by arbitrary integers/hashes (e.g., ensuring only one cron job instance runs migration or billing sync at a time) without locking any table row.",
      },
      {
        difficulty: "Intermediate",
        category: "Query-Writing",
        question: "Write a query using `pg_blocking_pids()` and `pg_stat_activity` to inspect blocked queries in PostgreSQL.",
        answer:
          "SELECT pid, pg_blocking_pids(pid) AS blocked_by, state, query FROM pg_stat_activity WHERE cardinality(pg_blocking_pids(pid)) > 0;",
      },
    ],
  }),

  makeSqlTopic({
    num: 106,
    slug: "deadlocks",
    module: MOD,
    title: "Deadlocks",
    difficulty: "Advanced",
    readTime: "4 min",
    tags: ["deadlocks", "concurrency", "lock-ordering"],
    simpleAnalogy:
      "A Deadlock is two stubborn drivers meeting nose-to-nose on a one-lane bridge—neither can move forward until the other backs up. PostgreSQL's deadlock detector blows the whistle after 1 second and kicks one transaction out (`ROLLBACK`) so the other can pass!",
    interviewPitch:
      "A Deadlock occurs when two or more transactions hold locks the other needs in a circular wait (Tx1 locks Row A and waits for Row B; Tx2 locks Row B and waits for Row A). PostgreSQL's deadlock detector checks after `deadlock_timeout` (default `1s`) and aborts one victim (`40P01`) so the other proceeds. Prevent deadlocks by **always acquiring locks in a consistent deterministic order** (e.g. `ORDER BY id ASC`)!",
    definition:
      "A Deadlock is a circular wait condition between two or more concurrent transactions, each waiting indefinitely for a lock held by another.",
    whyItMatters:
      "Causes `40P01` transaction aborts under high concurrency unless lock ordering and retry logic are properly designed.",
    flowSteps: [
      "Tx1 locks Row 1 -> wants Row 2",
      "Tx2 locks Row 2 -> wants Row 1",
      "PostgreSQL waits `deadlock_timeout` (default 1s) then detects cycle",
      "Victim transaction aborted with SQLSTATE `40P01`; survivor proceeds",
      "Prevention: ALWAYS lock rows in consistent order (`LEAST(a,b)` then `GREATEST(a,b)`)",
    ],
    code: `-- Deadlock-PROOF transfer: always lock smaller account ID first!
BEGIN;
  -- Suppose transferring between account 20 and account 5:
  SELECT id FROM bank_accounts
  WHERE id IN (20, 5)
  ORDER BY id ASC
  FOR UPDATE; -- Always locks 5 first, then 20!

  UPDATE bank_accounts SET balance = balance - 100 WHERE id = 20;
  UPDATE bank_accounts SET balance = balance + 100 WHERE id = 5;
COMMIT;`,
    expectedOutput: `BEGIN
 id
----
  5
 20
UPDATE 1
UPDATE 1
COMMIT`,
    codeWalkthrough: [
      "Whether transferring `20 → 5` or `5 → 20`, `ORDER BY id ASC FOR UPDATE` ensures every transaction acquires Row `5` before Row `20`, breaking the circular wait forever!",
      "Keep transactions short and add retry handling for `40P01` (`deadlock_detected`) just like `40001`.",
    ],
    practicalUseCases: [
      "Bank transfers between pairs of accounts (`ORDER BY id ASC FOR UPDATE`).",
      "Batch updates sorting target IDs consistently before `UPDATE ... WHERE id = ANY(...)`.",
    ],
    commonMistakes: [
      "Updating rows in arbitrary caller-supplied array order across concurrent bulk updates.",
      "Holding transactions open across network calls, widening the window for lock cycles.",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Explain the two-step sequence that causes a deadlock between Tx1 (transferring 1 -> 2) and Tx2 (transferring 2 -> 1).",
        solution: `-- Tx1 updates id=1 (locks 1), Tx2 updates id=2 (locks 2).\n-- Next, Tx1 tries to update id=2 (waits for Tx2), while Tx2 tries to update id=1 (waits for Tx1) -> Deadlock!`,
      },
      {
        difficulty: "Intermediate",
        question: "Write a deadlock-safe PostgreSQL transaction transferring `amount` between `$from_id` and `$to_id` by locking both rows in sorted order.",
        solution: `BEGIN;\nSELECT id FROM bank_accounts WHERE id IN (LEAST(10, 3), GREATEST(10, 3)) ORDER BY id ASC FOR UPDATE;\nUPDATE bank_accounts SET balance = balance - 100 WHERE id = 10;\nUPDATE bank_accounts SET balance = balance + 100 WHERE id = 3;\nCOMMIT;`,
      },
      {
        difficulty: "Advanced",
        question: "Why does `UPDATE items SET qty = qty - 1 WHERE id IN (5, 2)` across concurrent threads risk deadlocks, and how do you sort the update in PostgreSQL?",
        solution: `WITH locked AS (\n  SELECT id FROM items WHERE id IN (5, 2) ORDER BY id ASC FOR UPDATE\n)\nUPDATE items i SET qty = qty - 1 FROM locked l WHERE i.id = l.id;`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What happens when a deadlock occurs in PostgreSQL—does the database hang forever?",
        answer:
          "No! After `deadlock_timeout` (default 1 second), PostgreSQL's deadlock detector checks the wait-for graph, detects the cycle, aborts one transaction with SQLSTATE `40P01`, and lets the other finish.",
      },
      {
        difficulty: "Intermediate",
        category: "Scenario",
        question: "What is the single most effective technique to prevent deadlocks in SQL applications?",
        answer:
          "Acquire locks in a **strict, consistent global order** across all code paths (for example, always locking `ORDER BY id ASC FOR UPDATE` before updating multiple rows or accounts).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "What is the difference between **Lock Contention (Blocking)** and a **Deadlock**?",
        answer:
          "Blocking is a one-way wait (Tx2 waits for Tx1, and proceeds once Tx1 commits). A Deadlock is a **circular** wait (Tx1 waits for Tx2 AND Tx2 waits for Tx1), which can never resolve unless one transaction is aborted.",
      },
      {
        difficulty: "Beginner",
        category: "Scenario",
        question: "Which PostgreSQL setting controls how long a session waits before running the expensive deadlock-detection graph check?",
        answer: "`deadlock_timeout` (default `1s`).",
      },
    ],
  }),

  makeSqlTopic({
    num: 107,
    slug: "mvcc",
    module: MOD,
    title: "MVCC",
    difficulty: "Advanced",
    readTime: "6 min",
    tags: ["mvcc", "xmin", "xmax", "vacuum", "tuples"],
    simpleAnalogy:
      "MVCC is like Git branches for rows: instead of erasing old text while a colleague is reading a document, PostgreSQL stamps each row version with birth (`xmin`) and expiration (`xmax`) transaction IDs so readers see a consistent historical snapshot while writers write new versions alongside!",
    interviewPitch:
      "MVCC (Multi-Version Concurrency Control) is PostgreSQL's core concurrency engine. Every row version (tuple) carries `xmin` (creating XID) and `xmax` (deleting/updating XID). Readers only see committed tuples whose `(xmin, xmax)` falls inside their transaction snapshot—so **readers never block writers and writers never block readers**. Tradeoff: old dead tuples require `VACUUM` cleanup.",
    definition:
      "MVCC (Multi-Version Concurrency Control) is a concurrency architecture that maintains multiple physical tuple versions so concurrent transactions read consistent snapshots without read locks.",
    whyItMatters:
      "Explains every core PostgreSQL behavior: non-blocking reads, fast `ROLLBACK`, table bloat, `VACUUM`, `HOT` updates, and transaction ID wraparound.",
    flowSteps: [
      "INSERT writes tuple with `xmin = my_xid, xmax = 0`",
      "UPDATE marks old tuple `xmax = my_xid` and inserts a NEW tuple with `xmin = my_xid`",
      "DELETE marks tuple `xmax = my_xid` (does NOT erase immediately!)",
      "Readers filter tuples using their transaction Snapshot + CLOG (`pg_xact`)",
      "VACUUM removes dead tuples once no active snapshot can see them",
    ],
    code: `-- Inspect PostgreSQL's hidden MVCC system columns on any table!
SELECT ctid, xmin, xmax, emp_id, full_name, salary
FROM employees;`,
    expectedOutput: ` ctid  | xmin | xmax | emp_id |  full_name  |  salary
-------+------+------+--------+-------------+----------
 (0,1) |  742 |    0 |      1 | Aarav Mehta | 95000.00
 (0,2) |  742 |    0 |      2 | Priya Nair  | 88000.00`,
    codeWalkthrough: [
      "`ctid` is the physical `(page, slot)` location on disk—when you `UPDATE` a row in PostgreSQL, its `ctid` changes because a new version is written!",
      "`xmin` is the XID that inserted this version; `xmax = 0` means nobody has deleted/updated it yet.",
      "This is why `COUNT(*)` in PostgreSQL must check tuple visibility (heap or Visibility Map) rather than reading a single table counter!",
    ],
    practicalUseCases: [
      "Understanding why long `idle in transaction` sessions block `VACUUM` and cause table bloat.",
      "Monitoring dead tuples (`n_dead_tup` in `pg_stat_user_tables`) and tuning autovacuum.",
    ],
    commonMistakes: [
      "Updating rows unnecessarily in tight loops (creating massive dead-tuple bloat and index churn).",
      "Ignoring `autovacuum` warnings or disabling autovacuum completely (risking Transaction ID Wraparound shutdown!).",
    ],
    practiceQuestions: [
      {
        difficulty: "Basic",
        question: "Query the hidden MVCC system columns `ctid`, `xmin`, and `xmax` on your `employees` table.",
        solution: `SELECT ctid, xmin, xmax, emp_id, full_name FROM employees;`,
      },
      {
        difficulty: "Intermediate",
        question: "Check live vs. dead tuple counts and last autovacuum timestamps in `pg_stat_user_tables`.",
        solution: `SELECT relname, n_live_tup, n_dead_tup, last_autovacuum\nFROM pg_stat_user_tables\nORDER BY n_dead_tup DESC;`,
      },
      {
        difficulty: "Advanced",
        question: "Explain what a **HOT (Heap-Only Tuple)** update is in PostgreSQL and how setting `fillfactor = 80` helps write-heavy tables.",
        solution: `-- If an UPDATE does NOT modify any indexed column AND free space exists on the same 8KB heap page,\n-- PostgreSQL skips updating all indexes (HOT update)!\n-- ALTER TABLE counters SET (fillfactor = 80); reserves 20% page space for HOT updates.`,
      },
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        category: "Definition",
        question: "What are `xmin` and `xmax` in PostgreSQL?",
        answer:
          "Hidden MVCC header columns on every row version: `xmin` is the transaction ID that inserted the tuple, and `xmax` is the transaction ID that deleted or superseded it (0 if still live).",
      },
      {
        difficulty: "Intermediate",
        category: "Difference",
        question: "Why does `SELECT COUNT(*) FROM huge_table` in PostgreSQL take longer than in MySQL MyISAM?",
        answer:
          "Under MVCC, different active transactions may see different row counts! PostgreSQL cannot maintain one global row counter—it scans the table or Visibility Map (Index-Only Scan) to check which tuples are visible to the caller's snapshot.",
      },
      {
        difficulty: "Advanced",
        category: "Scenario",
        question: "What is **Transaction ID (XID) Wraparound** in PostgreSQL, and how does `VACUUM FREEZE` prevent it?",
        answer:
          "PostgreSQL XIDs are 32-bit (~4.2 billion, half before/half after). If old tuples aren't frozen before 2 billion transactions pass, they could suddenly appear 'in the future' (invisible!). `VACUUM` marks old committed tuples as permanently `frozen` so XIDs can safely wrap around.",
      },
      {
        difficulty: "Intermediate",
        category: "Definition",
        question: "Why do `UPDATE`s in PostgreSQL cause `ctid` to change?",
        answer: "Because PostgreSQL never mutates tuples in place—it marks the old tuple with `xmax` and inserts a brand-new tuple version at a new `(page, slot)` `ctid`.",
      },
    ],
  }),
];
