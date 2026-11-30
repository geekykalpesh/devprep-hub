import { Bookmark, BookOpen, BrainCircuit, CheckCircle2, HelpCircle, History, Layers, Sparkles } from "lucide-react";
import { SUBJECTS } from "../data/curriculum";
import { SubjectIcon } from "./SubjectIcon";

export function Dashboard({
  topics,
  questions,
  progress,
  onStartLearning,
  onOpenPractice,
  onSelectTopic,
}) {
  const activeSubjects = SUBJECTS.filter((s) =>
    topics.some((t) => t.subjectId === s.id)
  );
  const completedCount = progress.completed.filter((id) =>
    topics.some((t) => t.id === id)
  ).length;
  const completionPct =
    topics.length > 0 ? Math.round((completedCount / topics.length) * 100) : 0;

  const recentTopics = progress.recent
    .map((id) => topics.find((t) => t.id === id))
    .filter(Boolean);
  const bookmarkedTopics = progress.bookmarks
    .map((id) => topics.find((t) => t.id === id))
    .filter(Boolean);

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Hero Banner */}
      <section className="rounded-2xl p-6 sm:p-8 border border-indigo-500/20 bg-gradient-to-br from-indigo-500/15 via-sky-500/10 to-transparent">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-sky-300 border border-indigo-500/25">
          <Sparkles className="w-3.5 h-3.5" />
          Interactive Developer Knowledge Platform
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
          Understand Deeply. Remember Effortlessly. Explain Clearly.
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Every concept includes a simple real-world analogy, a 30-second spoken interview pitch,
          interactive animated visualizers, and active-recall flashcards—built by Kalpesh &amp; Kartik.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onStartLearning}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            Start Learning
          </button>
          <button
            type="button"
            onClick={onOpenPractice}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#151C2B] hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold transition-colors cursor-pointer"
          >
            <BrainCircuit className="w-4 h-4 text-sky-500" />
            Interview Practice Mode
          </button>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C2B]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Active Subjects</span>
            <Layers className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">{activeSubjects.length}</div>
          <div className="text-xs text-slate-500 mt-0.5">
            {SUBJECTS.length - activeSubjects.length} upcoming tracks
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C2B]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Interactive Topics</span>
            <BookOpen className="w-4 h-4 text-sky-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">{topics.length}</div>
          <div className="text-xs text-slate-500 mt-0.5">
            With analogies &amp; 30s pitches
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C2B]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Interview Questions</span>
            <HelpCircle className="w-4 h-4 text-violet-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">{questions.length}</div>
          <div className="text-xs text-slate-500 mt-0.5">
            {progress.masteredQuestions.length} mastered locally
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C2B]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Completed Topics</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">
            {completedCount} / {topics.length}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">{completionPct}% complete</div>
        </div>
      </section>

      {/* Continue Learning & Bookmarks */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C2B]">
          <h2 className="text-sm font-bold flex items-center gap-2 mb-3">
            <History className="w-4 h-4 text-sky-500" />
            Continue Learning
          </h2>
          {recentTopics.length === 0 ? (
            <p className="text-xs text-slate-500">
              No topics opened yet. Pick any subject card below to start.
            </p>
          ) : (
            <div className="space-y-2">
              {recentTopics.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTopic(t.id)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 hover:border-indigo-500/50 border border-transparent text-left text-sm cursor-pointer transition-colors"
                >
                  <span className="font-medium truncate">{t.title}</span>
                  <span className="text-xs text-slate-400 shrink-0">{t.difficulty}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C2B]">
          <h2 className="text-sm font-bold flex items-center gap-2 mb-3">
            <Bookmark className="w-4 h-4 text-amber-500" />
            Bookmarked Topics
          </h2>
          {bookmarkedTopics.length === 0 ? (
            <p className="text-xs text-slate-500">
              Bookmark tricky concepts while reading so you can revise them fast before interviews.
            </p>
          ) : (
            <div className="space-y-2">
              {bookmarkedTopics.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTopic(t.id)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 hover:border-indigo-500/50 border border-transparent text-left text-sm cursor-pointer transition-colors"
                >
                  <span className="font-medium truncate">{t.title}</span>
                  <span className="text-xs text-slate-400 shrink-0">{t.difficulty}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Subject Cards */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold">Explore Subjects</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click any subject to jump into its interactive lessons and visualizers.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {activeSubjects.map((subject) => {
            const subTopics = topics.filter((t) => t.subjectId === subject.id);
            const done = subTopics.filter((t) => progress.completed.includes(t.id)).length;
            const pct = Math.round((done / subTopics.length) * 100);

            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => subTopics[0] && onSelectTopic(subTopics[0].id)}
                className="group text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C2B] hover:border-indigo-500/60 hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${subject.color} text-white grid place-items-center shadow-sm`}
                  >
                    <SubjectIcon name={subject.icon} className="w-5 h-5" />
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                    {subTopics.length} topics
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-base group-hover:text-indigo-500 transition-colors">
                    {subject.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {subject.description}
                  </p>
                </div>
                <div className="mt-auto pt-2 space-y-1.5">
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-400 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {done} of {subTopics.length} completed
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
