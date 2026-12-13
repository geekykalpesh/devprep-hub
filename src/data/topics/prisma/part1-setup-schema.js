import { makePrismaTopic, pq } from "./helper.js";

export const prismaPart1SetupSchema = [
  makePrismaTopic(
    1,
    "orm-fundamentals-prisma-setup",
    "ORM Fundamentals & Prisma Setup",
    "Beginner",
    ["orm", "setup", "prisma-client", "singleton"],
    [
      pq(
        1,
        "What is an ORM (Object-Relational Mapping) and what are its pros and cons?",
        "An ORM lets you query and manipulate relational database tables using objects and methods in your application language (like TypeScript/JavaScript) instead of hand-writing SQL strings everywhere. It speeds up CRUD development, catches schema mistakes early, and prevents SQL injection, while complex analytics or ultra-tuned queries still occasionally benefit from raw SQL.",
        {
          headers: ["Approach", "Pros", "Cons / Watchouts"],
          rows: [
            ["ORM (e.g., Prisma)", "Auto-generated types, clean migrations, fast CRUD, injection-safe", "Extra abstraction; very complex analytical queries need raw SQL"],
            ["Raw SQL / Driver (pg)", "Full control over query plans, CTEs, window functions", "Manual type sync, repetitive boilerplate, easier to make typos"],
          ],
        }
      ),
      pq(
        2,
        "What is Prisma and how is it different from traditional ORMs like Sequelize or TypeORM?",
        "Traditional ORMs map database tables to runtime JavaScript classes (`ActiveRecord` / decorators) where entity objects track mutations dynamically. Prisma takes a schema-first approach: you define models in a declarative `schema.prisma` file, and Prisma generates a lightweight, strictly typed `PrismaClient` query builder tailored specifically to your database models—so even `select` and `include` return exact compile-time TypeScript types.",
        {
          headers: ["Feature", "Traditional ORM (TypeORM / Sequelize)", "Prisma ORM"],
          rows: [
            ["Model Definition", "Classes + decorators in TS/JS", "Declarative schema.prisma file"],
            ["Type Safety", "Breaks easily on partial selects or joins", "Exact auto-generated types for select & include"],
            ["Migrations", "Often manual or class-sync risky", "Declarative SQL migrations via Prisma Migrate"],
          ],
        }
      ),
      pq(
        3,
        "What are the four core tools in the Prisma ecosystem?",
        "Prisma consists of: Prisma Schema (`schema.prisma`, single source of truth for models, DB connection, and relations), Prisma Migrate (generates versioned SQL migration files from schema changes), Prisma Client (auto-generated, type-safe Node.js/TypeScript query builder), and Prisma Studio (visual browser GUI to inspect and edit database rows locally)."
      ),
      pq(
        4,
        "How do you install and initialize Prisma with PostgreSQL?",
        "Install `prisma` as a dev dependency (CLI for migrations & codegen) and `@prisma/client` as a runtime dependency, then run `npx prisma init`. This creates `prisma/schema.prisma` and a `.env` file holding `DATABASE_URL`.",
        `npm install prisma --save-dev
npm install @prisma/client
npx prisma init --datasource-provider postgresql

# Launch visual database explorer locally
npx prisma studio`
      ),
      pq(
        5,
        "How are datasource and generator blocks configured in schema.prisma?",
        "The `datasource` block defines the database provider (`postgresql`, `mysql`, `sqlite`, `mongodb`) and connection URL read from `.env`. The `generator client` block tells Prisma to emit the typed `PrismaClient` inside `node_modules` (or a custom directory) whenever you run `npx prisma generate`.",
        `// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}`
      ),
      pq(
        6,
        "How should DATABASE_URL be formatted for PostgreSQL?",
        "A PostgreSQL connection string follows `postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public`. Always keep `.env` out of Git (`.gitignore`), and append connection pool or SSL flags like `?sslmode=require` in production cloud environments.",
        `# .env
DATABASE_URL="postgresql://postgres:secret@localhost:5432/devprep_db?schema=public"`
      ),
      pq(
        7,
        "Why must you use a singleton PrismaClient in Node.js / Next.js development?",
        "Each `new PrismaClient()` allocates its own database connection pool. In frameworks with Hot Module Replacement (like Next.js dev mode), re-importing modules creates dozens of new `PrismaClient` instances until PostgreSQL throws `FATAL: too many connections`. Cache a single instance on `globalThis` outside production.",
        `// src/lib/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}`
      ),
      pq(
        8,
        "How do $connect() and $disconnect() manage database connections?",
        "Prisma connects lazily on the first query automatically, so you do not need to call `prisma.$connect()` before every request in an API server. In CLI scripts, cron jobs, or graceful shutdown handlers (`SIGTERM`), call `await prisma.$disconnect()` in a `finally` block so Node exits cleanly.",
        `async function runScript() {
  try {
    const count = await prisma.user.count();
    console.log("Users:", count);
  } finally {
    await prisma.$disconnect();
  }
}`
      ),
      pq(
        9,
        "When do you need to run npx prisma generate?",
        "`npx prisma generate` reads your `schema.prisma` and regenerates `@prisma/client` TypeScript types and runtime query engine metadata. Run it after editing `schema.prisma` (note: `migrate dev` and `db push` run it automatically), and during CI/Docker builds after `npm install` before compiling TypeScript."
      ),
      pq(
        10,
        "Practice: Create a health-check endpoint using Prisma and PostgreSQL.",
        "Task: Write a small Node/Express route handler that tests live DB connectivity with `SELECT 1` via `$queryRaw` and returns HTTP 200 `{ status: 'ok' }` or HTTP 503 on failure.",
        `// Practice Solution:
app.get("/health/db", async (_req, res) => {
  try {
    await prisma.$queryRaw\`SELECT 1\`;
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    res.status(503).json({ status: "error", message: "Database unreachable" });
  }
});`
      ),
    ]
  ),
  makePrismaTopic(
    2,
    "prisma-schema-data-modeling",
    "Prisma Schema & Data Modeling",
    "Beginner",
    ["schema", "models", "attributes", "enums", "indexes"],
    [
      pq(
        11,
        "What are the main scalar data types in schema.prisma?",
        "Prisma models map database columns cleanly into typed JavaScript/TypeScript values.",
        {
          headers: ["Prisma Type", "PostgreSQL Default", "TypeScript Type", "Best Used For"],
          rows: [
            ["Int", "INTEGER", "number", "Whole numbers, quantities, IDs"],
            ["BigInt", "BIGINT", "bigint", "Large counters or IDs"],
            ["Decimal", "DECIMAL(65,30)", "Prisma.Decimal", "Exact money & financial amounts"],
            ["Float", "DOUBLE PRECISION", "number", "Measurements & scores"],
            ["String", "TEXT", "string", "Names, emails, slugs, descriptions"],
            ["Boolean", "BOOLEAN", "boolean", "Flags like isActive, isVerified"],
            ["DateTime", "TIMESTAMP(3)", "Date", "Created/updated timestamps"],
            ["Json", "JSONB", "Prisma.JsonValue", "Flexible metadata objects"],
          ],
        }
      ),
      pq(
        12,
        "How do field attributes @id, @default(), @unique, and @updatedAt work?",
        "`@id` marks the primary key (`@default(autoincrement())`, `uuid()`, or `cuid()`). `@unique` adds a unique constraint and index. `@default(now())` fills the current timestamp on insert, while `@updatedAt` automatically updates that timestamp every time Prisma updates the row.",
        `model User {
  id        String   @id @default(cuid())
  email     String   @unique
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}`
      ),
      pq(
        13,
        "How do @map and @@map keep TypeScript camelCase while PostgreSQL stays snake_case?",
        "JavaScript teams prefer `firstName` and `UserProfile`, whereas PostgreSQL conventions prefer `first_name` and `user_profiles`. Use field-level `@map(\"column_name\")` and model-level `@@map(\"table_name\")` so both worlds stay clean without manual renaming.",
        `model UserProfile {
  id        Int      @id @default(autoincrement())
  firstName String   @map("first_name")
  createdAt DateTime @default(now()) @map("created_at")

  @@map("user_profiles")
}`
      ),
      pq(
        14,
        "How do native database type attributes (@db.*) refine PostgreSQL columns?",
        "Prisma's `String` maps to unlimited `TEXT` and `Decimal` maps to high precision by default. Use `@db.*` attributes (matching your `datasource` name `db`) to pick exact PostgreSQL column types like `@db.VarChar(120)`, `@db.Decimal(10, 2)`, or `@db.Uuid`.",
        `model Product {
  id    String  @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  sku   String  @unique @db.VarChar(40)
  price Decimal @db.Decimal(10, 2)
  notes String? @db.Text
}`
      ),
      pq(
        15,
        "How do you define and use enums in Prisma Schema?",
        "Enums restrict a field to an allowed set of constant strings—backed by a real PostgreSQL `ENUM` type and exported as a TypeScript enum/union via `@prisma/client`.",
        `enum OrderStatus {
  PENDING
  PAID
  SHIPPED
  CANCELLED
}

model Order {
  id     Int         @id @default(autoincrement())
  status OrderStatus @default(PENDING)
}`
      ),
      pq(
        16,
        "How do optional fields (?), lists ([]), and Json fields work?",
        "Append `?` to make a column nullable (`bio String?`). Append `[]` for scalar PostgreSQL arrays (`tags String[]`) or one-to-many relation lists. Use `Json` for PostgreSQL `JSONB` payloads where fields vary dynamically.",
        `model Article {
  id       Int      @id @default(autoincrement())
  title    String
  subtitle String?  // NULL allowed in PostgreSQL
  tags     String[] // PostgreSQL text[] array
  metadata Json?    // PostgreSQL JSONB
}`
      ),
      pq(
        17,
        "How do you define Composite Primary Keys (@@id) and Composite Unique constraints (@@unique)?",
        "Block attributes prefixed with `@@` apply to the entire model rather than a single field. Use `@@id([a, b])` for composite primary keys (great for junction tables) and `@@unique([tenantId, email])` when uniqueness spans multiple columns together.",
        `model TenantMember {
  tenantId Int
  userId   Int
  email    String
  role     String

  @@id([tenantId, userId])
  @@unique([tenantId, email])
}`
      ),
      pq(
        18,
        "How do you add single and composite Indexes (@@index) in schema.prisma?",
        "Prisma does NOT automatically index foreign keys in PostgreSQL! Add `@@index([userId])` or composite `@@index([status, createdAt(sort: Desc)])` to keep frequent `where` and `orderBy` queries fast.",
        `model Order {
  id        Int         @id @default(autoincrement())
  userId    Int
  status    OrderStatus @default(PENDING)
  createdAt DateTime    @default(now())

  @@index([userId])
  @@index([status, createdAt(sort: Desc)])
}`
      ),
      pq(
        19,
        "How does npx prisma db pull (Introspection) work for an existing database?",
        "If you already have a PostgreSQL database with existing tables, run `npx prisma db pull` to inspect the live database and auto-generate matching `model` definitions inside `schema.prisma`, then run `npx prisma generate` to get your typed Prisma Client right away."
      ),
      pq(
        20,
        "Practice: Design a clean E-Commerce Prisma schema with User, Product, and Order.",
        "Task: Model `User` (mapped to `users`), `Product` (exact `Decimal(10, 2)` price and unique `sku`), and `Order` (using an `OrderStatus` enum and composite index on `[userId, createdAt]`).",
        `// Practice Solution:
enum OrderStatus {
  PENDING
  PAID
  CANCELLED
}

model User {
  id        Int      @id @default(autoincrement())
  name      String   @db.VarChar(100)
  email     String   @unique @db.VarChar(120)
  orders    Order[]
  createdAt DateTime @default(now()) @map("created_at")

  @@map("users")
}

model Product {
  id    Int     @id @default(autoincrement())
  sku   String  @unique @db.VarChar(40)
  title String  @db.VarChar(150)
  price Decimal @db.Decimal(10, 2)
  stock Int     @default(0)

  @@map("products")
}

model Order {
  id        Int         @id @default(autoincrement())
  userId    Int         @map("user_id")
  status    OrderStatus @default(PENDING)
  total     Decimal     @db.Decimal(10, 2)
  createdAt DateTime    @default(now()) @map("created_at")
  user      User        @relation(fields: [userId], references: [id])

  @@index([userId, createdAt(sort: Desc)])
  @@map("orders")
}`
      ),
    ]
  ),
];
