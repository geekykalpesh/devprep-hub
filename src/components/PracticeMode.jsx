import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  RotateCcw,
  Shuffle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SUBJECTS } from "../data/curriculum";

function seededShuffle(items, seed) {
  const arr = [...items];
  let s = seed;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = Math.floor((s / 4294967296) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function PracticeMode({
  questions,
  topics,
  masteredQuestions,
  reviewQuestions,
  streakCount = 0,
  onMarkConfidence,
}) {
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [onlyReview, setOnlyReview] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const activeSubjects = useMemo(
    () => SUBJECTS.filter((s) => topics.some((t) => t.subjectId === s.id)),
    [topics]
  );

  const filtered = useMemo(() => {
    const base = questions.filter((q) => {
      const subOk = subjectFilter === "all" || q.subjectId === subjectFilter;
      const diffOk = difficultyFilter === "all" || q.difficulty === difficultyFilter;
      const revOk = !onlyReview || reviewQuestions.includes(q.key);
      return subOk && diffOk && revOk;
    });
    return shuffleSeed > 0 ? seededShuffle(base, shuffleSeed) : base;
  }, [questions, subjectFilter, difficultyFilter, onlyReview, reviewQuestions, shuffleSeed]);

  const safeIndex = filtered.length > 0 ? Math.min(index, filtered.length - 1) : 0;
  const current = filtered[safeIndex] || null;
  const currentSubject = current ? SUBJECTS.find((s) => s.id === current.subjectId) : null;

  const go = useCallback(
    (delta) => {
      if (filtered.length === 0) return;
      setRevealed(false);
      setIndex((i) => (i + delta + filtered.length) % filtered.length);
    },
    [filtered.length]
  );

  // Keyboard shortcuts: Space reveal, ArrowLeft/Right navigate, 1 Got It, 2 Need Review
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.code === "Space") {
        e.preventDefault();
        setRevealed((r) => !r);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      } else if (e.key === "1" && revealed && current) {
        e.preventDefault();
        onMarkConfidence(current.key, "mastered");
        go(1);
      } else if (e.key === "2" && revealed && current) {
        e.preventDefault();
        onMarkConfidence(current.key, "review");
        go(1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [go, revealed, current, onMarkConfidence]);

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in-up text-black dark:text-white">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full border border-black/15 dark:border-white/20 bg-black/5 dark:bg-white/10 text-black dark:text-white">
              Active Recall Flashcards
            </span>
            {streakCount > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border border-black/15 dark:border-white/20 bg-black/5 dark:bg-white/10">
                <Flame className="w-3.5 h-3.5" />
                {streakCount} day streak
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-black dark:text-white">
            Interview Practice Mode
          </h1>
          <p className="text-sm text-black/70 dark:text-white/75">
            Test yourself out loud, reveal the answer, and track your confidence locally.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value);
              setIndex(0);
              setRevealed(false);
            }}
            className="px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-black text-black dark:text-white border border-black/20 dark:border-white/25"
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
            className="px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-black text-black dark:text-white border border-black/20 dark:border-white/25"
          >
            <option value="all">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setOnlyReview((prev) => !prev);
              setIndex(0);
              setRevealed(false);
            }}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              onlyReview
                ? "bg-black dark:bg-white text-white dark:text-black border-black dark:border-white"
                : "bg-white dark:bg-black text-black dark:text-white border-black/20 dark:border-white/25 hover:bg-black/5 dark:hover:bg-white/10"
            }`}
          >
            Review Only ({reviewQuestions.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setShuffleSeed((s) => s + 137);
              setIndex(0);
              setRevealed(false);
            }}
            title="Shuffle cards"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-black/20 dark:border-white/25 bg-white dark:bg-black hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Shuffle</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-black/60 dark:text-white/65">
        <span>
          {filtered.length > 0 ? `Question ${safeIndex + 1} of ${filtered.length}` : "0 questions"}
          {shuffleSeed > 0 ? " · Shuffled" : ""}
        </span>
        <span>
          Mastered: {masteredQuestions.length} • Need Review: {reviewQuestions.length}
        </span>
      </div>

      {!current ? (
        <div className="p-10 text-center rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black text-sm text-black/60 dark:text-white/60">
          {onlyReview
            ? "No questions marked for review yet. Reveal an answer and click \"Need Review\" to add cards here."
            : "No questions match the selected filters."}
        </div>
      ) : (
        <div className="p-6 sm:p-8 rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-black text-white dark:bg-white dark:text-black font-semibold">
              {currentSubject?.name}
            </span>
            <span className="px-2.5 py-0.5 rounded-full border border-black/20 dark:border-white/25 text-black dark:text-white font-medium">
              {current.difficulty}
            </span>
            <span className="text-black/60 dark:text-white/60">• {current.topicTitle}</span>
          </div>

          <h2 className="text-xl font-bold leading-snug text-black dark:text-white">
            {current.question}
          </h2>

          {revealed && (
            <div className="p-4 rounded-xl bg-black/5 dark:bg-white/5 border-l-4 border-black dark:border-white space-y-3 animate-fade-in-up">
              <div className="text-xs font-bold uppercase tracking-wider text-black dark:text-white">
                Model Answer
              </div>
              <p className="text-sm leading-relaxed text-black dark:text-white">
                {current.answer}
              </p>
              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onMarkConfidence(current.key, "mastered");
                    go(1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black dark:bg-white text-white dark:text-black hover:opacity-85 text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Got It! (1)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onMarkConfidence(current.key, "review");
                    go(1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/20 dark:border-white/25 hover:bg-black/5 dark:hover:bg-white/10 text-black dark:text-white text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Need Review (2)
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => go(-1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/20 dark:border-white/25 bg-white dark:bg-black hover:bg-black/5 dark:hover:bg-white/10 text-black dark:text-white text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>

            <button
              type="button"
              onClick={() => setRevealed((r) => !r)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black hover:opacity-85 text-xs font-semibold cursor-pointer"
            >
              {revealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {revealed ? "Hide Answer" : "Reveal Answer"}
            </button>

            <button
              type="button"
              onClick={() => go(1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/20 dark:border-white/25 bg-white dark:bg-black hover:bg-black/5 dark:hover:bg-white/10 text-black dark:text-white text-xs font-semibold cursor-pointer"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-black/50 dark:text-white/50">
        <span><kbd className="px-1.5 py-0.5 rounded border border-current/25">Space</kbd> Reveal</span>
        <span><kbd className="px-1.5 py-0.5 rounded border border-current/25">←</kbd> <kbd className="px-1.5 py-0.5 rounded border border-current/25">→</kbd> Navigate</span>
        <span><kbd className="px-1.5 py-0.5 rounded border border-current/25">1</kbd> Got It</span>
        <span><kbd className="px-1.5 py-0.5 rounded border border-current/25">2</kbd> Need Review</span>
      </div>
    </div>
  );
}
