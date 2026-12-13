export function makeTopicHelpers(subjectId, baseTags) {
  function q(num, question, answer, codeOrTable, tableArg) {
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

  function makeTopic(num, slug, title, difficulty, tags, questions) {
    return {
      id: `${subjectId}-${String(num).padStart(2, "0")}-${slug}`,
      subjectId,
      title: `${num}. ${title}`,
      difficulty,
      readTime: "5 min",
      tags: [...baseTags, ...tags],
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

  return { q, makeTopic };
}
