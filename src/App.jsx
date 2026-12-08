import { useEffect, useState } from "react";
import { Dashboard } from "./components/Dashboard";
import { Navbar } from "./components/Navbar";
import { PracticeMode } from "./components/PracticeMode";
import { SearchModal } from "./components/SearchModal";
import { Sidebar } from "./components/Sidebar";
import { TopicReader } from "./components/TopicReader";
import { ALL_QUESTIONS, ALL_TOPICS } from "./data/topics";
import { useProgress } from "./hooks/useProgress";

export default function App() {
  const {
    state: progress,
    toggleCompleted,
    toggleBookmark,
    recordVisit,
    markQuestionConfidence,
    toggleTheme,
  } = useProgress();

  const [view, setView] = useState("dashboard"); // "dashboard" | "reader" | "practice"
  const [activeTopicId, setActiveTopicId] = useState(ALL_TOPICS[0]?.id || null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Ctrl+K / Cmd+K global shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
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
        onToggleTheme={toggleTheme}
      />

      <div className="flex flex-1">
        <Sidebar
          topics={ALL_TOPICS}
          activeView={view}
          activeTopicId={activeTopicId}
          completedIds={progress.completed}
          isOpenMobile={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onSelectDashboard={() => setView("dashboard")}
          onSelectPractice={() => setView("practice")}
          onSelectTopic={openTopic}
        />

        <main className="flex-1 min-w-0 px-4 sm:px-8 py-7 max-w-6xl mx-auto w-full">
          {view === "dashboard" && (
            <Dashboard
              topics={ALL_TOPICS}
              questions={ALL_QUESTIONS}
              progress={progress}
              onStartLearning={() => ALL_TOPICS[0] && openTopic(ALL_TOPICS[0].id)}
              onOpenPractice={() => setView("practice")}
              onSelectTopic={openTopic}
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
              onMarkConfidence={markQuestionConfidence}
            />
          )}
        </main>
      </div>

      {searchOpen && (
        <SearchModal
          onClose={() => setSearchOpen(false)}
          topics={ALL_TOPICS}
          onSelectTopic={openTopic}
        />
      )}
    </div>
  );
}
