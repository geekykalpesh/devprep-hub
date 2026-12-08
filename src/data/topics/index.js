import { authenticationTopics } from "./authentication";
import { expressTopics } from "./express";
import { javascriptTopics } from "./javascript";
import { mongodbTopics } from "./mongodb";
import { nodejsTopics } from "./nodejs";
import { reactTopics } from "./react";
import { reactNativeTopics } from "./react-native";
import { sqlTopics } from "./sql";

export const ALL_TOPICS = [
  ...javascriptTopics,
  ...reactTopics,
  ...reactNativeTopics,
  ...nodejsTopics,
  ...expressTopics,
  ...mongodbTopics,
  ...sqlTopics,
  ...authenticationTopics,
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
