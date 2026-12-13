export function tq(num, question, answer, codeOrTable, tableArg) {
  const code = typeof codeOrTable === "string" ? codeOrTable : undefined;
  const table = typeof codeOrTable === "object" && codeOrTable?.headers ? codeOrTable : tableArg;
  return {
    num,
    question,
    answer,
    ...(code ? { code } : {}),
    ...(table ? { table } : {}),
  };
}

export function makeTsTopic(num, slug, title, difficulty, tags, questions) {
  return {
    id: `ts-${String(num).padStart(2, "0")}-${slug}`,
    subjectId: "typescript",
    title: `${num}. ${title}`,
    difficulty,
    readTime: "5 min",
    tags: ["typescript", "types", ...tags],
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
