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
    <div className="space-y-8 animate-fade-in-up text-black dark:text-white">
      {/* Hero Banner */}
      <section className="rounded-2xl p-6 sm:p-8 border border-black/15 dark:border-white/20 bg-white dark:bg-black">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-black/5 dark:bg-white/10 text-black dark:text-white border border-black/15 dark:border-white/20">
          <Sparkles className="w-3.5 h-3.5" />
          Interactive Developer Knowledge Platform
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-black dark:text-white">
          Understand Deeply. Remember Effortlessly. Explain Clearly.
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-black/75 dark:text-white/80">
          Every concept includes a simple real-world analogy, a 30-second spoken interview pitch,
          interactive animated visualizers, and active-recall flashcards—built by Kalpesh &amp; Kartik.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onStartLearning}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black hover:opacity-85 text-sm font-semibold transition-opacity cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            Start Learning
          </button>
          <button
            type="button"
            onClick={onOpenPractice}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-black hover:bg-black/5 dark:hover:bg-white/10 border border-black/20 dark:border-white/25 text-black dark:text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <BrainCircuit className="w-4 h-4" />
            Interview Practice Mode
          </button>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black">
          <div className="flex items-center justify-between text-xs text-black/65 dark:text-white/70">
            <span>Active Subjects</span>
            <Layers className="w-4 h-4 text-black dark:text-white" />
          </div>
          <div className="mt-2 text-2xl font-bold text-black dark:text-white">{activeSubjects.length}</div>
          <div className="text-xs text-black/60 dark:text-white/60 mt-0.5">
            {SUBJECTS.length - activeSubjects.length} upcoming tracks
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black">
          <div className="flex items-center justify-between text-xs text-black/65 dark:text-white/70">
            <span>Interactive Topics</span>
            <BookOpen className="w-4 h-4 text-black dark:text-white" />
          </div>
          <div className="mt-2 text-2xl font-bold text-black dark:text-white">{topics.length}</div>
          <div className="text-xs text-black/60 dark:text-white/60 mt-0.5">
            With analogies &amp; 30s pitches
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black">
          <div className="flex items-center justify-between text-xs text-black/65 dark:text-white/70">
            <span>Interview Questions</span>
            <HelpCircle className="w-4 h-4 text-black dark:text-white" />
          </div>
          <div className="mt-2 text-2xl font-bold text-black dark:text-white">{questions.length}</div>
          <div className="text-xs text-black/60 dark:text-white/60 mt-0.5">
            {progress.masteredQuestions.length} mastered locally
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black">
          <div className="flex items-center justify-between text-xs text-black/65 dark:text-white/70">
            <span>Completed Topics</span>
            <CheckCircle2 className="w-4 h-4 text-black dark:text-white" />
          </div>
          <div className="mt-2 text-2xl font-bold text-black dark:text-white">
            {completedCount} / {topics.length}
          </div>
          <div className="text-xs text-black/60 dark:text-white/60 mt-0.5">{completionPct}% complete</div>
        </div>
      </section>

      {/* Continue Learning & Bookmarks */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black">
          <h2 className="text-sm font-bold flex items-center gap-2 mb-3 text-black dark:text-white">
            <History className="w-4 h-4" />
            Continue Learning
          </h2>
          {recentTopics.length === 0 ? (
            <p className="text-xs text-black/60 dark:text-white/60">
              No topics opened yet. Pick any subject card below to start.
            </p>
          ) : (
            <div className="space-y-2">
              {recentTopics.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTopic(t.id)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white dark:bg-black hover:border-black dark:hover:border-white border border-black/15 dark:border-white/20 text-left text-sm text-black dark:text-white cursor-pointer transition-colors"
                >
                  <span className="font-medium truncate">{t.title}</span>
                  <span className="text-xs text-black/60 dark:text-white/60 shrink-0">{t.difficulty}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black">
          <h2 className="text-sm font-bold flex items-center gap-2 mb-3 text-black dark:text-white">
            <Bookmark className="w-4 h-4" />
            Bookmarked Topics
          </h2>
          {bookmarkedTopics.length === 0 ? (
            <p className="text-xs text-black/60 dark:text-white/60">
              Bookmark tricky concepts while reading so you can revise them fast before interviews.
            </p>
          ) : (
            <div className="space-y-2">
              {bookmarkedTopics.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTopic(t.id)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white dark:bg-black hover:border-black dark:hover:border-white border border-black/15 dark:border-white/20 text-left text-sm text-black dark:text-white cursor-pointer transition-colors"
                >
                  <span className="font-medium truncate">{t.title}</span>
                  <span className="text-xs text-black/60 dark:text-white/60 shrink-0">{t.difficulty}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Subject Cards */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-black dark:text-white">Explore Subjects</h2>
          <p className="text-xs text-black/65 dark:text-white/70">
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
                className="group text-left p-5 rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black hover:border-black dark:hover:border-white hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-black dark:bg-white text-white dark:text-black grid place-items-center">
                    <SubjectIcon name={subject.icon} className="w-5 h-5" />
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/10 text-black dark:text-white border border-black/15 dark:border-white/20 font-medium">
                    {subTopics.length} topics
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-base text-black dark:text-white">
                    {subject.name}
                  </h3>
                  <p className="text-xs text-black/70 dark:text-white/70 mt-1 line-clamp-2">
                    {subject.description}
                  </p>
                </div>
                <div className="mt-auto pt-2 space-y-1.5">
                  <div className="h-1.5 w-full rounded-full bg-black/10 dark:bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-black dark:bg-white transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-black/60 dark:text-white/60">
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
