import { useCallback, useEffect, useState } from "react";
import { DEFAULT_THEME_ID, getThemeById, isValidThemeId } from "../data/themes";

const STORAGE_KEY = "devprep_hub_react_v1";

function getTodayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function bumpStreak(streak) {
  const today = getTodayKey();
  const prev = streak && typeof streak === "object" ? streak : { count: 0, lastActiveDate: null };
  if (prev.lastActiveDate === today) return prev;
  if (prev.lastActiveDate === getYesterdayKey()) {
    return { count: (prev.count || 0) + 1, lastActiveDate: today };
  }
  return { count: 1, lastActiveDate: today };
}

function bumpActivity(activity) {
  const today = getTodayKey();
  const base = activity && typeof activity === "object" && !Array.isArray(activity) ? activity : {};
  return {
    ...base,
    [today]: (typeof base[today] === "number" ? base[today] : 0) + 1,
  };
}

const VALID_FONT_SIZES = ["sm", "md", "lg"];

const DEFAULT_STATE = {
  completed: [],
  bookmarks: [],
  recent: [],
  masteredQuestions: [],
  reviewQuestions: [],
  notes: {},
  activity: {},
  streak: { count: 0, lastActiveDate: null },
  fontSize: "md",
  theme: DEFAULT_THEME_ID,
};

function sanitizeState(parsed) {
  if (!parsed || typeof parsed !== "object") return DEFAULT_STATE;
  const rawNotes = parsed.notes && typeof parsed.notes === "object" && !Array.isArray(parsed.notes)
    ? parsed.notes
    : {};
  const notes = {};
  for (const [k, v] of Object.entries(rawNotes)) {
    if (typeof v === "string") notes[k] = v;
  }
  const rawActivity =
    parsed.activity && typeof parsed.activity === "object" && !Array.isArray(parsed.activity)
      ? parsed.activity
      : {};
  const activity = {};
  for (const [k, v] of Object.entries(rawActivity)) {
    if (typeof v === "number" && v > 0) activity[k] = v;
  }
  const rawStreak = parsed.streak && typeof parsed.streak === "object" ? parsed.streak : {};
  return {
    completed: Array.isArray(parsed.completed) ? parsed.completed : [],
    bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
    recent: Array.isArray(parsed.recent) ? parsed.recent : [],
    masteredQuestions: Array.isArray(parsed.masteredQuestions) ? parsed.masteredQuestions : [],
    reviewQuestions: Array.isArray(parsed.reviewQuestions) ? parsed.reviewQuestions : [],
    notes,
    activity,
    streak: {
      count: typeof rawStreak.count === "number" && rawStreak.count >= 0 ? rawStreak.count : 0,
      lastActiveDate: typeof rawStreak.lastActiveDate === "string" ? rawStreak.lastActiveDate : null,
    },
    fontSize: VALID_FONT_SIZES.includes(parsed.fontSize) ? parsed.fontSize : "md",
    theme: isValidThemeId(parsed.theme) ? parsed.theme : DEFAULT_THEME_ID,
  };
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return sanitizeState(JSON.parse(raw));
  } catch {
    return DEFAULT_STATE;
  }
}

/**
 * Manages local browser progress, bookmarks, question confidence, notes,
 * daily study streak, reading font size, backup/restore, and theme.
 */
export function useProgress() {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    const active = getThemeById(state.theme);
    root.setAttribute("data-theme", active.id);
    if (active.isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [state.theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-font-size", state.fontSize || "md");
  }, [state.fontSize]);

  const toggleCompleted = useCallback((topicId) => {
    setState((prev) => {
      const exists = prev.completed.includes(topicId);
      return {
        ...prev,
        completed: exists
          ? prev.completed.filter((id) => id !== topicId)
          : [...prev.completed, topicId],
        streak: exists ? prev.streak : bumpStreak(prev.streak),
        activity: exists ? prev.activity : bumpActivity(prev.activity),
      };
    });
  }, []);

  const toggleBookmark = useCallback((topicId) => {
    setState((prev) => {
      const exists = prev.bookmarks.includes(topicId);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== topicId)
          : [...prev.bookmarks, topicId],
      };
    });
  }, []);

  const recordVisit = useCallback((topicId) => {
    setState((prev) => ({
      ...prev,
      recent: [topicId, ...prev.recent.filter((id) => id !== topicId)].slice(0, 6),
      streak: bumpStreak(prev.streak),
      activity: bumpActivity(prev.activity),
    }));
  }, []);

  const markQuestionConfidence = useCallback((questionKey, confidence) => {
    setState((prev) => {
      const mastered = prev.masteredQuestions.filter((k) => k !== questionKey);
      const review = prev.reviewQuestions.filter((k) => k !== questionKey);
      if (confidence === "mastered") mastered.push(questionKey);
      if (confidence === "review") review.push(questionKey);
      return {
        ...prev,
        masteredQuestions: mastered,
        reviewQuestions: review,
        streak: bumpStreak(prev.streak),
        activity: bumpActivity(prev.activity),
      };
    });
  }, []);

  const setNote = useCallback((topicId, text) => {
    setState((prev) => {
      const nextNotes = { ...prev.notes };
      if (!text || !text.trim()) {
        delete nextNotes[topicId];
      } else {
        nextNotes[topicId] = text;
      }
      return {
        ...prev,
        notes: nextNotes,
      };
    });
  }, []);

  const setFontSize = useCallback((size) => {
    if (!VALID_FONT_SIZES.includes(size)) return;
    setState((prev) => ({
      ...prev,
      fontSize: size,
    }));
  }, []);

  const setTheme = useCallback((themeId) => {
    if (!isValidThemeId(themeId)) return;
    setState((prev) => ({
      ...prev,
      theme: themeId,
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: getThemeById(prev.theme).isDark ? "light" : "dark",
    }));
  }, []);

  const exportProgress = useCallback(() => {
    const payload = {
      app: "devprep-hub",
      version: 1,
      exportedAt: new Date().toISOString(),
      data: state,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `devprep-hub-backup-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importProgress = useCallback((jsonText) => {
    try {
      const parsed = JSON.parse(jsonText);
      const source = parsed && parsed.data && typeof parsed.data === "object" ? parsed.data : parsed;
      const clean = sanitizeState(source);
      setState(clean);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || "Invalid JSON backup file." };
    }
  }, []);

  return {
    state,
    toggleCompleted,
    toggleBookmark,
    recordVisit,
    markQuestionConfidence,
    setNote,
    setFontSize,
    setTheme,
    toggleTheme,
    exportProgress,
    importProgress,
  };
}
