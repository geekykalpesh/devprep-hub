import { mongoPart1FundamentalsCrud } from "./mongodb/part1-fundamentals-crud.js";
import { mongoPart2QueriesModeling } from "./mongodb/part2-queries-modeling.js";
import { mongoPart3AggregationIndexing } from "./mongodb/part3-aggregation-indexing.js";
import { mongoPart4TransactionsScalingMongoose } from "./mongodb/part4-transactions-scaling-mongoose.js";

export const mongodbTopics = [
  ...mongoPart1FundamentalsCrud,
  ...mongoPart2QueriesModeling,
  ...mongoPart3AggregationIndexing,
  ...mongoPart4TransactionsScalingMongoose,
];
