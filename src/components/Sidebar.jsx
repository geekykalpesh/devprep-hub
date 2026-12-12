import { ChevronDown, ChevronRight, HardDrive, LayoutDashboard, Sparkles, Target, TerminalSquare, X } from "lucide-react";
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
  onSelectPlayground,
  onSelectMock,
  onSelectTopic,
}) {
  const [expandedSubjects, setExpandedSubjects] = useState({});
  const [expandedModules, setExpandedModules] = useState({});

  const toggleSubject = (subjectId) => {
    setExpandedSubjects((prev) => ({ ...prev, [subjectId]: !prev[subjectId] }));
  };

  const toggleModule = (moduleKey) => {
    setExpandedModules((prev) => ({ ...prev, [moduleKey]: !prev[moduleKey] }));
  };

  return (
    <>
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 lg:top-15 left-0 z-50 lg:z-20 h-screen lg:h-[calc(100vh-3.75rem)] w-72 shrink-0 border-r border-black/15 dark:border-white/20 bg-white dark:bg-black text-black dark:text-white flex flex-col transition-transform duration-200 ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="lg:hidden flex items-center justify-between px-4 h-15 border-b border-black/15 dark:border-white/20">
          <span className="font-bold text-sm text-black dark:text-white">Navigation</span>
          <button type="button" onClick={onCloseMobile} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 space-y-1 border-b border-black/15 dark:border-white/20">
          <button
            type="button"
            onClick={() => {
              onSelectDashboard();
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              activeView === "dashboard"
                ? "bg-black text-white dark:bg-white dark:text-black"
                : "text-black/80 dark:text-white/80 hover:bg-black/5 dark:hover:bg-white/10"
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
                ? "bg-black text-white dark:bg-white dark:text-black"
                : "text-black/80 dark:text-white/80 hover:bg-black/5 dark:hover:bg-white/10"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Interview Practice</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectMock?.();
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              activeView === "mock"
                ? "bg-black text-white dark:bg-white dark:text-black"
                : "text-black/80 dark:text-white/80 hover:bg-black/5 dark:hover:bg-white/10"
            }`}
          >
            <Target className="w-4 h-4" />
            <span>Mock Interview</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectPlayground?.();
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              activeView === "playground"
                ? "bg-black text-white dark:bg-white dark:text-black"
                : "text-black/80 dark:text-white/80 hover:bg-black/5 dark:hover:bg-white/10"
            }`}
          >
            <TerminalSquare className="w-4 h-4" />
            <span>Code Playground</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-5">
          {CATEGORIES.map((category) => (
            <div key={category.id}>
              <div className="px-2 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-black/50 dark:text-white/50">
                {category.name}
              </div>

              <div className="space-y-1">
                {category.subjects.map((subId) => {
                  const subject = SUBJECTS.find((s) => s.id === subId);
                  if (!subject) return null;
                  const subTopics = topics.filter((t) => t.subjectId === subId);
                  const isExpanded = Boolean(expandedSubjects[subId]);

                  return (
                    <div key={subId}>
                      <button
                        type="button"
                        onClick={() => subTopics.length > 0 && toggleSubject(subId)}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-sm font-medium text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <SubjectIcon name={subject.icon} className="w-4 h-4 text-black dark:text-white" />
                          <span>{subject.name}</span>
                        </span>

                        {subTopics.length > 0 ? (
                          <span className="flex items-center gap-1 text-xs text-black/60 dark:text-white/60">
                            <span>{subTopics.length}</span>
                            {isExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5" />
                            )}
                          </span>
                        ) : (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white dark:bg-black text-black/60 dark:text-white/60 border border-black/15 dark:border-white/20">
                            Soon
                          </span>
                        )}
                      </button>

                      {subTopics.length > 0 && isExpanded && (
                        <div className="ml-4 pl-2.5 mt-1 mb-2 border-l border-black/15 dark:border-white/20 space-y-0.5">
                          {(() => {
                            const hasModules = subTopics.some((t) => Boolean(t.module));
                            if (!hasModules) {
                              return subTopics.map((topic) => {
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
                                        ? "bg-black text-white dark:bg-white dark:text-black font-semibold"
                                        : "text-black/75 dark:text-white/80 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10"
                                    }`}
                                  >
                                    <span className="truncate">{topic.title}</span>
                                    {isDone && (
                                      <span
                                        title="Completed"
                                        className="w-2 h-2 rounded-full bg-current shrink-0"
                                      />
                                    )}
                                  </button>
                                );
                              });
                            }

                            const grouped = [];
                            for (const t of subTopics) {
                              const modName = t.module || "General";
                              let grp = grouped.find((g) => g.name === modName);
                              if (!grp) {
                                grp = { name: modName, items: [] };
                                grouped.push(grp);
                              }
                              grp.items.push(t);
                            }

                            return grouped.map((grp) => {
                              const modKey = `${subId}::${grp.name}`;
                              const isModExpanded = Boolean(expandedModules[modKey]);
                              return (
                                <div key={modKey} className="space-y-0.5">
                                  <button
                                    type="button"
                                    onClick={() => toggleModule(modKey)}
                                    className="w-full flex items-center justify-between gap-1 px-2 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide text-black/70 dark:text-white/80 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                                  >
                                    <span className="truncate">{grp.name}</span>
                                    <span className="flex items-center gap-1 shrink-0 text-[10px]">
                                      <span>{grp.items.length}</span>
                                      {isModExpanded ? (
                                        <ChevronDown className="w-3 h-3" />
                                      ) : (
                                        <ChevronRight className="w-3 h-3" />
                                      )}
                                    </span>
                                  </button>
                                  {isModExpanded && (
                                    <div className="pl-2 space-y-0.5">
                                      {grp.items.map((topic) => {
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
                                            className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-[12.5px] text-left transition-colors cursor-pointer ${
                                              isActive
                                                ? "bg-black text-white dark:bg-white dark:text-black font-semibold"
                                                : "text-black/75 dark:text-white/80 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10"
                                            }`}
                                          >
                                            <span className="truncate">{topic.title}</span>
                                            {isDone && (
                                              <span
                                                title="Completed"
                                                className="w-2 h-2 rounded-full bg-current shrink-0"
                                              />
                                            )}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            });
                          })()}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3.5 border-t border-black/15 dark:border-white/20">
          <div className="flex items-start gap-2 text-xs text-black/60 dark:text-white/60">
            <HardDrive className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Progress &amp; bookmarks are saved locally in this browser.</span>
          </div>
        </div>
      </aside>
    </>
  );
}
