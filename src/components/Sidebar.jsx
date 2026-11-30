import { ChevronDown, ChevronRight, HardDrive, LayoutDashboard, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { CATEGORIES, SUBJECTS } from "../data/curriculum";
import { SubjectIcon } from "./SubjectIcon";

export function Sidebar({
  topics,
  activeView,
  activeTopicId,
  completedIds,
  isOpenMobile,
  onCloseMobile,
  onSelectDashboard,
  onSelectPractice,
  onSelectTopic,
}) {
  const [collapsedSubjects, setCollapsedSubjects] = useState({});

  const toggleSubject = (subjectId) => {
    setCollapsedSubjects((prev) => ({ ...prev, [subjectId]: !prev[subjectId] }));
  };

  return (
    <>
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 lg:top-15 left-0 z-50 lg:z-20 h-screen lg:h-[calc(100vh-3.75rem)] w-72 shrink-0 border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] flex flex-col transition-transform duration-200 ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="lg:hidden flex items-center justify-between px-4 h-15 border-b border-slate-200 dark:border-slate-800">
          <span className="font-bold text-sm">Navigation</span>
          <button type="button" onClick={onCloseMobile} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 space-y-1 border-b border-slate-200 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => {
              onSelectDashboard();
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              activeView === "dashboard"
                ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectPractice();
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              activeView === "practice"
                ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Interview Practice</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-5">
          {CATEGORIES.map((category) => (
            <div key={category.id}>
              <div className="px-2 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {category.name}
              </div>

              <div className="space-y-1">
                {category.subjects.map((subId) => {
                  const subject = SUBJECTS.find((s) => s.id === subId);
                  if (!subject) return null;
                  const subTopics = topics.filter((t) => t.subjectId === subId);
                  const isCollapsed = Boolean(collapsedSubjects[subId]);

                  return (
                    <div key={subId}>
                      <button
                        type="button"
                        onClick={() => subTopics.length > 0 && toggleSubject(subId)}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <SubjectIcon name={subject.icon} className="w-4 h-4 text-sky-500" />
                          <span>{subject.name}</span>
                        </span>

                        {subTopics.length > 0 ? (
                          <span className="flex items-center gap-1 text-xs text-slate-400">
                            <span>{subTopics.length}</span>
                            {isCollapsed ? (
                              <ChevronRight className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </span>
                        ) : (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700">
                            Soon
                          </span>
                        )}
                      </button>

                      {subTopics.length > 0 && !isCollapsed && (
                        <div className="ml-4 pl-2.5 mt-1 mb-2 border-l border-slate-200 dark:border-slate-800 space-y-0.5">
                          {subTopics.map((topic) => {
                            const isActive = activeView === "reader" && activeTopicId === topic.id;
                            const isDone = completedIds.includes(topic.id);
                            return (
                              <button
                                key={topic.id}
                                type="button"
                                onClick={() => {
                                  onSelectTopic(topic.id);
                                  onCloseMobile();
                                }}
                                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13px] text-left transition-colors cursor-pointer ${
                                  isActive
                                    ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-medium"
                                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/50"
                                }`}
                              >
                                <span className="truncate">{topic.title}</span>
                                {isDone && (
                                  <span
                                    title="Completed"
                                    className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3.5 border-t border-slate-200 dark:border-slate-800/80">
          <div className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
            <HardDrive className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Progress &amp; bookmarks are saved locally in this browser.</span>
          </div>
        </div>
      </aside>
    </>
  );
}
