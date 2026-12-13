import { sqlPart1BasicsTablesDml } from "./sql/part1-basics-tables-dml.js";
import { sqlPart2SelectAggregatesJoins } from "./sql/part2-select-aggregates-joins.js";
import { sqlPart3FunctionsSubqueriesWindows } from "./sql/part3-functions-subqueries-windows.js";
import { sqlPart4PerfTransactionsInterview } from "./sql/part4-perf-transactions-interview.js";

export const sqlTopics = [
  ...sqlPart1BasicsTablesDml,
  ...sqlPart2SelectAggregatesJoins,
  ...sqlPart3FunctionsSubqueriesWindows,
  ...sqlPart4PerfTransactionsInterview,
];
