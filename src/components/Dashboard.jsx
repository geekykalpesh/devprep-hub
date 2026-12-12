import { ArrowRight, Bookmark, BookOpen, BrainCircuit, CheckCircle2, Download, Flame, HelpCircle, History, Layers, Sparkles, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { SUBJECTS } from "../data/curriculum";
import { SubjectIcon } from "./SubjectIcon";

export function Dashboard({
  topics,
  questions,
  progress,
  onStartLearning,
  onOpenPractice,
  onSelectTopic,
  onExportProgress,
  onImportProgress,
}) {
  const fileInputRef = useRef(null);
  const [backupMsg, setBackupMsg] = useState(null);

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = onImportProgress?.(String(reader.result || ""));
      setBackupMsg(
        res?.ok
          ? { ok: true, text: "Backup restored successfully!" }
          : { ok: false, text: res?.error || "Could not import backup." }
      );
      setTimeout(() => setBackupMsg(null), 3500);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const streakCount = progress.streak?.count || 0;
  const noteCount = Object.keys(progress.notes || {}).length;
  const activity = progress.activity || {};

  const [heatmapDateKeys] = useState(() => {
    const keys = [];
    for (let i = 69; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      keys.push(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
          d.getDate()
        ).padStart(2, "0")}`
      );
    }
    return keys;
  });
  const heatmapDays = heatmapDateKeys.map((key) => ({ key, count: activity[key] || 0 }));
  const activeDaysTotal = heatmapDays.filter((d) => d.count > 0).length;

  // Pick next uncompleted topic as recommendation
  const recommendedTopic =
    topics.find((t) => !progress.completed.includes(t.id)) || topics[0] || null;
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
        <div className="mt-5 flex flex-wrap items-center gap-3">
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

          {streakCount > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-black/15 dark:border-white/20 bg-black/5 dark:bg-white/10 text-xs font-semibold">
              <Flame className="w-4 h-4" />
              {streakCount} day{streakCount === 1 ? "" : "s"} streak
            </span>
          )}

          <div className="flex items-center gap-2 sm:ml-auto">
            <button
              type="button"
              onClick={onExportProgress}
              title="Export progress, bookmarks & notes as JSON"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-black/15 dark:border-white/20 bg-white dark:bg-black hover:bg-black/5 dark:hover:bg-white/10 text-xs font-medium cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Backup</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Restore progress from a JSON backup file"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-black/15 dark:border-white/20 bg-white dark:bg-black hover:bg-black/5 dark:hover:bg-white/10 text-xs font-medium cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Restore</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>
        {backupMsg && (
          <p className={`mt-3 text-xs font-medium ${backupMsg.ok ? "opacity-90" : "text-red-500"}`}>
            {backupMsg.ok ? "✓ " : "✕ "}
            {backupMsg.text}
          </p>
        )}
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
          <div className="text-xs text-black/60 dark:text-white/60 mt-0.5">
            {completionPct}% complete{noteCount > 0 ? ` · ${noteCount} note${noteCount === 1 ? "" : "s"}` : ""}
          </div>
        </div>
      </section>

      {/* Activity Heatmap & Recommended Next Topic */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 p-5 rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold flex items-center gap-2 text-black dark:text-white">
              <Flame className="w-4 h-4" />
              Study Activity (Last 10 Weeks)
            </h2>
            <span className="text-xs text-black/60 dark:text-white/60">
              {activeDaysTotal} active day{activeDaysTotal === 1 ? "" : "s"}
            </span>
          </div>

          <div className="grid grid-cols-10 sm:grid-cols-14 gap-1.5" role="img" aria-label="Study activity heatmap">
            {heatmapDays.map((day) => {
              const level =
                day.count >= 5 ? 4 : day.count >= 3 ? 3 : day.count >= 2 ? 2 : day.count === 1 ? 1 : 0;
              const opacity =
                level === 0 ? 0.1 : level === 1 ? 0.35 : level === 2 ? 0.55 : level === 3 ? 0.78 : 1;
              return (
                <span
                  key={day.key}
                  title={`${day.key}: ${day.count} action${day.count === 1 ? "" : "s"}`}
                  className="aspect-square rounded-[4px] border border-black/10 dark:border-white/10"
                  style={{
                    backgroundColor: "var(--t-accent, currentColor)",
                    opacity,
                  }}
                />
              );
            })}
          </div>
        </div>

        {recommendedTopic && (
          <div className="p-5 rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-black/55 dark:text-white/55">
                Recommended Next
              </span>
              <h3 className="text-base font-bold text-black dark:text-white">
                {recommendedTopic.title}
              </h3>
              <p className="text-xs text-black/65 dark:text-white/65">
                {recommendedTopic.difficulty} ·{" "}
                {SUBJECTS.find((s) => s.id === recommendedTopic.subjectId)?.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTopic(recommendedTopic.id)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-semibold hover:opacity-85 transition-opacity cursor-pointer"
            >
              Open Topic
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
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
