import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  Eye,
  EyeOff,
  Lightbulb,
  Mic,
} from "lucide-react";
import { Fragment, useState } from "react";
import { SUBJECTS } from "../data/curriculum";
import { CodeBlock } from "./CodeBlock";
import { MediaSlot } from "./MediaSlot";
import { PitchCoach, TopicJumpBar, TopicNotes } from "./TopicExtras";
import { TopicVisualizer } from "./Visualizers";

function JsTopicProse({
  topic,
  subject,
  prevTopic,
  nextTopic,
  isCompleted,
  isBookmarked,
  note,
  onSaveNote,
  onToggleCompleted,
  onToggleBookmark,
  onSelectTopic,
}) {
  const jumpItems = (topic.questions || []).map((item, idx) => {
    const num = typeof item === "object" && item.num ? item.num : idx + 1;
    const question = typeof item === "string" ? item : item.question;
    return { id: `q-${num}-${idx}`, label: `${num}. ${question}` };
  });
  return (
    <article className="max-w-3xl mx-auto space-y-6 animate-fade-in-up text-black dark:text-white">
      {/* Minimal Header Metadata & Actions */}
      <header className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-black/15 dark:border-white/20 text-xs text-black/70 dark:text-white/75">
        <p>
          <span className="font-semibold text-black dark:text-white">{subject?.name}</span> ·{" "}
          {topic.difficulty}
        </p>
        <p className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onToggleBookmark(topic.id)}
            className={`cursor-pointer font-medium transition-colors ${
              isBookmarked ? "font-bold text-black dark:text-white underline" : "hover:text-black dark:hover:text-white"
            }`}
          >
            {isBookmarked ? "★ Bookmarked" : "☆ Bookmark"}
          </button>
          <button
            type="button"
            onClick={() => onToggleCompleted(topic.id)}
            className="cursor-pointer font-semibold text-black dark:text-white hover:underline"
          >
            {isCompleted ? "✓ Completed" : "Mark Completed"}
          </button>
        </p>
      </header>

      <h1 className="text-3xl font-extrabold tracking-tight text-black dark:text-white">
        {topic.title}
      </h1>

      <TopicJumpBar items={jumpItems} />

      {/* Questions / Q&A — Plain monochrome paragraphs with optional table and code example */}
      <section className="space-y-5 leading-relaxed">
        {(topic.questions || []).map((item, idx) => {
          const num = typeof item === "object" && item.num ? item.num : idx + 1;
          const question = typeof item === "string" ? item : item.question;
          const answer = typeof item === "string" ? "" : item.answer;
          const table = typeof item === "string" ? null : item.table;
          const code = typeof item === "string" ? "" : item.code;
          return (
            <Fragment key={idx}>
              <p
                id={`q-${num}-${idx}`}
                className="scroll-mt-20 text-[16px] leading-7 text-black dark:text-white space-y-1.5"
              >
                <strong className="block text-[17px] font-bold tracking-tight text-black dark:text-white">
                  {num}. {question}
                </strong>
                {answer && <span className="block mt-1">{answer}</span>}
              </p>
              {table && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse border border-black/20 dark:border-white/25">
                    <thead>
                      <tr className="bg-black/5 dark:bg-white/10">
                        {table.headers.map((header) => (
                          <th
                            key={header}
                            className="px-3.5 py-2 font-semibold text-black dark:text-white border-b border-black/20 dark:border-white/25"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {table.rows.map((row, rowIdx) => (
                        <tr key={rowIdx} className="border-t border-black/15 dark:border-white/20">
                          {row.map((cell, cellIdx) => (
                            <td
                              key={cellIdx}
                              className={`px-3.5 py-2 text-black dark:text-white ${
                                cellIdx === 0 ? "font-semibold" : ""
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {code && (
                <CodeBlock
                  title={
                    topic.subjectId === "sql"
                      ? "SQL Query"
                      : topic.subjectId === "dbms"
                        ? "SQL / Schema Example"
                        : topic.subjectId === "prisma"
                          ? "Prisma Example"
                          : topic.subjectId === "mongodb"
                            ? "MongoDB Query"
                            : topic.subjectId === "typescript"
                              ? "TypeScript Example"
                              : topic.subjectId === "nodejs"
                                ? "Node.js Example"
                                : topic.subjectId === "express"
                                  ? "Express Example"
                                  : topic.subjectId === "rest-api"
                                    ? "HTTP / REST Example"
                                    : topic.subjectId === "authentication"
                                      ? "Auth / Security Example"
                                      : topic.subjectId === "redis-realtime"
                                        ? "Redis / Real-Time Example"
                                        : "Example"
                  }
                  language={
                    topic.subjectId === "sql" || topic.subjectId === "dbms"
                      ? "sql"
                      : topic.subjectId === "prisma"
                        ? "prisma"
                        : topic.subjectId === "react"
                          ? "jsx"
                          : topic.subjectId === "typescript"
                            ? "typescript"
                            : "javascript"
                  }
                  code={code}
                />
              )}
            </Fragment>
          );
        })}
      </section>

      <TopicNotes topicId={topic.id} initialNote={note} onSaveNote={onSaveNote} />

      {/* Simple Prev / Next Text Links */}
      <nav className="pt-5 border-t border-black/15 dark:border-white/20 flex items-center justify-between gap-4 text-sm">
        {prevTopic ? (
          <button
            type="button"
            onClick={() => onSelectTopic(prevTopic.id)}
            className="text-left text-black dark:text-white hover:underline cursor-pointer flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{prevTopic.title}</span>
          </button>
        ) : (
          <span />
        )}
        {nextTopic && (
          <button
            type="button"
            onClick={() => onSelectTopic(nextTopic.id)}
            className="text-right text-black dark:text-white hover:underline cursor-pointer flex items-center gap-1.5"
          >
            <span>{nextTopic.title}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        )}
      </nav>
    </article>
  );
}

export function TopicReader({
  topic,
  prevTopic,
  nextTopic,
  isCompleted,
  isBookmarked,
  note = "",
  onSaveNote,
  onToggleCompleted,
  onToggleBookmark,
  onSelectTopic,
}) {
  const [activeTab, setActiveTab] = useState("all");
  const [quizMode, setQuizMode] = useState(false);
  const [questionOverrides, setQuestionOverrides] = useState({});
  const [openPracticeSolutions, setOpenPracticeSolutions] = useState({});
  const [userQueries, setUserQueries] = useState({});
  const subject = SUBJECTS.find((s) => s.id === topic.subjectId);

  if (topic.questions?.length > 0) {
    return (
      <JsTopicProse
        topic={topic}
        subject={subject}
        prevTopic={prevTopic}
        nextTopic={nextTopic}
        isCompleted={isCompleted}
        isBookmarked={isBookmarked}
        note={note}
        onSaveNote={onSaveNote}
        onToggleCompleted={onToggleCompleted}
        onToggleBookmark={onToggleBookmark}
        onSelectTopic={onSelectTopic}
      />
    );
  }

  const hasPractice = Boolean(topic.practiceQuestions?.length > 0);
  const hasInterview = Boolean(topic.interviewPitch || topic.interviewQuestions?.length > 0);

  const toggleQ = (idx) => {
    setQuestionOverrides((prev) => {
      const current = prev[idx] ?? !quizMode;
      return { ...prev, [idx]: !current };
    });
  };

  const toggleQuizMode = () => {
    setQuizMode((prev) => !prev);
    setQuestionOverrides({});
  };

  const togglePracticeSolution = (idx) => {
    setOpenPracticeSolutions((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const showTheory = activeTab === "all" || activeTab === "theory";
  const showPractice = hasPractice && (activeTab === "all" || activeTab === "practice");
  const showInterview = hasInterview && (activeTab === "all" || activeTab === "interview");

  const tabs = [
    { id: "all", label: "All Sections" },
    { id: "theory", label: "1. Theory" },
    ...(hasPractice ? [{ id: "practice", label: "2. Practice Questions" }] : []),
    ...(hasInterview
      ? [{ id: "interview", label: `${hasPractice ? "3" : "2"}. Interview Preparation` }]
      : []),
  ];

  return (
    <article key={topic.id} className="max-w-4xl mx-auto space-y-7 animate-fade-in-up text-black dark:text-white">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/15 dark:border-white/20">
        <div className="flex flex-wrap items-center gap-2 text-xs text-black/65 dark:text-white/70">
          <span className="font-semibold text-black dark:text-white">{subject?.name}</span>
          {topic.module && (
            <>
              <span>/</span>
              <span className="font-medium text-black dark:text-white">{topic.module}</span>
            </>
          )}
          <span>/</span>
          <span className="text-black dark:text-white font-medium">{topic.title}</span>
          <span className="px-2 py-0.5 rounded-full bg-white dark:bg-black border border-black/20 dark:border-white/25 font-medium text-black dark:text-white">
            {topic.difficulty}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {topic.readTime}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleBookmark(topic.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
              isBookmarked
                ? "bg-black text-white dark:bg-white dark:text-black border-transparent"
                : "bg-white dark:bg-black text-black dark:text-white border-black/20 dark:border-white/25 hover:border-black dark:hover:border-white"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {isBookmarked ? "Bookmarked" : "Bookmark"}
          </button>

          <button
            type="button"
            onClick={() => onToggleCompleted(topic.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
              isCompleted
                ? "bg-white dark:bg-black text-black dark:text-white border-black dark:border-white"
                : "bg-black dark:bg-white text-white dark:text-black border-transparent hover:opacity-85"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isCompleted ? "Completed" : "Mark Completed"}
          </button>
        </div>
      </div>

      {/* Title & Core Definition */}
      <header className="space-y-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-black dark:text-white">{topic.title}</h1>
        <p className="text-base text-black/85 dark:text-white leading-relaxed">
          {topic.definition}
        </p>
        <p className="text-sm text-black/70 dark:text-white/75">
          <strong className="text-black dark:text-white">Why it matters:</strong>{" "}
          {topic.whyItMatters}
        </p>
      </header>

      {/* Section Tabs (1. Theory, 2. Practice Questions if present, 3. Interview Preparation) */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                isActive
                  ? "bg-black dark:bg-white text-white dark:text-black border-transparent"
                  : "bg-white dark:bg-black text-black dark:text-white border-black/20 dark:border-white/25 hover:border-black dark:hover:border-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 1. THEORY */}
      {showTheory && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 border-b border-black/15 dark:border-white/20 pb-2">
            <BookOpen className="w-5 h-5 text-black dark:text-white" />
            <h2 className="text-xl font-bold tracking-tight text-black dark:text-white">1. Theory</h2>
          </div>

          {/* Memory Hook: Simple Analogy */}
          {topic.simpleAnalogy && (
            <section className="rounded-2xl p-5 border border-black/20 dark:border-white/25 bg-black/5 dark:bg-white/5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black dark:text-white mb-1.5">
                <Lightbulb className="w-4 h-4" />
                <span>Simple Analogy (Remember Forever)</span>
              </div>
              <p className="text-sm sm:text-base text-black dark:text-white leading-relaxed">
                {topic.simpleAnalogy}
              </p>
            </section>
          )}

          {/* Interactive Visualizer (when available) */}
          {topic.visualizer && <TopicVisualizer type={topic.visualizer} />}

          {/* Lazy-loaded Images / Videos (when present) */}
          <MediaSlot media={topic.media} />

          {/* Visual Step-by-Step Flow */}
          {topic.flowSteps?.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-lg font-bold text-black dark:text-white">How It Works (Step-by-Step Flow)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {topic.flowSteps.map((step, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl border border-black/15 dark:border-white/20 bg-white dark:bg-black text-black dark:text-white text-xs sm:text-sm font-medium flex items-start gap-2.5"
                  >
                    <span className="w-5 h-5 rounded-full bg-black text-white dark:bg-white dark:text-black grid place-items-center text-[11px] font-bold shrink-0">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Practical Code Example + Walkthrough */}
          {topic.codeExample && (
            <section className="space-y-3">
              <h3 className="text-lg font-bold text-black dark:text-white">
                {topic.subjectId === "sql" ? "Practical with Commands" : "Practical Code Example"}
              </h3>
              <CodeBlock
                title={topic.codeExample.title}
                language={topic.codeExample.language}
                code={topic.codeExample.code}
              />
              {topic.expectedOutput && (
                <CodeBlock
                  title="Expected Output"
                  language="text"
                  code={topic.expectedOutput}
                />
              )}
              {topic.codeWalkthrough?.length > 0 && (
                <ul className="space-y-1.5 pl-4 list-disc text-sm text-black/80 dark:text-white">
                  {topic.codeWalkthrough.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              )}
              {topic.practicalUseCases?.length > 0 && (
                <div className="rounded-xl p-4 border border-black/20 dark:border-white/25 bg-black/5 dark:bg-white/5 space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-black dark:text-white">
                    Practical Use Cases
                  </div>
                  <ul className="space-y-1 pl-4 list-disc text-sm text-black/80 dark:text-white">
                    {topic.practicalUseCases.map((uc, idx) => (
                      <li key={idx}>{uc}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* Common Mistakes */}
          {topic.commonMistakes?.length > 0 && (
            <section className="rounded-2xl p-5 border border-black/20 dark:border-white/25 bg-black/5 dark:bg-white/5 space-y-2.5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-black dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Common Mistakes to Avoid
              </h3>
              <ul className="space-y-1.5 pl-4 list-disc text-sm text-black/80 dark:text-white">
                {topic.commonMistakes.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* 2. PRACTICE QUESTIONS (Shown only if present for the topic) */}
      {showPractice && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-black/15 dark:border-white/20 pb-2">
            <Code2 className="w-5 h-5 text-black dark:text-white" />
            <h2 className="text-xl font-bold tracking-tight text-black dark:text-white">
              {topic.subjectId === "sql"
                ? "2. Practice Questions (Write Your Query & Check)"
                : "2. Practice Questions (Write Code & Check)"}
            </h2>
          </div>
          <div className="space-y-3">
            {topic.practiceQuestions.map((pq, idx) => {
              const isSolutionOpen = Boolean(openPracticeSolutions[idx]);
              const queryKey = `${topic.id}::${idx}`;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-black/15 dark:border-white/20 bg-white dark:bg-black p-4 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full border border-black/20 dark:border-white/25 text-black dark:text-white">
                      {pq.difficulty}
                    </span>
                    <span className="font-medium text-sm text-black dark:text-white">{pq.question}</span>
                  </div>
                  <textarea
                    value={userQueries[queryKey] || ""}
                    onChange={(e) =>
                      setUserQueries((prev) => ({ ...prev, [queryKey]: e.target.value }))
                    }
                    rows={3}
                    placeholder={
                      topic.subjectId === "sql"
                        ? "Write your PostgreSQL query here..."
                        : `Write your ${topic.codeExample?.language || "code"} solution here...`
                    }
                    className="w-full rounded-lg border border-black/20 dark:border-white/25 bg-white dark:bg-black px-3 py-2 text-xs font-mono text-black dark:text-white outline-none focus:border-black dark:focus:border-white"
                  />
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => togglePracticeSolution(idx)}
                      className="text-xs font-semibold text-black dark:text-white underline cursor-pointer"
                    >
                      {isSolutionOpen ? "Hide Reference Solution" : "Show Reference Solution"}
                    </button>
                  </div>
                  {isSolutionOpen && (
                    <CodeBlock
                      title={
                        topic.subjectId === "sql"
                          ? "Reference PostgreSQL Solution"
                          : "Reference Solution"
                      }
                      language={topic.codeExample?.language || "javascript"}
                      code={pq.solution}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. INTERVIEW PREPARATION (Pitch + Q&A with answers visible by default) */}
      {showInterview && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/15 dark:border-white/20 pb-2">
            <div className="flex items-center gap-2">
              <Mic className="w-5 h-5 text-black dark:text-white" />
              <h2 className="text-xl font-bold tracking-tight text-black dark:text-white">
                {hasPractice ? "3. Interview Preparation" : "2. Interview Preparation"}
              </h2>
            </div>
            {topic.interviewQuestions?.length > 0 && (
              <button
                type="button"
                onClick={toggleQuizMode}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border border-black/20 dark:border-white/25 bg-white dark:bg-black text-black dark:text-white hover:border-black dark:hover:border-white cursor-pointer transition-colors"
              >
                {quizMode ? (
                  <>
                    <Eye className="w-3.5 h-3.5" /> Show All Answers
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" /> Hide Answers (Quiz Mode)
                  </>
                )}
              </button>
            )}
          </div>

          {topic.interviewPitch && (
            <div className="rounded-2xl p-5 border border-black/20 dark:border-white/25 bg-black/5 dark:bg-white/5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black dark:text-white">
                  <Mic className="w-4 h-4" />
                  <span>How to Explain This in an Interview (30-Second Pitch)</span>
                </div>
                <PitchCoach text={topic.interviewPitch} />
              </div>
              <p className="text-sm sm:text-base text-black dark:text-white leading-relaxed italic">
                "{topic.interviewPitch}"
              </p>
            </div>
          )}

          {topic.interviewQuestions?.length > 0 && (
            <div className="space-y-2.5">
              {topic.interviewQuestions.map((iq, idx) => {
                const isOpen = questionOverrides[idx] ?? !quizMode;
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-black/15 dark:border-white/20 bg-white dark:bg-black overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleQ(idx)}
                      className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-black text-white dark:bg-white dark:text-black">
                          {iq.difficulty}
                        </span>
                        {iq.category && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full border border-black/20 dark:border-white/25 text-black dark:text-white">
                            {iq.category}
                          </span>
                        )}
                        <span className="font-medium text-sm text-black dark:text-white">{iq.question}</span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-black/60 dark:text-white/60 shrink-0 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-2.5 text-sm text-black/85 dark:text-white border-t border-black/10 dark:border-white/15 animate-fade-in-up">
                        <span className="font-semibold text-black dark:text-white mr-1.5">
                          Answer:
                        </span>
                        {iq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      <TopicNotes topicId={topic.id} initialNote={note} onSaveNote={onSaveNote} />

      {/* Prev / Next Topic Pagination */}
      <nav className="pt-6 border-t border-black/15 dark:border-white/20 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {prevTopic ? (
          <button
            type="button"
            onClick={() => onSelectTopic(prevTopic.id)}
            className="p-4 rounded-xl border border-black/15 dark:border-white/20 bg-white dark:bg-black text-black dark:text-white hover:border-black dark:hover:border-white text-left cursor-pointer transition-colors"
          >
            <div className="text-xs text-black/60 dark:text-white/60 flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Previous
            </div>
            <div className="font-semibold text-sm mt-1">{prevTopic.title}</div>
          </button>
        ) : (
          <div />
        )}

        {nextTopic && (
          <button
            type="button"
            onClick={() => onSelectTopic(nextTopic.id)}
            className="p-4 rounded-xl border border-black/15 dark:border-white/20 bg-white dark:bg-black text-black dark:text-white hover:border-black dark:hover:border-white text-right cursor-pointer transition-colors"
          >
            <div className="text-xs text-black/60 dark:text-white/60 flex items-center justify-end gap-1">
              Next <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="font-semibold text-sm mt-1">{nextTopic.title}</div>
          </button>
        )}
      </nav>
    </article>
  );
}
