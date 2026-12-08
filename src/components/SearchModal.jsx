import { Search, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { SUBJECTS } from "../data/curriculum";

export function SearchModal({ onClose, topics, onSelectTopic }) {
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return topics.slice(0, 8);
    return topics
      .filter((t) => {
        const subName = SUBJECTS.find((s) => s.id === t.subjectId)?.name || "";
        return (
          t.title.toLowerCase().includes(q) ||
          subName.toLowerCase().includes(q) ||
          (t.simpleAnalogy || "").toLowerCase().includes(q) ||
          (t.interviewPitch || "").toLowerCase().includes(q) ||
          (t.tags || []).some((tag) => tag.toLowerCase().includes(q)) ||
          (t.questions || []).some((qn) =>
            (typeof qn === "string" ? qn : `${qn.question} ${qn.answer || ""}`)
              .toLowerCase()
              .includes(q)
          ) ||
          (t.interviewQuestions || []).some((iq) => iq.question.toLowerCase().includes(q))
        );
      })
      .slice(0, 16);
  }, [query, topics]);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (results.length > 0) setSelectedIdx((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (results.length > 0) setSelectedIdx((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === "Enter" && results[selectedIdx]) {
      e.preventDefault();
      onSelectTopic(results[selectedIdx].id);
      onClose();
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-start justify-center pt-[10vh] px-4"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-black/20 dark:border-white/25 bg-white dark:bg-black text-black dark:text-white shadow-2xl overflow-hidden animate-fade-in-up">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-black/15 dark:border-white/20">
          <Search className="w-5 h-5 text-black/60 dark:text-white/70" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search topics, analogies, 30s pitches, interview questions..."
            className="flex-1 bg-transparent outline-none text-sm text-black dark:text-white placeholder:text-black/50 dark:placeholder:text-white/50"
          />
          <kbd className="text-[11px] px-2 py-0.5 rounded bg-black/5 dark:bg-white/10 text-black dark:text-white border border-black/15 dark:border-white/20">
            ESC
          </kbd>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-black/60 dark:text-white/60">
              No matching topics found for "{query}".
            </div>
          ) : (
            results.map((topic, idx) => {
              const subject = SUBJECTS.find((s) => s.id === topic.subjectId);
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => {
                    onSelectTopic(topic.id);
                    onClose();
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? "bg-black text-white dark:bg-white dark:text-black"
                      : "hover:bg-black/5 dark:hover:bg-white/10 text-black dark:text-white"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm flex items-center gap-2">
                      <span>{topic.title}</span>
                      {topic.visualizer && (
                        <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border border-current opacity-80">
                          <Sparkles className="w-2.5 h-2.5" /> Interactive
                        </span>
                      )}
                    </div>
                    <div className="text-xs opacity-70 truncate mt-0.5">
                      {subject?.name} •{" "}
                      {topic.simpleAnalogy ||
                        (typeof topic.questions?.[0] === "string"
                          ? topic.questions[0]
                          : topic.questions?.[0]?.question) ||
                        ""}
                    </div>
                  </div>
                  <span className="text-[11px] px-2 py-0.5 rounded-full border border-current opacity-75 shrink-0">
                    {topic.difficulty}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 bg-white dark:bg-black border-t border-black/15 dark:border-white/20 flex items-center justify-between text-xs text-black/60 dark:text-white/60">
          <span>↑↓ Navigate • Enter to open</span>
          <span>{topics.length} interactive topics</span>
        </div>
      </div>
    </div>
  );
}
