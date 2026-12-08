import { sqlModule01Fundamentals } from "./sql/01-fundamentals.js";
import { sqlModule02FilteringFunctions } from "./sql/02-filtering-functions.js";
import { sqlModule03Joins } from "./sql/03-joins.js";
import { sqlModule04ConstraintsTables } from "./sql/04-constraints-tables.js";
import { sqlModule05SubqueriesCte } from "./sql/05-subqueries-cte.js";
import { sqlModule06WindowFunctions } from "./sql/06-window-functions.js";
import { sqlModule07DatabaseDesign } from "./sql/07-database-design.js";
import { sqlModule08DatabaseObjects } from "./sql/08-database-objects.js";
import { sqlModule09Transactions } from "./sql/09-transactions.js";
import { sqlModule10AdvancedPostgresql } from "./sql/10-advanced-postgresql.js";
import { sqlModule11Performance } from "./sql/11-performance.js";
import { sqlModule12InterviewPractice } from "./sql/12-interview-practice.js";

export const sqlTopics = [
  ...sqlModule01Fundamentals,
  ...sqlModule02FilteringFunctions,
  ...sqlModule03Joins,
  ...sqlModule04ConstraintsTables,
  ...sqlModule05SubqueriesCte,
  ...sqlModule06WindowFunctions,
  ...sqlModule07DatabaseDesign,
  ...sqlModule08DatabaseObjects,
  ...sqlModule09Transactions,
  ...sqlModule10AdvancedPostgresql,
  ...sqlModule11Performance,
  ...sqlModule12InterviewPractice,
];
