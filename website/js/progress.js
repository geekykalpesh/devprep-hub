/**
 * DevPrep Hub — LocalStorage Progress, Bookmarks & Theme Manager
 * ---------------------------------------------------------------------------
 * Note: All state is stored locally in the current browser and is NOT
 * synchronized across devices or users.
 */

window.DevPrepProgress = (() => {
  const STORAGE_KEY = "devprep_hub_state_v1";

  const defaultState = () => ({
    completed: [],
    bookmarks: [],
    recent: [],
    theme: "dark",
  });

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        completed: Array.isArray(parsed.completed) ? parsed.completed : [],
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
        recent: Array.isArray(parsed.recent) ? parsed.recent : [],
        theme: parsed.theme === "light" ? "light" : "dark",
      };
    } catch {
      return defaultState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  function isCompleted(topicId) {
    return loadState().completed.includes(topicId);
  }

  function toggleCompleted(topicId) {
    const state = loadState();
    const idx = state.completed.indexOf(topicId);
    if (idx === -1) {
      state.completed.push(topicId);
    } else {
      state.completed.splice(idx, 1);
    }
    saveState(state);
    return idx === -1;
  }

  function isBookmarked(topicId) {
    return loadState().bookmarks.includes(topicId);
  }

  function toggleBookmark(topicId) {
    const state = loadState();
    const idx = state.bookmarks.indexOf(topicId);
    if (idx === -1) {
      state.bookmarks.push(topicId);
    } else {
      state.bookmarks.splice(idx, 1);
    }
    saveState(state);
    return idx === -1;
  }

  function recordVisit(topicId) {
    const state = loadState();
    state.recent = [topicId, ...state.recent.filter((id) => id !== topicId)].slice(0, 6);
    saveState(state);
  }

  function getTheme() {
    return loadState().theme;
  }

  function setTheme(theme) {
    const state = loadState();
    state.theme = theme === "light" ? "light" : "dark";
    saveState(state);
  }

  return {
    loadState,
    isCompleted,
    toggleCompleted,
    isBookmarked,
    toggleBookmark,
    recordVisit,
    getTheme,
    setTheme,
  };
})();
