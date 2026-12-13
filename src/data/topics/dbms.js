import { dbmsPart1FundamentalsModeling } from "./dbms/part1-fundamentals-modeling.js";
import { dbmsPart2KeysNormalization } from "./dbms/part2-keys-normalization.js";
import { dbmsPart3StorageTransactions } from "./dbms/part3-storage-transactions.js";
import { dbmsPart4ConcurrencyDistributed } from "./dbms/part4-concurrency-distributed.js";

export const dbmsTopics = [
  ...dbmsPart1FundamentalsModeling,
  ...dbmsPart2KeysNormalization,
  ...dbmsPart3StorageTransactions,
  ...dbmsPart4ConcurrencyDistributed,
];
