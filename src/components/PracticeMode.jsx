import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { SUBJECTS } from "../data/curriculum";

export function PracticeMode({
  questions,
  topics,
  masteredQuestions,
  reviewQuestions,
  onMarkConfidence,
}) {
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const activeSubjects = useMemo(
    () => SUBJECTS.filter((s) => topics.some((t) => t.subjectId === s.id)),
    [topics]
  );

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      const subOk = subjectFilter === "all" || q.subjectId === subjectFilter;
      const diffOk = difficultyFilter === "all" || q.difficulty === difficultyFilter;
      return subOk && diffOk;
    });
  }, [questions, subjectFilter, difficultyFilter]);

  const current = filtered[index] || null;
  const currentSubject = current ? SUBJECTS.find((s) => s.id === current.subjectId) : null;

  const go = (delta) => {
    if (filtered.length === 0) return;
    setRevealed(false);
    setIndex((i) => (i + delta + filtered.length) % filtered.length);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-sky-300">
            Active Recall Flashcards
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight">Interview Practice Mode</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Test yourself out loud, reveal the answer, and track your confidence locally.
          </p>
        </div>

        <div className="flex gap-2">
          <select
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value);
              setIndex(0);
              setRevealed(false);
            }}
            className="px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-[#151C2B] border border-slate-200 dark:border-slate-700"
          >
            <option value="all">All Subjects</option>
            {activeSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => {
              setDifficultyFilter(e.target.value);
              setIndex(0);
              setRevealed(false);
            }}
            className="px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-[#151C2B] border border-slate-200 dark:border-slate-700"
          >
            <option value="all">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          {filtered.length > 0 ? `Question ${index + 1} of ${filtered.length}` : "0 questions"}
        </span>
        <span>
          Mastered: {masteredQuestions.length} • Need Review: {reviewQuestions.length}
        </span>
      </div>

      {!current ? (
        <div className="p-10 text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C2B] text-sm text-slate-500">
          No questions match the selected filters.
        </div>
      ) : (
        <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C2B] shadow-sm space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-semibold">
              {currentSubject?.name}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-medium">
              {current.difficulty}
            </span>
            <span className="text-slate-400">• {current.topicTitle}</span>
          </div>

          <h2 className="text-xl font-bold leading-snug">{current.question}</h2>

          {revealed && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border-l-4 border-emerald-500 space-y-3 animate-fade-in-up">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Model Answer
              </div>
              <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {current.answer}
              </p>
              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onMarkConfidence(current.key, "mastered");
                    go(1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Got It! (Next)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onMarkConfidence(current.key, "review");
                    go(1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-600 dark:text-amber-300 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Need Review (Next)
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => go(-1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>

            <button
              type="button"
              onClick={() => setRevealed((r) => !r)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
            >
              {revealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {revealed ? "Hide Answer" : "Reveal Answer"}
            </button>

            <button
              type="button"
              onClick={() => go(1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold cursor-pointer"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
