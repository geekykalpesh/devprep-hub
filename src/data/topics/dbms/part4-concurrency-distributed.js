import { dq, makeDbmsTopic } from "./helper.js";

export const dbmsPart4ConcurrencyDistributed = [
  makeDbmsTopic(
    7,
    "concurrency-locks-deadlocks",
    "Concurrency Control, Locks & Deadlocks",
    "Advanced",
    ["locks", "2pl", "mvcc", "deadlocks", "isolation-levels"],
    [
      dq(
        61,
        "What is the difference between a Shared Lock (S) and an Exclusive Lock (X)?",
        "A Shared Lock (`S`, read lock) lets multiple transactions read the same row concurrently without blocking one another. An Exclusive Lock (`X`, write lock) blocks all other `S` and `X` locks until the writer commits or rolls back.",
        {
          headers: ["Requested \\ Held", "Shared Lock (S)", "Exclusive Lock (X)"],
          rows: [
            ["Shared Lock (S)", "Compatible (Allowed)", "Conflict (Wait)"],
            ["Exclusive Lock (X)", "Conflict (Wait)", "Conflict (Wait)"],
          ],
        }
      ),
      dq(
        62,
        "What is Two-Phase Locking (2PL) and Strict 2PL?",
        "Two-Phase Locking guarantees Conflict Serializability by splitting every transaction into a Growing Phase (acquires locks only, cannot release any) and a Shrinking Phase (releases locks only, cannot acquire new ones). Strict 2PL keeps all Exclusive (`X`) locks until `COMMIT` or `ABORT`, preventing dirty reads and cascading aborts in real databases."
      ),
      dq(
        63,
        "What are Lock Granularity and Intention Locks (IS, IX)?",
        "Lock granularity determines what size item gets locked (Row, Page, Table, or Database): row locks maximize concurrency while table locks minimize lock-table memory overhead. Intention Locks (`IS`, `IX`) placed at table level signal that a transaction holds/wants row locks below, so a `LOCK TABLE` check doesn't need to scan every single row lock."
      ),
      dq(
        64,
        "What is Timestamp Ordering Protocol?",
        "Instead of waiting on locks (which can deadlock), Timestamp Ordering assigns each transaction a unique starting timestamp `TS(T)`. If an older transaction tries to overwrite or read data already touched by a newer transaction, the protocol aborts and restarts the violating transaction—guaranteeing serializability without deadlocks, though starvation can occur."
      ),
      dq(
        65,
        "What is MVCC (Multi-Version Concurrency Control) and why do PostgreSQL and InnoDB use it?",
        "MVCC keeps multiple timestamped versions of a row so writers create a new row version instead of locking readers out, and readers read a consistent committed snapshot without blocking writers ('Readers never block writers, writers never block readers').",
        {
          headers: ["Feature", "Pure Lock-Based (2PL)", "MVCC (PostgreSQL / MySQL InnoDB)"],
          rows: [
            ["Readers vs Writers", "Readers block writers; writers block readers", "Readers and writers never block each other"],
            ["Snapshot Consistency", "Uses Shared read locks", "Reads snapshot matching transaction ID"],
            ["Cleanup Overhead", "None for old rows", "Requires VACUUM / purge thread for dead versions"],
          ],
        }
      ),
      dq(
        66,
        "What are the four SQL Isolation Levels and what anomalies does each allow?",
        "SQL defines four standard isolation levels trading strictness against concurrency throughput.",
        {
          headers: ["Isolation Level", "Dirty Read", "Non-Repeatable Read", "Phantom Read"],
          rows: [
            ["READ UNCOMMITTED", "Possible", "Possible", "Possible"],
            ["READ COMMITTED", "Prevented", "Possible", "Possible"],
            ["REPEATABLE READ", "Prevented", "Prevented", "Possible (Prevented in PostgreSQL Snapshot Isolation!)"],
            ["SERIALIZABLE", "Prevented", "Prevented", "Prevented"],
          ],
        },
        `-- Set isolation level for a critical financial transaction
BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;
-- perform checks and updates
COMMIT;`
      ),
      dq(
        67,
        "What is a Deadlock in DBMS and what are the four Coffman conditions?",
        "A Deadlock happens when two or more transactions freeze forever because each holds a lock the other needs (for instance, T1 locks Row 1 waiting for Row 2 while T2 holds Row 2 waiting for Row 1). Deadlock requires all four conditions simultaneously: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait."
      ),
      dq(
        68,
        "How do Databases Prevent, Detect, and Recover from Deadlocks?",
        "Prevention schemes avoid cycles before locking: Wait-Die (non-preemptive: older waits, younger aborts) and Wound-Wait (preemptive: older wounds/aborts younger, younger waits), or simply acquiring locks in fixed ascending ID order in app code. Most RDBMS engines use Detection: a background detector builds a Wait-For Graph and breaks cycles by aborting the cheapest ('victim') transaction."
      ),
      dq(
        69,
        "What is the difference between Optimistic and Pessimistic Concurrency Control?",
        "Pessimistic Control locks rows upfront (`SELECT ... FOR UPDATE`) assuming conflicts are likely—ideal for high-contention inventory or bank balances. Optimistic Control reads without locking and checks a `version` column on `UPDATE ... WHERE version = old_ver`—ideal for low-contention web forms and scalable APIs.",
        `-- Optimistic locking pattern in SQL
UPDATE products
SET stock = stock - 1, version = version + 1
WHERE product_id = 42 AND version = 5;`
      ),
      dq(
        70,
        "What is a Phantom Read and how do Gap Locks / Predicate Locks stop it?",
        "A Phantom Read occurs when running the same `WHERE salary > 90000` range query twice in one transaction picks up brand-new rows inserted by another transaction in between. Row locks alone cannot lock rows that didn't exist yet! Engines solve this via Gap/Next-Key locks on index ranges (InnoDB) or Serializable Snapshot Predicate Monitoring (SIREAD locks in PostgreSQL)."
      ),
    ]
  ),
  makeDbmsTopic(
    8,
    "distributed-scaling-nosql-bridge",
    "Distributed Databases, Scaling & NoSQL Bridge",
    "Advanced",
    ["scaling", "replication", "sharding", "cap-theorem", "nosql"],
    [
      dq(
        71,
        "What is Vertical Scaling vs Horizontal Scaling for Databases?",
        "Vertical Scaling (Scale Up) upgrades one database server with more CPU, RAM, and faster NVMe disks—zero code changes, but hits hardware cost/size ceilings and a single point of failure. Horizontal Scaling (Scale Out) spreads read traffic or data partitions across multiple commodity database nodes."
      ),
      dq(
        72,
        "What is Database Replication (Primary-Replica) and Sync vs Async Replication?",
        "Replication maintains live copies of your database on multiple machines for high availability and read scaling: writes go to the Primary (Master), while Reads can scale out across Read Replicas. Synchronous Replication waits for replicas to confirm writes (zero data loss, higher latency); Asynchronous Replication confirms immediately on Primary (fast writes, brief replication lag on replicas)."
      ),
      dq(
        73,
        "What is the difference between Partitioning and Sharding?",
        "Partitioning splits one huge table into smaller logical pieces inside the same database instance (Horizontal Partitioning splits rows by date/range like `orders_2025` / `orders_2026`; Vertical Partitioning splits wide columns like moving heavy blobs out). Sharding is Horizontal Partitioning spread across multiple independent database servers—essential when one machine runs out of write throughput or disk."
      ),
      dq(
        74,
        "How do you choose a good Shard Key and avoid Hotspots?",
        "A Shard Key decides which server owns a row (`hash(shard_key) % N` or consistent hashing). Pick a high-cardinality key that distributes writes evenly and matches your most frequent queries (for example `tenant_id` or `user_id`), avoiding monotonically increasing timestamps or low-cardinality flags (`country='IN'`) that overload one hot shard."
      ),
      dq(
        75,
        "What is the CAP Theorem in Distributed Databases?",
        "During a network partition (`P`) where nodes cannot talk to each other, a distributed store must choose between Consistency (`C`—every read sees the latest write or errors) and Availability (`A`—every node responds even if data might be slightly stale). Since networks always drop packets in production, systems are designed as either `CP` (reject unsafe writes/reads during split, e.g., primary-strict PostgreSQL/MongoDB majority writes) or `AP` (keep serving possibly stale replicas, e.g., Cassandra/Dynamo)."
      ),
      dq(
        76,
        "What is the PACELC Theorem?",
        "PACELC extends CAP: IF there is a Partition (`P`), choose Availability (`A`) or Consistency (`C`); ELSE (`E`) during normal healthy operation, choose Latency (`L`) or Consistency (`C`). For example, waiting for synchronous replica acknowledgments gives higher consistency (`PC/EC`), while replying from the local node immediately minimizes latency (`PA/EL`)."
      ),
      dq(
        77,
        "What is BASE vs ACID?",
        "While RDBMS favors strict ACID, high-scale distributed NoSQL systems often lean on BASE: Basically Available (system stays responsive), Soft state (data replicas may still be syncing), and Eventual consistency (once writes stop, all replicas converge to the same truth within milliseconds)."
      ),
      dq(
        78,
        "What is Connection Pooling and why does every Backend need it?",
        "Opening a fresh TCP + database session per HTTP request consumes heavy memory and CPU on the database server. A Connection Pool (like PgBouncer for PostgreSQL or driver pools in Node/MongoDB) reuses a warm fixed set of persistent DB connections across thousands of concurrent API requests."
      ),
      dq(
        79,
        "What is the difference between OLTP and OLAP Databases?",
        "OLTP (Online Transaction Processing — PostgreSQL, MySQL, MongoDB) handles millions of fast, tiny row reads/writes (checkout, auth, profiles). OLAP (Online Analytical Processing — ClickHouse, BigQuery, Snowflake) uses columnar storage to aggregate billions of historical rows for analytics reports."
      ),
      dq(
        80,
        "How do you choose between PostgreSQL, MongoDB, and Redis in a real system?",
        "Most production apps combine multiple stores based on access pattern: PostgreSQL as the reliable source of truth for relational/transactional data, MongoDB for flexible nested documents or rapid schema evolution, and Redis for sub-millisecond in-memory caching and sessions.",
        {
          headers: ["Database", "Category", "Best Used For", "Avoid When"],
          rows: [
            ["PostgreSQL (SQL)", "Relational (RDBMS)", "Users, orders, payments, joins, strict ACID", "Massive unstructured event streams across 100+ write shards"],
            ["MongoDB (NoSQL)", "Document Store", "Product catalogs, CMS content, nested JSON profiles", "Heavy multi-table financial joins & strict relational constraints"],
            ["Redis", "In-Memory Key-Value", "Caching, sessions, rate limiters, leaderboards", "Primary durable disk storage exceeding RAM"],
          ],
        }
      ),
    ]
  ),
];
