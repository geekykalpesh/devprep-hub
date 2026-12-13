import { authenticationTopics } from "./authentication";
import { dbmsTopics } from "./dbms";
import { expressTopics } from "./express";
import { javascriptTopics } from "./javascript";
import { mongodbTopics } from "./mongodb";
import { nodejsTopics } from "./nodejs";
import { prismaTopics } from "./prisma";
import { reactTopics } from "./react";
import { reactNativeTopics } from "./react-native";
import { redisRealtimeTopics } from "./redis-realtime";
import { restApiTopics } from "./rest-api";
import { sqlTopics } from "./sql";
import { typescriptTopics } from "./typescript";

export const ALL_TOPICS = [
  ...javascriptTopics,
  ...typescriptTopics,
  ...reactTopics,
  ...reactNativeTopics,
  ...nodejsTopics,
  ...expressTopics,
  ...restApiTopics,
  ...authenticationTopics,
  ...redisRealtimeTopics,
  ...dbmsTopics,
  ...mongodbTopics,
  ...sqlTopics,
  ...prismaTopics,
];

export const ALL_QUESTIONS = ALL_TOPICS.flatMap((topic) =>
  (topic.interviewQuestions || []).map((q, idx) => ({
    key: `${topic.id}::${idx}`,
    topicId: topic.id,
    topicTitle: topic.title,
    subjectId: topic.subjectId,
    difficulty: q.difficulty,
    question: q.question,
    answer: q.answer,
  }))
);
