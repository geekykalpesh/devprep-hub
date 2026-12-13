import { prismaPart1SetupSchema } from "./prisma/part1-setup-schema.js";
import { prismaPart2RelationsMigrations } from "./prisma/part2-relations-migrations.js";
import { prismaPart3CrudFilteringAgg } from "./prisma/part3-crud-filtering-agg.js";
import { prismaPart4TransactionsRawPerf } from "./prisma/part4-transactions-raw-perf.js";

export const prismaTopics = [
  ...prismaPart1SetupSchema,
  ...prismaPart2RelationsMigrations,
  ...prismaPart3CrudFilteringAgg,
  ...prismaPart4TransactionsRawPerf,
];
