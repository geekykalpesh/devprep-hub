export function pq(num, question, answer, codeOrTable, tableArg) {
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

export function makePrismaTopic(num, slug, title, difficulty, tags, questions) {
  return {
    id: `prisma-${String(num).padStart(2, "0")}-${slug}`,
    subjectId: "prisma",
    title: `${num}. ${title}`,
    difficulty,
    readTime: "5 min",
    tags: ["prisma", "orm", "postgresql", ...tags],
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
