import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "devprep_hub_react_v1";

const DEFAULT_STATE = {
  completed: [],
  bookmarks: [],
  recent: [],
  masteredQuestions: [],
  reviewQuestions: [],
  theme: "dark",
};

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      completed: Array.isArray(parsed.completed) ? parsed.completed : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      recent: Array.isArray(parsed.recent) ? parsed.recent : [],
      masteredQuestions: Array.isArray(parsed.masteredQuestions) ? parsed.masteredQuestions : [],
      reviewQuestions: Array.isArray(parsed.reviewQuestions) ? parsed.reviewQuestions : [],
      theme: parsed.theme === "light" ? "light" : "dark",
    };
  } catch {
    return DEFAULT_STATE;
  }
}

/**
 * Manages local browser progress, bookmarks, question confidence, and theme.
 * Note: Stored in localStorage only (not synced across devices or users).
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
    if (state.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [state.theme]);

  const toggleCompleted = useCallback((topicId) => {
    setState((prev) => {
      const exists = prev.completed.includes(topicId);
      return {
        ...prev,
        completed: exists
          ? prev.completed.filter((id) => id !== topicId)
          : [...prev.completed, topicId],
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
      };
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === "dark" ? "light" : "dark",
    }));
  }, []);

  return {
    state,
    toggleCompleted,
    toggleBookmark,
    recordVisit,
    markQuestionConfidence,
    toggleTheme,
  };
}
