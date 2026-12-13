import { makeTopicHelpers } from "../backend-helper.js";

const { q, makeTopic } = makeTopicHelpers("redis-realtime", ["redis", "caching", "queues", "realtime"]);

export const redisPart1CachingRatelimit = [
  makeTopic(
    1,
    "redis-fundamentals-data-structures",
    "Redis Fundamentals & Core Data Structures",
    "Beginner",
    ["redis", "data-structures", "in-memory", "ttl"],
    [
      q(
        1,
        "What is Redis and why is it sub-millisecond fast?",
        "**Redis** (Remote Dictionary Server) is an open-source, in-memory key-value data store used for caching, sessions, rate limiting, leaderboards, and message queues. Because Redis keeps data directly in **RAM** using efficient C data structures and a single-threaded multiplexed I/O event loop (zero thread lock contention!), reads/writes execute in **< 1 millisecond**."
      ),
      q(
        2,
        "What are Redis's core Data Structures and real backend use cases?",
        "Redis isn't just plain string `key -> value`; picking the right structure simplifies code dramatically.",
        {
          headers: ["Data Type", "Key Commands", "Best Backend Use Cases"],
          rows: [
            ["String", "SET, GET, INCR, SET NX EX", "JSON page cache, OTPs, rate counters, distributed locks"],
            ["Hash", "HSET, HGET, HGETALL, HINCRBY", "User session fields, shopping carts (update 1 field!)"],
            ["List", "LPUSH, RPOP, BRPOP, LRANGE", "Simple job queues, recent N activity items"],
            ["Set", "SADD, SREM, SISMEMBER, SINTER", "Unique online tags, mutual friends, IP blocklists"],
            ["Sorted Set (ZSet)", "ZADD, ZRANGE, ZREVRANK, ZREM", "Real-time leaderboards, sliding-window rate limiters!"],
            ["Stream", "XADD, XREADGROUP, XACK", "Durable consumer-group event logs (mini-Kafka)"],
          ],
        }
      ),
      q(
        3,
        "How do TTL (`EX`, `PX`) and Key Expiration work in Redis?",
        "Every key can carry an automatic Time-To-Live (`SET otp:u1 4921 EX 300` -> expires in 300s). Redis expires keys lazily (checked on access) PLUS a background randomized sampling task so dead keys don't waste RAM permanently."
      ),
      q(
        4,
        "What happens when Redis runs out of RAM (`maxmemory` eviction policies)?",
        "Configure `maxmemory` and an eviction policy cleanly: for caches use **`allkeys-lru`** (evicts least-recently-used keys) or **`allkeys-lfu`** (evicts least-frequently-used); for critical queues/sessions where evicting arbitrary keys breaks apps, use **`noeviction`** (returns OOM error on writes instead of silently deleting active jobs!)."
      ),
      q(
        5,
        "How does Redis Persistence work (`RDB` Snapshots vs `AOF` Logs)?",
        "Pure caching runs with persistence off; sessions/queues/counters enable persistence: **RDB** saves compact point-in-time snapshots every N minutes (fast restarts, loses last minutes on sudden crash); **AOF (Append Only File)** logs every write command (with `appendfsync everysec` losing <= 1 second max!). Production often enables both (`RDB + AOF`)."
      ),
      q(
        6,
        "Why is `KEYS *` forbidden in production Redis (use `SCAN` instead)?",
        "Because Redis processes commands sequentially on one main thread, `KEYS user:*` over 5 million keys freezes the ENTIRE Redis server for seconds—stalling every API server! Always use cursor-based **`SCAN 0 MATCH user:* COUNT 100`**, which walks keys incrementally without blocking."
      ),
      q(
        7,
        "How do Redis Pipelines (`multi` / pipeline) cut network latency on bulk commands?",
        "Sending 100 sequential `await redis.get()` calls wastes 100 network round trips! **Pipelining** sends all 100 commands in ONE TCP packet batch and receives all 100 replies together—often 10x–20x faster."
      ),
      q(
        8,
        "How do Redis Atomic Counters and `SET ... NX EX` work?",
        "`INCR` / `DECR` execute atomically on Redis's single thread without race conditions. `SET key val NX EX 30` sets ONLY if missing (`NX`) with automatic expiry (`EX`), making it the primitive behind idempotency keys and distributed locks."
      ),
      q(
        9,
        "How does Redis Cluster scale beyond 1 machine's RAM?",
        "**Redis Sentinel** handles High Availability (automatic Primary -> Replica failover on 1 dataset). **Redis Cluster** horizontally shards data across **16,384 hash slots** (`CRC16(key) % 16384`) distributed over multiple primary nodes so datasets grow beyond a single server's memory."
      ),
      q(
        10,
        "Practice: Build a Leaderboard using Redis Sorted Sets (`ZADD` / `ZREVRANGE`).",
        "Task: Increment a player's score with `ZINCRBY` and fetch the Top 10 players with scores.",
        `// Practice Solution:
await redis.zIncrBy("leaderboard:weekly", 50, "user:42");

const top10 = await redis.zRangeWithScores("leaderboard:weekly", 0, 9, {
  REV: true,
});`
      ),
    ]
  ),
  makeTopic(
    2,
    "caching-patterns-invalidation",
    "Caching Strategies, Stampede & Cache Invalidation",
    "Intermediate",
    ["caching", "cache-aside", "stampede", "invalidation"],
    [
      q(
        11,
        "How does the Cache-Aside (Lazy Loading) pattern work?",
        "**Cache-Aside** is the #1 backend caching pattern: 1) API checks Redis (`GET product:99`). 2) On **Cache Hit**, return immediately (`<1ms`). 3) On **Cache Miss**, query PostgreSQL, save result in Redis with a TTL (`SET ... EX 300`), and return data."
      ),
      q(
        12,
        "How do Cache-Aside, Read-Through, Write-Through, and Write-Behind compare?",
        "Choosing the right cache strategy balances consistency, read latency, and write throughput.",
        {
          headers: ["Strategy", "Who Loads / Writes Cache?", "Pros & Watchouts"],
          rows: [
            ["Cache-Aside", "App code reads/populates cache on miss", "Resilient if Redis restarts; only hot data cached; first miss is slower"],
            ["Write-Through", "App/cache writes Cache AND DB together", "Cache always fresh; adds write latency for data nobody reads yet"],
            ["Write-Behind (Write-Back)", "Writes Redis immediately, flushes DB async later", "Blazing write speed; risk of data loss if Redis crashes pre-flush"],
          ],
        }
      ),
      q(
        13,
        "How do you Invalidate Stale Cache reliably on `UPDATE` or `DELETE`?",
        "**Delete, don't update!** When updating a product in PostgreSQL, update DB first and then call `await redis.del('product:' + id)` (deleting avoids race conditions where two concurrent writes overwrite cache in opposite order!). Combine short TTLs as a safety net."
      ),
      q(
        14,
        "What is a Cache Stampede (Thundering Herd) and how do you prevent it?",
        "When a ultra-hot key (`homepage:featured`, queried 5,000 req/s) expires at `t=0`, all 5,000 requests miss Redis simultaneously and slam PostgreSQL with identical heavy queries—crashing the DB! Prevent via **Single-Flight / Mutex Lock** (`SET lock:key 1 NX EX 10` so only 1 worker recomputes while others wait briefly or read stale) or probabilistic early refresh + jittered TTLs."
      ),
      q(
        15,
        "What is Cache Penetration (querying non-existent IDs repeatedly) and how do you stop it?",
        "An attacker flooding `GET /products/fake-id-999999` misses Redis AND misses PostgreSQL on every single request! Stop it by caching explicit **`NULL` / `'NOT_FOUND'` sentinel values** with a short TTL (`30–60s`) or using a **Bloom Filter** in front of the cache."
      ),
      q(
        16,
        "What is Cache Avalanche and how do Jittered TTLs prevent it?",
        "If 100,000 catalog items are warmed at midnight with identical `EX 3600`, all 100,000 expire at `01:00` simultaneously, hammering the DB! Add random jitter (`3600 + Math.floor(Math.random() * 300)`) so expirations spread smoothly over 5 minutes."
      ),
      q(
        17,
        "Why add a Version Tag (`v2:user:42`) inside Cache Keys?",
        "If you change a cached JSON shape during deployment, old code and new code sharing Redis can crash parsing mismatched cached objects! Prefixing keys with schema versions (`v2:product:99`) separates rollouts cleanly."
      ),
      q(
        18,
        "When should you NOT cache data in Redis?",
        "Skip Redis when data changes on every request, requires strict transactional consistency (live wallet balances/stock checkout—keep those in PostgreSQL!), or fits better in HTTP/CDN `Cache-Control` (public static pages/images belong on Cloudflare CDN, not Node+Redis!)."
      ),
      q(
        19,
        "What is Read-Through / Stale-While-Revalidate in Redis caching?",
        "Store `{ data, softExpiresAt }` in JSON with a longer hard Redis TTL. When `now > softExpiresAt`, return the cached value instantaneously to the user while triggering ONE background refresh!"
      ),
      q(
        20,
        "Practice: Implement a clean `getOrSetCache(key, ttlSec, loader)` helper in Node.js.",
        "Task: Read Redis, return parsed JSON on hit, otherwise run `loader()`, store JSON with jittered TTL (skip crash if Redis hiccups!), and return.",
        `// Practice Solution:
export async function getOrSetCache(key, ttlSec, loader) {
  try {
    const cached = await redis.get(key);
    if (cached !== null) return JSON.parse(cached);
  } catch { /* fallback cleanly to DB on Redis glitch */ }

  const fresh = await loader();
  const jitter = Math.floor(Math.random() * 30);
  redis.set(key, JSON.stringify(fresh), { EX: ttlSec + jitter }).catch(() => {});
  return fresh;
}`
      ),
    ]
  ),
  makeTopic(
    3,
    "rate-limiting-distributed-locks",
    "Distributed Rate Limiting & Locks with Redis",
    "Intermediate",
    ["rate-limiting", "lua", "distributed-locks", "sliding-window"],
    [
      q(
        21,
        "What are the main Rate Limiting Algorithms (Fixed Window, Sliding Window Log, Token Bucket)?",
        "Choosing the right rate limiter balances memory cost against boundary burst accuracy.",
        {
          headers: ["Algorithm", "How It Works", "Pros & Cons"],
          rows: [
            ["Fixed Window Counter", "INCR key per minute bucket (e.g., 10:01)", "Tiny RAM (1 integer); allows 2x burst across :59 -> :01 boundary"],
            ["Sliding Window Log", "Sorted Set storing every request timestamp", "Exact smooth limits; higher RAM storing timestamps"],
            ["Sliding Window Counter", "Weighted average of current + previous window", "Almost exact accuracy with only 2 integer keys!"],
            ["Token Bucket", "Tokens refill at fixed rate up to burst capacity", "Allows controlled short bursts cleanly (AWS/Stripe standard)"],
          ],
        }
      ),
      q(
        22,
        "Why use a Redis Lua Script for atomic Rate Limiting?",
        "Running separate `GET count`, checking in JS, and calling `INCR` + `EXPIRE` creates a race condition under concurrency (and crashing between `INCR` and `EXPIRE` leaves an immortal key with no TTL!). Redis executes **Lua scripts** (`EVALSHA`) single-threadedly and atomically on the server in one round trip."
      ),
      q(
        23,
        "How does a Simple Fixed-Window Rate Limiter work safely with `INCR` + `EXPIRE`?",
        "Use Redis `MULTI` or check `if (count === 1) await redis.expire(key, windowSec)` (better: atomic Lua script!). Bucket key format: `rl:ip:${req.ip}:${Math.floor(Date.now() / 60000)}`."
      ),
      q(
        24,
        "How does a Distributed Lock work in Redis (`SET lock:job token NX PX 10000`)?",
        "Use a **unique random owner `token`** (`crypto.randomUUID()`) + **`NX`** (only acquire if free) + **`PX 10000`** (safety auto-unlock if worker crashes!). On release, run an atomic **Lua check** deleting the key ONLY if `GET == token`—so a slow Worker A never accidentally deletes Worker B's lock after expiry!"
      ),
      q(
        25,
        "What is the Redlock debate—and when is PostgreSQL advisory lock / DB unique constraint safer?",
        "In single-instance Redis with async replication, a Primary crash before replicating a lock lets a second worker acquire the same lock! For **critical correctness** (preventing double billing or double inventory writes), pair Redis locks with DB-level **unique constraints, `SELECT ... FOR UPDATE`, or Fencing Tokens** rather than relying solely on Redis!"
      ),
      q(
        26,
        "How do Sliding Window Rate Limiters work using Redis Sorted Sets (`ZSet`)?",
        "Score & member = timestamp (`ZADD rl:user1 17000012345 reqId`), prune old entries outside window (`ZREMRANGEBYSCORE ... 0 windowStart`), count remaining (`ZCARD`), and set `EXPIRE`—all inside one `MULTI`/Lua call!"
      ),
      q(
        27,
        "Should Rate Limiters 'Fail Open' or 'Fail Closed' if Redis goes down?",
        "Most web APIs **Fail Open** for general endpoints (log an alert and allow traffic through to DB so users aren't locked out by a Redis blip), while sensitive endpoints (`/login` brute-force or paid AI endpoints) may fall back to tight in-memory limits."
      ),
      q(
        28,
        "What is a Fencing Token when using Distributed Locks?",
        "If Worker 1 grabs a lock, pauses for 15 seconds due to GC/network stall (lock expires!), and Worker 2 grabs the lock, Worker 1 could wake up and overwrite Worker 2's storage! Including a monotonically increasing **Fencing Token** (`version = 34`) lets the database reject stale writes with `version < 34`."
      ),
      q(
        29,
        "How do you key Rate Limits properly (IP vs User ID vs API Key + Endpoint)?",
        "Don't limit strictly by IP for authenticated APIs—corporate offices or mobile NAT carriers put thousands of real users behind ONE IP! Limit anonymous auth routes by IP, and limit authenticated routes by `userId` / `apiKeyId` + route tier."
      ),
      q(
        30,
        "Practice: Implement a Redis Sorted-Set Sliding Window check in a `MULTI` pipeline.",
        "Task: Enforce `limit = 10` requests per `60s` sliding window per `userId`.",
        `// Practice Solution:
export async function checkSlidingRateLimit(userId, limit = 10, windowMs = 60000) {
  const key = "rl:sw:" + userId;
  const now = Date.now();
  const minScore = now - windowMs;

  const results = await redis
    .multi()
    .zRemRangeByScore(key, 0, minScore)
    .zCard(key)
    .zAdd(key, { score: now, value: now + ":" + Math.random() })
    .expire(key, Math.ceil(windowMs / 1000))
    .exec();

  const currentCount = results[1];
  return currentCount < limit;
}`
      ),
    ]
  ),
];
