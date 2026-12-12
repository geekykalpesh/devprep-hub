import {
  Award,
  CheckCircle2,
  Clock,
  Eye,
  Play,
  RotateCcw,
  Target,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SUBJECTS } from "../data/curriculum";

function pickRandomQuestions(pool, count) {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

function formatTime(sec) {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function MockInterview({ questions, topics, onOpenTopic, onMarkConfidence }) {
  const [stage, setStage] = useState("setup"); // "setup" | "active" | "summary"
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [count, setCount] = useState(5);
  const [deck, setDeck] = useState([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState([]);
  const [secondsLeft, setSecondsLeft] = useState(300);

  const activeSubjects = useMemo(
    () => SUBJECTS.filter((s) => topics.some((t) => t.subjectId === s.id)),
    [topics]
  );

  const pool = useMemo(() => {
    return questions.filter(
      (q) => subjectFilter === "all" || q.subjectId === subjectFilter
    );
  }, [questions, subjectFilter]);

  useEffect(() => {
    if (stage !== "active") return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setStage("summary");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [stage]);

  const startSession = () => {
    const chosen = pickRandomQuestions(pool, count);
    if (chosen.length === 0) return;
    setDeck(chosen);
    setIndex(0);
    setRevealed(false);
    setResults([]);
    setSecondsLeft(chosen.length * 60);
    setStage("active");
  };

  const gradeCurrent = (grade) => {
    const q = deck[index];
    if (!q) return;
    if (grade === "nailed") onMarkConfidence?.(q.key, "mastered");
    if (grade === "missed") onMarkConfidence?.(q.key, "review");

    const nextResults = [...results, { question: q, grade }];
    setResults(nextResults);
    setRevealed(false);

    if (index + 1 >= deck.length) {
      setStage("summary");
    } else {
      setIndex(index + 1);
    }
  };

  const current = deck[index] || null;
  const totalScore = results.reduce(
    (sum, r) => sum + (r.grade === "nailed" ? 1 : r.grade === "partial" ? 0.5 : 0),
    0
  );
  const pct = deck.length > 0 ? Math.round((totalScore / deck.length) * 100) : 0;
  const weakItems = results.filter((r) => r.grade !== "nailed");

  if (stage === "setup") {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in-up text-black dark:text-white">
        <div className="rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black p-6 sm:p-8 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border border-black/15 dark:border-white/20 bg-black/5 dark:bg-white/10">
              <Target className="w-3.5 h-3.5" />
              Timed Simulation
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Mock Interview Mode
            </h1>
            <p className="mt-1.5 text-sm text-black/70 dark:text-white/75">
              Answer random questions under a timer, self-grade your response, and get a scorecard with weak topics to revise.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 text-xs font-semibold">
              <span className="block opacity-75">Interview Focus</span>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm font-medium bg-white dark:bg-black text-black dark:text-white border border-black/20 dark:border-white/25"
              >
                <option value="all">All Subjects ({questions.length} Qs)</option>
                {activeSubjects.map((s) => {
                  const subCount = questions.filter((q) => q.subjectId === s.id).length;
                  return (
                    <option key={s.id} value={s.id}>
                      {s.name} ({subCount} Qs)
                    </option>
                  );
                })}
              </select>
            </label>

            <div className="space-y-1.5 text-xs font-semibold">
              <span className="block opacity-75">Session Length</span>
              <div className="grid grid-cols-2 gap-2">
                {[5, 10].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCount(n)}
                    className={`py-2.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                      count === n
                        ? "bg-black text-white dark:bg-white dark:text-black border-black dark:border-white"
                        : "bg-white dark:bg-black border-black/20 dark:border-white/25 hover:bg-black/5 dark:hover:bg-white/10"
                    }`}
                  >
                    {n} Qs · {n}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={pool.length === 0}
            onClick={startSession}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-black dark:bg-white text-white dark:text-black text-sm font-bold hover:opacity-85 disabled:opacity-40 transition-opacity cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Start Mock Interview
          </button>
        </div>
      </div>
    );
  }

  if (stage === "summary") {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in-up text-black dark:text-white">
        <div className="rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black p-6 sm:p-8 text-center space-y-3">
          <span className="w-12 h-12 mx-auto rounded-2xl bg-black dark:bg-white text-white dark:text-black grid place-items-center">
            <Award className="w-6 h-6" />
          </span>
          <h1 className="text-2xl font-extrabold">Interview Scorecard</h1>
          <div className="text-4xl font-extrabold tabular-nums">{pct}%</div>
          <p className="text-sm text-black/70 dark:text-white/70">
            Answered {results.length} of {deck.length} questions · Score {totalScore} / {deck.length}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={startSession}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer hover:opacity-85"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Try Another Round
            </button>
            <button
              type="button"
              onClick={() => setStage("setup")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-black/20 dark:border-white/25 text-xs font-semibold cursor-pointer hover:bg-black/5 dark:hover:bg-white/10"
            >
              Change Settings
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black p-6 space-y-3">
          <h2 className="text-sm font-bold">
            {weakItems.length > 0
              ? `Topics to Revise (${weakItems.length})`
              : "Flawless Round! Nothing to revise."}
          </h2>
          {weakItems.length > 0 && (
            <div className="space-y-2">
              {weakItems.map((item, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl border border-black/15 dark:border-white/20 bg-black/5 dark:bg-white/5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold">{item.question.question}</div>
                    <div className="text-xs opacity-65 mt-0.5">
                      {item.question.topicTitle} ·{" "}
                      {item.grade === "partial" ? "Partial" : "Missed"}
                    </div>
                  </div>
                  {item.question.topicId && (
                    <button
                      type="button"
                      onClick={() => onOpenTopic(item.question.topicId)}
                      className="px-3 py-1.5 rounded-lg bg-black dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer hover:opacity-85 shrink-0"
                    >
                      Revise Topic
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-in-up text-black dark:text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold">
        <span>
          Question {index + 1} of {deck.length}
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-black/20 dark:border-white/25 bg-black/5 dark:bg-white/10 tabular-nums">
          <Clock className="w-3.5 h-3.5" />
          {formatTime(secondsLeft)}
        </span>
      </div>

      {current && (
        <div className="p-6 sm:p-8 rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-black text-white dark:bg-white dark:text-black font-semibold">
              {SUBJECTS.find((s) => s.id === current.subjectId)?.name}
            </span>
            <span className="px-2.5 py-0.5 rounded-full border border-black/20 dark:border-white/25 font-medium">
              {current.difficulty}
            </span>
            <span className="opacity-65">• {current.topicTitle}</span>
          </div>

          <h2 className="text-xl font-bold leading-snug">{current.question}</h2>

          {!revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-sm font-semibold cursor-pointer hover:opacity-85"
            >
              <Eye className="w-4 h-4" />
              Reveal Model Answer &amp; Grade Yourself
            </button>
          ) : (
            <div className="space-y-4 animate-fade-in-up">
              <div className="p-4 rounded-xl bg-black/5 dark:bg-white/5 border-l-4 border-black dark:border-white space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider">Model Answer</div>
                <p className="text-sm leading-relaxed">{current.answer}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => gradeCurrent("nailed")}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold cursor-pointer hover:opacity-85"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Nailed It
                </button>
                <button
                  type="button"
                  onClick={() => gradeCurrent("partial")}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-black/20 dark:border-white/25 text-xs font-bold cursor-pointer hover:bg-black/5 dark:hover:bg-white/10"
                >
                  Partial
                </button>
                <button
                  type="button"
                  onClick={() => gradeCurrent("missed")}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-black/20 dark:border-white/25 text-xs font-bold cursor-pointer hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <XCircle className="w-4 h-4" />
                  Missed
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
