import { dq, makeDbmsTopic } from "./helper.js";

export const dbmsPart3StorageTransactions = [
  makeDbmsTopic(
    5,
    "storage-indexing-btree",
    "Storage, File Organization & Indexing",
    "Intermediate",
    ["indexing", "btree", "storage", "hashing"],
    [
      dq(
        41,
        "How does a DBMS store tables on disk (Pages, Blocks, and Buffer Pool)?",
        "Databases read and write disk in fixed-size blocks called Pages (typically 8 KB in PostgreSQL or 16 KB in InnoDB/MySQL), not single bytes or individual rows. Frequently accessed pages stay cached in RAM inside the Buffer Pool (or shared buffers) because RAM access is orders of magnitude faster than SSD/HDD I/O."
      ),
      dq(
        42,
        "What are Heap, Sequential, and Hash File Organizations?",
        "File organization decides where new records live inside data pages: Heap files append rows wherever free space exists (fast writes, requires full scan or separate index for reads); Sequential/Sorted files store rows ordered by a search key (fast range scans, slower mid-file inserts); Hash files compute a bucket address from the key for O(1) exact-match lookups."
      ),
      dq(
        43,
        "What is an Index in DBMS and why does it speed up SELECT queries?",
        "An index is a separate sorted lookup data structure containing search keys paired with pointers (`TID` / page address) to table rows. Instead of reading every disk page sequentially (`O(N)` full table scan), the DBMS traverses a balanced tree (`O(log N)`) to jump straight to matching pages—taking 3–4 page hops even on millions of rows."
      ),
      dq(
        44,
        "What is the difference between a Clustered Index and a Non-Clustered Index?",
        "A Clustered Index physically orders the table rows themselves on disk (so a table can have only ONE clustered index—e.g., InnoDB stores rows inside the Primary Key B+ tree). A Non-Clustered Index is a separate lookup tree holding sorted keys + row pointers (a table can have many non-clustered indexes; PostgreSQL uses Heap tables + Non-Clustered indexes by default).",
        {
          headers: ["Feature", "Clustered Index", "Non-Clustered Index"],
          rows: [
            ["How many per table?", "Maximum 1", "Multiple allowed"],
            ["Leaf Nodes Store", "Actual table data rows", "Key + pointer to Heap row / PK"],
            ["Range Scans", "Extremely fast (sequential disk pages)", "Needs extra lookup to fetch row columns"],
            ["Insert Overhead", "May cause page splits if keys aren't sequential", "Updates separate index structure"],
          ],
        }
      ),
      dq(
        45,
        "What is the difference between Primary Index, Secondary Index, Dense Index, and Sparse Index?",
        "A Primary Index indexes an ordered key column (one entry per block -> Sparse Index). A Secondary Index indexes a non-ordering column and needs an entry for every single record (-> Dense Index). Dense indexes point to every row (fast exact check, larger size); Sparse indexes store one pointer per disk block (tiny, requires ordered data)."
      ),
      dq(
        46,
        "Why do Databases use B+ Trees instead of Binary Search Trees or B-Trees?",
        "Binary trees are too tall (many random disk reads) and unsuited for disk blocks. B+ Trees fit hundreds of sorted keys inside one disk page (very shallow height: 3–4 levels for 100M rows) and outperform classic B-Trees in two crucial ways: data pointers stay ONLY at leaf nodes (allowing higher branching factor in internal nodes), and all leaf nodes are linked in a doubly linked list for fast range scans (`BETWEEN`, `>`).",
        {
          headers: ["Feature", "B-Tree", "B+ Tree (Used by PostgreSQL/MySQL)"],
          rows: [
            ["Data Pointers Stored At", "Internal + Leaf nodes", "Leaf nodes ONLY"],
            ["Internal Node Fanout", "Lower (space spent on data pointers)", "Higher -> shorter tree -> fewer disk reads"],
            ["Range Queries (BETWEEN)", "Must traverse up & down tree repeatedly", "Walk linked leaf nodes sequentially in 1 pass"],
          ],
        }
      ),
      dq(
        47,
        "When should you use Hash Indexing vs B+ Tree Indexing?",
        "Hash indexes provide O(1) lookup strictly for equality comparisons (`=`), making them useless for sorting (`ORDER BY`), range filters (`>`, `BETWEEN`), or prefix `LIKE 'abc%'`. B+ Tree indexes handle equality, sorting, ranges, and prefix patterns all in one structure, which is why RDBMS engines default to B-Tree/B+ Tree."
      ),
      dq(
        48,
        "What is a Composite (Multi-Column) Index and why does column order matter?",
        "A Composite Index on `(status, created_at)` sorts rows first by `status`, then by `created_at` within each status. Following the Leftmost Prefix Rule, it speeds up queries filtering by `(status)` OR `(status, created_at)`, but CANNOT efficiently speed up a query filtering ONLY by `(created_at)`."
      ),
      dq(
        49,
        "What is a Covering Index (Index-Only Scan)?",
        "A Covering Index includes all columns needed by a `SELECT` query inside the index itself (for example `CREATE INDEX ... ON orders(user_id) INCLUDE (amount)`). The database answers the query straight from the index pages without touching the main table heap at all—an Index-Only Scan."
      ),
      dq(
        50,
        "What are the downsides of creating too many Indexes?",
        "Every index accelerates reads (`SELECT`), but slows down writes (`INSERT`, `UPDATE`, `DELETE`) because every matching index must be updated and rebalanced alongside the table. Unused indexes also consume extra disk space and bloat the RAM Buffer Pool."
      ),
    ]
  ),
  makeDbmsTopic(
    6,
    "transactions-acid-recovery",
    "Transactions & ACID Properties",
    "Intermediate",
    ["transactions", "acid", "wal", "serializability", "recovery"],
    [
      dq(
        51,
        "What is a Transaction in DBMS and what are its States?",
        "A Transaction is a logical unit of work containing one or more database operations that must succeed or fail as an indivisible whole. Its lifecycle states are: Active (executing reads/writes), Partially Committed (final statement done, flushing logs), Committed (permanently saved), Failed (error/abort detected), and Aborted (rolled back cleanly to prior state)."
      ),
      dq(
        52,
        "What are the four ACID Properties with real-world examples?",
        "ACID is the core reliability contract of relational databases so money transfers, ticket bookings, and inventory never end up half-written.",
        {
          headers: ["Property", "Guarantee", "Bank Transfer Example (A -> B ₹500)"],
          rows: [
            ["Atomicity", "All-or-nothing execution", "Debit A & credit B both happen, or neither happens"],
            ["Consistency", "Database moves from valid state to valid state", "Total money (A + B), CHECK (balance >= 0), FKs stay valid"],
            ["Isolation", "Concurrent transactions don't interfere", "A second query never sees A debited before B is credited"],
            ["Durability", "Once committed, data survives power loss", "WAL log on disk ensures ₹500 transfer stays after crash"],
          ],
        }
      ),
      dq(
        53,
        "How does Write-Ahead Logging (WAL) guarantee Atomicity and Durability?",
        "Before modifying any table page on disk, the DBMS first appends the before-image (UNDO) and after-image (REDO) to a sequential Write-Ahead Log file on disk and flushes it on `COMMIT`. On crash recovery, committed transactions are REDO-replayed from WAL (Durability) and incomplete uncommitted transactions are UNDO-rolled back (Atomicity)."
      ),
      dq(
        54,
        "What is the difference between UNDO, REDO, and Checkpoint in Crash Recovery?",
        "During recovery after a crash: REDO replays changes from transactions that committed before the crash so no committed work is lost, while UNDO reverts partial changes made by transactions that were still active/uncommitted at crash time. A Checkpoint periodically flushes dirty buffer pages to disk and writes a marker in the log so recovery doesn't have to scan logs from the beginning of time."
      ),
      dq(
        55,
        "What concurrency problems happen without proper Transaction Isolation?",
        "Running transactions simultaneously without isolation guards causes four classic read/write anomalies.",
        {
          headers: ["Anomaly", "What Happens", "Example"],
          rows: [
            ["Dirty Read", "Reading uncommitted data that later rolls back", "T2 reads T1's temporary balance update before T1 aborts"],
            ["Non-Repeatable Read", "Same row read twice gives different values", "T1 reads price=100; T2 commits price=120; T1 re-reads 120"],
            ["Phantom Read", "Same range query returns new/missing rows", "T1 counts 5 paid orders; T2 inserts a 6th; T1 counts 6"],
            ["Lost Update", "Two concurrent updates overwrite each other", "T1 & T2 both read stock=10, subtract 1, write 9 instead of 8"],
          ],
        }
      ),
      dq(
        56,
        "What is a Schedule (Serial Schedule vs Concurrent Schedule)?",
        "A Schedule is the chronological order in which operations (`Read`, `Write`, `Commit`) from multiple concurrent transactions execute. A Serial Schedule runs one full transaction after another with zero overlap (always consistent, poor throughput), whereas a Concurrent Schedule interleaves operations for high CPU/I/O utilization."
      ),
      dq(
        57,
        "What is Serializability and why is it important?",
        "A concurrent schedule is Serializable if its final effect on the database is guaranteed to match SOME serial execution of those same transactions. Serializability gives high concurrent performance while preserving strict correctness."
      ),
      dq(
        58,
        "What is Conflict Serializability and how do you test it with a Precedence Graph?",
        "Two operations conflict if they belong to different transactions, access the same data item, and at least one is a `Write`. A schedule is Conflict Serializable if swapping non-conflicting adjacent operations can turn it into a serial schedule. To test: draw a directed Precedence Graph (edges `Ti -> Tj` for conflicting pairs `Ri->Wj`, `Wi->Rj`, `Wi->Wj`); if the graph has NO cycle, the schedule is Conflict Serializable!"
      ),
      dq(
        59,
        "What is the difference between Conflict Serializability and View Serializability?",
        "View Serializability checks if a schedule reads the exact same initial/written values and produces the same final writes as a serial schedule. Every Conflict Serializable schedule is View Serializable, but some schedules with 'blind writes' (writing without reading first) are View Serializable without being Conflict Serializable. Real databases test Conflict Serializability because View Serializability is NP-complete."
      ),
      dq(
        60,
        "What are Recoverable Schedules and Cascadeless Schedules?",
        "A Schedule is Recoverable if whenever `Tj` reads data written by `Ti`, `Ti` commits BEFORE `Tj` commits (otherwise if `Ti` aborts after `Tj` committed, `Tj` cannot be undone!). A Schedule is Cascadeless if transactions ONLY read data written by already-committed transactions—preventing cascading rollbacks and completely eliminating Dirty Reads."
      ),
    ]
  ),
];
