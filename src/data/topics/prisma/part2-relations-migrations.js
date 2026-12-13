import { makePrismaTopic, pq } from "./helper.js";

export const prismaPart2RelationsMigrations = [
  makePrismaTopic(
    3,
    "relations-in-prisma",
    "Relations in Prisma",
    "Beginner",
    ["relations", "foreign-keys", "one-to-many", "many-to-many"],
    [
      pq(
        21,
        "How does @relation work in Prisma Schema?",
        "A relation connects two models via relation fields on both sides in `schema.prisma`, while only one side stores the physical foreign-key scalar column in SQL (`@relation(fields: [fkCol], references: [pkCol])`). The relation field itself does NOT create a database column—it powers nested reads and writes in Prisma Client."
      ),
      pq(
        22,
        "How do you define a One-to-Many (1:N) relation in Prisma?",
        "Put the list relation (`posts Post[]`) on the 'One' side (`User`) and both the foreign key scalar (`authorId Int`) plus `@relation(fields: [authorId], references: [id])` on the 'Many' side (`Post`). Always add `@@index([authorId])` in PostgreSQL for fast joins and deletes.",
        `model User {
  id    Int    @id @default(autoincrement())
  name  String
  posts Post[]
}

model Post {
  id       Int    @id @default(autoincrement())
  title    String
  authorId Int
  author   User   @relation(fields: [authorId], references: [id])

  @@index([authorId])
}`
      ),
      pq(
        23,
        "How do you define a One-to-One (1:1) relation in Prisma?",
        "Place the foreign key scalar on the dependent model and mark that foreign-key field as `@unique` so at most one child record can point to any parent record.",
        `model User {
  id      Int      @id @default(autoincrement())
  email   String   @unique
  profile Profile?
}

model Profile {
  id     Int    @id @default(autoincrement())
  bio    String
  userId Int    @unique
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
}`
      ),
      pq(
        24,
        "What is the difference between Implicit and Explicit Many-to-Many (M:N) relations?",
        "Implicit M:N uses two array fields (`Post.tags Tag[]` and `Tag.posts Post[]`) and lets Prisma manage a hidden join table silently. Explicit M:N defines a visible junction model (e.g., `OrderItem` with `quantity` and `unitPrice`) when you need extra metadata or timestamps on the link itself—recommended in most production schemas.",
        {
          headers: ["Feature", "Implicit M:N", "Explicit M:N (Junction Model)"],
          rows: [
            ["Schema Complexity", "Very short (no join model)", "Defines explicit join model"],
            ["Extra Link Columns?", "No (only A_id + B_id)", "Yes (quantity, role, enrolledAt)"],
            ["Querying Convenience", "Direct nested connect/create", "Standard 1:N + 1:N queries through junction"],
            ["When to Choose", "Simple tags/labels with zero metadata", "Orders-Products, Users-Teams, Students-Courses"],
          ],
        },
        `// Explicit M:N Junction Model
model OrderItem {
  orderId   Int
  productId Int
  quantity  Int     @default(1)
  unitPrice Decimal @db.Decimal(10, 2)

  order     Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product   Product @relation(fields: [productId], references: [id])

  @@id([orderId, productId])
}`
      ),
      pq(
        25,
        "How do you model a Self-Relation (tree or manager hierarchy) in Prisma?",
        "A self-relation connects a model back to itself using a named `@relation(\"Name\")` so Prisma knows which two fields form the pair—useful for `Employee -> Manager` or nested `Category -> Subcategories`.",
        `model Category {
  id       Int        @id @default(autoincrement())
  name     String
  parentId Int?
  parent   Category?  @relation("CategoryTree", fields: [parentId], references: [id])
  children Category[] @relation("CategoryTree")
}`
      ),
      pq(
        26,
        "How do you handle Multiple Relations between the exact same two models?",
        "If `User` has both `sentMessages` and `receivedMessages` pointing to `Message`, Prisma requires distinct string names inside `@relation(\"SentMessages\")` and `@relation(\"ReceivedMessages\")` to disambiguate the pairs.",
        `model User {
  id               Int       @id @default(autoincrement())
  sentMessages     Message[] @relation("SentMessages")
  receivedMessages Message[] @relation("ReceivedMessages")
}

model Message {
  id         Int  @id @default(autoincrement())
  senderId   Int
  receiverId Int
  sender     User @relation("SentMessages", fields: [senderId], references: [id])
  receiver   User @relation("ReceivedMessages", fields: [receiverId], references: [id])
}`
      ),
      pq(
        27,
        "What Referential Actions (onDelete / onUpdate) does Prisma support?",
        "`onDelete` defines what PostgreSQL does when a referenced parent record is deleted: `Cascade` deletes dependent children automatically, `SetNull` keeps children with FK set to `NULL` (FK field must be optional `?`), `Restrict` throws an error if children exist, and `NoAction` defers check until constraint evaluation.",
        `model Comment {
  id     Int   @id @default(autoincrement())
  postId Int
  userId Int?
  post   Post  @relation(fields: [postId], references: [id], onDelete: Cascade)
  user   User? @relation(fields: [userId], references: [id], onDelete: SetNull)
}`
      ),
      pq(
        28,
        "What happens if you omit one side of a relation in schema.prisma?",
        "Prisma requires relation fields on BOTH models in `schema.prisma` (even if one side is only a back-reference array like `orders Order[]`) because Prisma's schema formatter and query engine validate symmetric bidirectional links. Running `npx prisma format` often auto-adds missing back-relations for you."
      ),
      pq(
        29,
        "How do polymorphic-style designs work in Prisma (since Prisma has no native union FK)?",
        "SQL foreign keys can only reference one table at a time. In Prisma, model polymorphic associations cleanly either via nullable optional foreign keys (`postId Int?`, `videoId Int?`) on a `Comment` model (ensuring referential integrity at the DB level) or separate junction tables per entity type."
      ),
      pq(
        30,
        "Practice: Model a Courses & Students M:N schema tracking enrollment date and score.",
        "Task: Write `Student`, `Course`, and `Enrollment` models using `onDelete: Cascade` and a composite primary key.",
        `// Practice Solution:
model Student {
  id          Int          @id @default(autoincrement())
  fullName    String
  enrollments Enrollment[]
}

model Course {
  id          Int          @id @default(autoincrement())
  title       String
  enrollments Enrollment[]
}

model Enrollment {
  studentId  Int
  courseId   Int
  enrolledAt DateTime @default(now())
  score      Int?

  student    Student  @relation(fields: [studentId], references: [id], onDelete: Cascade)
  course     Course   @relation(fields: [courseId], references: [id], onDelete: Cascade)

  @@id([studentId, courseId])
  @@index([courseId])
}`
      ),
    ]
  ),
  makePrismaTopic(
    4,
    "prisma-migrate-workflows",
    "Prisma Migrate & Schema Workflows",
    "Intermediate",
    ["migrations", "migrate-dev", "migrate-deploy", "db-push", "seeding"],
    [
      pq(
        31,
        "How does Prisma Migrate work internally (`_prisma_migrations` table)?",
        "Prisma Migrate compares your `schema.prisma` against your migration history inside `prisma/migrations/`. Each migration gets a timestamped folder with a SQL `migration.sql` file plus a SHA-256 checksum recorded in the `_prisma_migrations` table inside PostgreSQL so Prisma knows exactly which migrations have already run."
      ),
      pq(
        32,
        "How do you create and apply a migration during local development?",
        "Edit `schema.prisma`, then run `npx prisma migrate dev --name add_user_role`. Prisma generates the SQL migration file, executes it against your dev database, records it in `_prisma_migrations`, and re-runs `prisma generate` automatically.",
        `npx prisma migrate dev --name add_orders_table`
      ),
      pq(
        33,
        "What is the difference between `prisma migrate dev` and `prisma migrate deploy`?",
        "Never run `migrate dev` in production! `migrate dev` is interactive, uses a shadow database, and may ask to reset your database if drift exists. In staging/production CI/CD pipelines, always run `npx prisma migrate deploy`, which strictly applies pending committed migration files in order without prompting or resetting.",
        {
          headers: ["Aspect", "prisma migrate dev", "prisma migrate deploy", "prisma db push"],
          rows: [
            ["Environment", "Local development only", "Staging & Production CI/CD", "Rapid prototyping / small dev DBs"],
            ["Creates SQL Files?", "Yes (prisma/migrations/)", "No (runs existing SQL files)", "No migration files"],
            ["Shadow DB Needed?", "Yes", "No", "No"],
            ["Can Auto-Reset Data?", "May prompt on drift", "Never resets DB", "Warns on destructive drops"],
          ],
        }
      ),
      pq(
        34,
        "When should you use `npx prisma db push` instead of `migrate dev`?",
        "Use `prisma db push` when prototyping early schemas locally (or with MongoDB, which doesn't use SQL migrations) and you don't want dozens of tiny migration files yet. Once a project reaches production or team collaboration, switch to `prisma migrate dev` so every change has a reviewable SQL history."
      ),
      pq(
        35,
        "What is Migration Drift and how do you fix it safely?",
        "Migration Drift happens when the live database structure no longer matches `prisma/migrations/` (for example, someone edited a column manually in pgAdmin or modified an already-applied `migration.sql` file). Locally you can run `npx prisma migrate reset` (wipes data and replays migrations); in production never edit applied migrations—create a new corrective migration (`npx prisma migrate dev --create-only`) or mark status with `prisma migrate resolve`."
      ),
      pq(
        36,
        "How do you customize a Prisma migration (e.g., PostgreSQL partial index or CHECK constraint)?",
        "Prisma Schema doesn't natively express PostgreSQL partial indexes (`WHERE status = 'PENDING'`) or complex `CHECK` constraints yet. Pass `--create-only` to generate the folder first, append your custom SQL at the bottom of `migration.sql`, and then apply it with `prisma migrate dev`.",
        `npx prisma migrate dev --create-only --name add_pending_order_partial_index

# Edit prisma/migrations/.../migration.sql to append custom PostgreSQL SQL:
# CREATE INDEX idx_orders_pending ON "orders"("created_at") WHERE "status" = 'PENDING';

npx prisma migrate dev`
      ),
      pq(
        37,
        "How do you configure and run database seeding with `npx prisma db seed`?",
        "Configure the `" + 'prisma' + "` `" + 'seed' + "` script in `package.json` and use `upsert` inside your seed script so running it multiple times is idempotent and never crashes on duplicate records.",
        `// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  await prisma.user.upsert({
    where: { email: "admin@devprep.dev" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@devprep.dev",
    },
  });
}

main()
  .finally(async () => prisma.$disconnect());`
      ),
      pq(
        38,
        "What is the Shadow Database in Prisma Migrate?",
        "During `migrate dev`, Prisma creates a temporary empty Shadow Database to replay existing migrations from scratch and detect schema drift before generating the next SQL diff. Because managed cloud DB users sometimes lack `CREATEDB` permissions, only run `migrate dev` locally (not against shared staging/prod databases)."
      ),
      pq(
        39,
        "How do you apply zero-downtime schema changes with Prisma (Expand & Contract)?",
        "In production, dropping or renaming a column breaks running app instances mid-deploy. Follow Expand & Contract: 1) Add the new column as nullable alongside the old one (`migrate deploy`), 2) Deploy app code that writes to both and backfills old rows, 3) Once traffic switches cleanly, drop the legacy column in a follow-up migration."
      ),
      pq(
        40,
        "Practice: Write the CI/CD deployment commands for a Node + Prisma Docker app.",
        "Task: List the exact ordered commands to build Prisma Client and apply pending production migrations safely before booting the Node server.",
        `# Practice Solution (build & release steps):
# 1. Install deps & generate Prisma Client during image build:
npm ci
npx prisma generate
npm run build

# 2. Before starting new app containers (pre-deploy step):
npx prisma migrate deploy
node dist/server.js`
      ),
    ]
  ),
];
