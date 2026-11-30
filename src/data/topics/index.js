import { authenticationTopics } from "./authentication";
import { expressTopics } from "./express";
import { javascriptTopics } from "./javascript";
import { mongodbTopics } from "./mongodb";
import { nodejsTopics } from "./nodejs";
import { reactTopics } from "./react";

export const ALL_TOPICS = [
  ...javascriptTopics,
  ...reactTopics,
  ...nodejsTopics,
  ...expressTopics,
  ...mongodbTopics,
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
