import { useEffect, useState } from "react";
import { Dashboard } from "./components/Dashboard";
import { MockInterview } from "./components/MockInterview";
import { Navbar } from "./components/Navbar";
import { Playground } from "./components/Playground";
import { PracticeMode } from "./components/PracticeMode";
import { ReadingProgressBar, ScrollToTopButton } from "./components/ReadingHelpers";
import { SearchModal } from "./components/SearchModal";
import { ShortcutsModal } from "./components/ShortcutsModal";
import { Sidebar } from "./components/Sidebar";
import { TopicReader } from "./components/TopicReader";
import { ALL_QUESTIONS, ALL_TOPICS } from "./data/topics";
import { useProgress } from "./hooks/useProgress";

function parseInitialHash() {
  const hash = window.location.hash || "";
  if (hash === "#practice") return { view: "practice", topicId: null };
  if (hash === "#mock") return { view: "mock", topicId: null };
  if (hash === "#playground") return { view: "playground", topicId: null };
  if (hash.startsWith("#topic=")) {
    const id = decodeURIComponent(hash.slice("#topic=".length));
    if (ALL_TOPICS.some((t) => t.id === id)) {
      return { view: "reader", topicId: id };
    }
  }
  return { view: "dashboard", topicId: null };
}

export default function App() {
  const {
    state: progress,
    toggleCompleted,
    toggleBookmark,
    recordVisit,
    markQuestionConfidence,
    setNote,
    setFontSize,
    setTheme,
    exportProgress,
    importProgress,
  } = useProgress();

  const initialRoute = parseInitialHash();
  const [view, setView] = useState(initialRoute.view); // "dashboard" | "reader" | "practice" | "mock" | "playground"
  const [activeTopicId, setActiveTopicId] = useState(
    initialRoute.topicId || ALL_TOPICS[0]?.id || null
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);

  // Sync URL hash for shareable links
  useEffect(() => {
    let nextHash = "";
    if (view === "reader" && activeTopicId) {
      nextHash = `#topic=${encodeURIComponent(activeTopicId)}`;
    } else if (view === "practice" || view === "mock" || view === "playground") {
      nextHash = `#${view}`;
    }
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, "", nextHash || window.location.pathname + window.location.search);
    }
  }, [view, activeTopicId]);

  // Global shortcuts: Ctrl+K search, ? shortcuts modal, Esc close modal
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShortcutsOpen(false);
        setSearchOpen((prev) => !prev);
        return;
      }
      if (e.key === "Escape") {
        setShortcutsOpen(false);
        return;
      }
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.key === "?" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setSearchOpen(false);
        setShortcutsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openTopic = (topicId) => {
    setActiveTopicId(topicId);
    setView("reader");
    recordVisit(topicId);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const activeIdx = ALL_TOPICS.findIndex((t) => t.id === activeTopicId);
  const activeTopic = activeIdx >= 0 ? ALL_TOPICS[activeIdx] : ALL_TOPICS[0];
  const prevTopic = activeIdx > 0 ? ALL_TOPICS[activeIdx - 1] : null;
  const nextTopic =
    activeIdx >= 0 && activeIdx < ALL_TOPICS.length - 1 ? ALL_TOPICS[activeIdx + 1] : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        onOpenMenu={() => setMobileMenuOpen(true)}
        onGoHome={() => setView("dashboard")}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenPractice={() => setView("practice")}
        theme={progress.theme}
        onSelectTheme={setTheme}
        fontSize={progress.fontSize}
        onChangeFontSize={setFontSize}
        zenMode={zenMode}
        onToggleZenMode={() => setZenMode((prev) => !prev)}
      />

      <ReadingProgressBar visible={view === "reader"} />

      <div className="flex flex-1">
        {!zenMode && (
          <Sidebar
            topics={ALL_TOPICS}
            activeView={view}
            activeTopicId={activeTopicId}
            completedIds={progress.completed}
            isOpenMobile={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
            onSelectDashboard={() => setView("dashboard")}
            onSelectPractice={() => setView("practice")}
            onSelectMock={() => setView("mock")}
            onSelectPlayground={() => setView("playground")}
            onSelectTopic={openTopic}
          />
        )}

        <main className={`flex-1 min-w-0 px-4 sm:px-8 py-7 mx-auto w-full ${zenMode ? "max-w-4xl" : "max-w-6xl"}`}>
          {view === "dashboard" && (
            <Dashboard
              topics={ALL_TOPICS}
              questions={ALL_QUESTIONS}
              progress={progress}
              onStartLearning={() => ALL_TOPICS[0] && openTopic(ALL_TOPICS[0].id)}
              onOpenPractice={() => setView("practice")}
              onSelectTopic={openTopic}
              onExportProgress={exportProgress}
              onImportProgress={importProgress}
            />
          )}

          {view === "reader" && activeTopic && (
            <TopicReader
              key={activeTopic.id}
              topic={activeTopic}
              prevTopic={prevTopic}
              nextTopic={nextTopic}
              isCompleted={progress.completed.includes(activeTopic.id)}
              isBookmarked={progress.bookmarks.includes(activeTopic.id)}
              note={progress.notes?.[activeTopic.id] || ""}
              onSaveNote={setNote}
              onToggleCompleted={toggleCompleted}
              onToggleBookmark={toggleBookmark}
              onSelectTopic={openTopic}
            />
          )}

          {view === "practice" && (
            <PracticeMode
              questions={ALL_QUESTIONS}
              topics={ALL_TOPICS}
              masteredQuestions={progress.masteredQuestions}
              reviewQuestions={progress.reviewQuestions}
              streakCount={progress.streak?.count || 0}
              onMarkConfidence={markQuestionConfidence}
            />
          )}

          {view === "mock" && (
            <MockInterview
              questions={ALL_QUESTIONS}
              topics={ALL_TOPICS}
              onOpenTopic={openTopic}
              onMarkConfidence={markQuestionConfidence}
            />
          )}

          {view === "playground" && <Playground />}
        </main>
      </div>

      <ScrollToTopButton />

      {searchOpen && (
        <SearchModal
          onClose={() => setSearchOpen(false)}
          topics={ALL_TOPICS}
          onSelectTopic={openTopic}
        />
      )}

      {shortcutsOpen && <ShortcutsModal onClose={() => setShortcutsOpen(false)} />}
    </div>
  );
}
