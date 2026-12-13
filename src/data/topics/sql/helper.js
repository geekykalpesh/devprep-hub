export function sq(num, question, answer, codeOrTable, tableArg) {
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

export function makeSqlTopic(num, slug, title, difficulty, tags, questions) {
  return {
    id: `sql-${String(num).padStart(2, "0")}-${slug}`,
    subjectId: "sql",
    title: `${num}. ${title}`,
    difficulty,
    readTime: "5 min",
    tags: ["sql", "postgresql", ...tags],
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
