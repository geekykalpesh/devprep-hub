export function q(num, question, answer) {
  return { num, question, answer };
}

export function makeJsTopic(num, slug, title, difficulty, tags, questions) {
  return {
    id: `js-${String(num).padStart(2, "0")}-${slug}`,
    subjectId: "javascript",
    title: `${num}. ${title}`,
    difficulty,
    readTime: "5 min",
    tags,
    simpleAnalogy: "",
    interviewPitch: "",
    questions,
    interviewQuestions: questions.map((item) => ({
      difficulty,
      category: title,
      question: `${item.num}. ${item.question}`,
      answer: item.answer,
    })),
  };
}
