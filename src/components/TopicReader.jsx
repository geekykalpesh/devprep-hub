import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Clock,
  Lightbulb,
  Mic,
} from "lucide-react";
import { useState } from "react";
import { SUBJECTS } from "../data/curriculum";
import { CodeBlock } from "./CodeBlock";
import { MediaSlot } from "./MediaSlot";
import { TopicVisualizer } from "./Visualizers";

export function TopicReader({
  topic,
  prevTopic,
  nextTopic,
  isCompleted,
  isBookmarked,
  onToggleCompleted,
  onToggleBookmark,
  onSelectTopic,
}) {
  const [openQuestions, setOpenQuestions] = useState({});
  const subject = SUBJECTS.find((s) => s.id === topic.subjectId);

  const toggleQ = (idx) => {
    setOpenQuestions((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <article key={topic.id} className="max-w-4xl mx-auto space-y-7 animate-fade-in-up">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-indigo-600 dark:text-sky-400">{subject?.name}</span>
          <span>/</span>
          <span className="text-slate-900 dark:text-slate-200 font-medium">{topic.title}</span>
          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium">
            {topic.difficulty}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {topic.readTime}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleBookmark(topic.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
              isBookmarked
                ? "bg-amber-500/15 border-amber-500/35 text-amber-500"
                : "bg-white dark:bg-[#151C2B] border-slate-200 dark:border-slate-700 hover:border-slate-400"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {isBookmarked ? "Bookmarked" : "Bookmark"}
          </button>

          <button
            type="button"
            onClick={() => onToggleCompleted(topic.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
              isCompleted
                ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-500"
                : "bg-indigo-600 hover:bg-indigo-500 border-transparent text-white"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isCompleted ? "Completed" : "Mark Completed"}
          </button>
        </div>
      </div>

      {/* Title & Core Definition */}
      <header className="space-y-3">
        <h1 className="text-3xl font-extrabold tracking-tight">{topic.title}</h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {topic.definition}
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          <strong className="text-slate-700 dark:text-slate-200">Why it matters:</strong>{" "}
          {topic.whyItMatters}
        </p>
      </header>

      {/* Memory Hook: Simple Analogy */}
      <section className="rounded-2xl p-5 border border-amber-500/30 bg-amber-500/10">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1.5">
          <Lightbulb className="w-4 h-4" />
          <span>Simple Analogy (Remember Forever)</span>
        </div>
        <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed">
          {topic.simpleAnalogy}
        </p>
      </section>

      {/* Spoken 30-Second Interview Pitch */}
      <section className="rounded-2xl p-5 border border-sky-500/30 bg-sky-500/10">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 mb-1.5">
          <Mic className="w-4 h-4" />
          <span>How to Explain This in an Interview (30-Second Pitch)</span>
        </div>
        <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed italic">
          "{topic.interviewPitch}"
        </p>
      </section>

      {/* Interactive Visualizer (when available) */}
      {topic.visualizer && <TopicVisualizer type={topic.visualizer} />}

      {/* Lazy-loaded Images / Videos (when present) */}
      <MediaSlot media={topic.media} />

      {/* Visual Step-by-Step Flow */}
      {topic.flowSteps?.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold">How It Works (Step-by-Step Flow)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {topic.flowSteps.map((step, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C2B] text-xs sm:text-sm font-medium flex items-start gap-2.5"
              >
                <span className="w-5 h-5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 grid place-items-center text-[11px] font-bold shrink-0">
                  {i + 1}
                </span>
                <span>{step}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Practical Code Example + Walkthrough */}
      {topic.codeExample && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Practical Code Example</h2>
          <CodeBlock
            title={topic.codeExample.title}
            language={topic.codeExample.language}
            code={topic.codeExample.code}
          />
          {topic.codeWalkthrough?.length > 0 && (
            <ul className="space-y-1.5 pl-4 list-disc text-sm text-slate-600 dark:text-slate-300">
              {topic.codeWalkthrough.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Common Mistakes */}
      {topic.commonMistakes?.length > 0 && (
        <section className="rounded-2xl p-5 border border-rose-500/25 bg-rose-500/5 space-y-2.5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-rose-500 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Common Mistakes to Avoid
          </h2>
          <ul className="space-y-1.5 pl-4 list-disc text-sm text-slate-700 dark:text-slate-300">
            {topic.commonMistakes.map((m, idx) => (
              <li key={idx}>{m}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Interactive Interview Questions Accordion */}
      {topic.interviewQuestions?.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Interview Questions (Click to Reveal)</h2>
          <div className="space-y-2.5">
            {topic.interviewQuestions.map((iq, idx) => {
              const isOpen = Boolean(openQuestions[idx]);
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C2B] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleQ(idx)}
                    className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                        {iq.difficulty}
                      </span>
                      <span className="font-medium text-sm">{iq.question}</span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-sm text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800/80 animate-fade-in-up">
                      {iq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Prev / Next Topic Pagination */}
      <nav className="pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {prevTopic ? (
          <button
            type="button"
            onClick={() => onSelectTopic(prevTopic.id)}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C2B] hover:border-indigo-500/60 text-left cursor-pointer transition-colors"
          >
            <div className="text-xs text-slate-400 flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Previous
            </div>
            <div className="font-semibold text-sm mt-1">{prevTopic.title}</div>
          </button>
        ) : (
          <div />
        )}

        {nextTopic && (
          <button
            type="button"
            onClick={() => onSelectTopic(nextTopic.id)}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C2B] hover:border-indigo-500/60 text-right cursor-pointer transition-colors"
          >
            <div className="text-xs text-slate-400 flex items-center justify-end gap-1">
              Next <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="font-semibold text-sm mt-1">{nextTopic.title}</div>
          </button>
        )}
      </nav>
    </article>
  );
}
