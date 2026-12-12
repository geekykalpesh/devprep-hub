import {
  Check,
  List,
  NotebookPen,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * Auto-saved personal notes box stored locally per topic.
 */
export function TopicNotes({ topicId, initialNote = "", onSaveNote }) {
  const [text, setText] = useState(initialNote);
  const [savedFlag, setSavedFlag] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current);
    };
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setText(val);
    setSavedFlag(false);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      onSaveNote?.(topicId, val);
      setSavedFlag(true);
      setTimeout(() => setSavedFlag(false), 1600);
    }, 350);
  };

  return (
    <section className="rounded-2xl border border-black/15 dark:border-white/20 bg-white dark:bg-black p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold flex items-center gap-2 text-black dark:text-white">
          <NotebookPen className="w-4 h-4" />
          My Interview Notes
        </h3>
        <span className="text-[11px] text-black/55 dark:text-white/55 flex items-center gap-1">
          {savedFlag ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Saved locally
            </>
          ) : (
            "Auto-saves in this browser"
          )}
        </span>
      </div>
      <textarea
        value={text}
        onChange={handleChange}
        rows={3}
        placeholder="Write your own shortcut, tricky follow-up question, or real-project example to remember..."
        className="w-full rounded-xl border border-black/15 dark:border-white/20 bg-black/5 dark:bg-white/5 px-3.5 py-2.5 text-sm leading-relaxed text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 outline-none focus:border-black dark:focus:border-white transition-colors resize-y"
      />
    </section>
  );
}

/**
 * 30-second countdown practice timer + Web Speech API Read Aloud controls.
 */
export function PitchCoach({ text }) {
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [running, setRunning] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const canSpeak =
    typeof window !== "undefined" && "speechSynthesis" in window && Boolean(text);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeak = () => {
    if (!canSpeak) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.98;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => {
          if (secondsLeft === 0) setSecondsLeft(30);
          setRunning((r) => !r);
        }}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-black/20 dark:border-white/25 bg-white dark:bg-black hover:bg-black/5 dark:hover:bg-white/10 text-xs font-semibold cursor-pointer transition-colors"
      >
        {running ? <Pause className="w-3.5 h-3.5" /> : <Timer className="w-3.5 h-3.5" />}
        <span className="tabular-nums">{secondsLeft}s</span>
        {running ? <span className="hidden sm:inline">Pause</span> : <Play className="w-3 h-3 fill-current" />}
      </button>

      {secondsLeft !== 30 && (
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(30);
          }}
          title="Reset timer"
          aria-label="Reset pitch timer"
          className="p-1.5 rounded-lg border border-black/15 dark:border-white/20 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      )}

      {canSpeak && (
        <button
          type="button"
          onClick={toggleSpeak}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-black/20 dark:border-white/25 bg-white dark:bg-black hover:bg-black/5 dark:hover:bg-white/10 text-xs font-semibold cursor-pointer transition-colors"
        >
          {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          <span>{speaking ? "Stop Audio" : "Read Aloud"}</span>
        </button>
      )}
    </div>
  );
}

/**
 * Compact collapsible "On This Page" jump menu for multi-question topics.
 */
export function TopicJumpBar({ items }) {
  const [open, setOpen] = useState(false);
  if (!items || items.length < 3) return null;

  return (
    <div className="rounded-xl border border-black/15 dark:border-white/20 bg-black/5 dark:bg-white/5 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full px-3.5 py-2 flex items-center justify-between text-xs font-semibold text-black/75 dark:text-white/80 hover:text-black dark:hover:text-white cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          <List className="w-3.5 h-3.5" />
          On This Page ({items.length} questions)
        </span>
        <span className="text-[11px] opacity-65">{open ? "Hide" : "Show"}</span>
      </button>
      {open && (
        <div className="px-3.5 pb-3 pt-1 border-t border-black/10 dark:border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {items.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="text-xs px-2 py-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-black/75 dark:text-white/75 hover:text-black dark:hover:text-white truncate transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
