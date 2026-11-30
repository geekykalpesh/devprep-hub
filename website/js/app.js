/**
 * DevPrep Hub — Dashboard, Interview Practice Mode & Theme Switcher
 */

window.DevPrepApp = (() => {
  let practiceQuestions = [];
  let filteredQuestions = [];
  let practiceIndex = 0;
  let attemptedSet = new Set();

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const hljsLink = document.getElementById("hljs-theme");
    if (hljsLink) {
      hljsLink.href =
        theme === "light"
          ? "https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/styles/github.min.css"
          : "https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/styles/github-dark.min.css";
    }
    const icon = document.getElementById("theme-icon");
    if (icon) {
      icon.setAttribute("data-lucide", theme === "light" ? "moon" : "sun");
      if (typeof lucide !== "undefined") lucide.createIcons();
    }
  }

  function renderMiniTopicList(containerId, topicIds, emptyMessage) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = "";

    const valid = topicIds
      .map((id) => window.DevPrepNav.findTopicById(id))
      .filter(Boolean);

    if (valid.length === 0) {
      el.innerHTML = `<p class="muted" style="margin:4px 0; font-size:13px;">${emptyMessage}</p>`;
      return;
    }

    valid.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "topic-mini-item";
      btn.innerHTML = `
        <span><strong>${item.title}</strong> <span class="muted">• ${item.subject.name}</span></span>
        <span class="badge badge-${item.difficulty.toLowerCase()}">${item.difficulty}</span>
      `;
      btn.addEventListener("click", () => window.DevPrepNav.openTopic(item.id));
      el.appendChild(btn);
    });
  }

  function renderDashboard() {
    const manifest = window.DEVPREP_MANIFEST;
    const state = window.DevPrepProgress.loadState();

    const activeSubjects = manifest.subjects.filter((s) => s.topics.length > 0);
    const allTopics = window.DevPrepNav.getFlatTopics();
    const totalTopics = allTopics.length;
    const completedCount = state.completed.filter((id) =>
      allTopics.some((t) => t.id === id)
    ).length;
    const completionPct = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

    const extractedQuestions = window.DevPrepSearch.getExtractedQuestions();
    const qCountLabel = extractedQuestions.length > 0 ? String(extractedQuestions.length) : "…";

    const statsEl = document.getElementById("dashboard-stats");
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="stat-card">
          <div class="stat-label"><span>Active Subjects</span><i data-lucide="layers"></i></div>
          <div class="stat-value">${activeSubjects.length}</div>
          <div class="stat-sub">${manifest.subjects.length - activeSubjects.length} coming soon</div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>Available Topics</span><i data-lucide="book-open"></i></div>
          <div class="stat-value">${totalTopics}</div>
          <div class="stat-sub">Markdown notes in docs/</div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>Interview Questions</span><i data-lucide="help-circle"></i></div>
          <div class="stat-value">${qCountLabel}</div>
          <div class="stat-sub">Extracted from notes</div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>Completed Topics</span><i data-lucide="check-circle-2"></i></div>
          <div class="stat-value">${completedCount} / ${totalTopics}</div>
          <div class="stat-sub">${completionPct}% complete (local)</div>
        </div>
      `;
    }

    renderMiniTopicList(
      "recent-topics-list",
      state.recent,
      "No topics opened yet. Pick a subject below to begin."
    );
    renderMiniTopicList(
      "bookmarked-topics-list",
      state.bookmarks,
      "No bookmarks yet. Bookmark difficult concepts while reading."
    );

    const grid = document.getElementById("subjects-grid");
    if (grid) {
      grid.innerHTML = "";
      activeSubjects.forEach((subject) => {
        const doneInSubject = subject.topics.filter((t) => state.completed.includes(t.id)).length;
        const pct = Math.round((doneInSubject / subject.topics.length) * 100);

        const card = document.createElement("button");
        card.type = "button";
        card.className = "subject-card";
        card.innerHTML = `
          <div class="subject-card-top">
            <span class="subject-icon"><i data-lucide="${subject.icon}"></i></span>
            <span class="badge">${subject.topics.length} topics</span>
          </div>
          <h3>${subject.name}</h3>
          <p>${subject.description}</p>
          <div class="progress-bar-track">
            <div class="progress-bar-fill" style="width: ${pct}%"></div>
          </div>
          <span class="muted" style="font-size:12px;">${doneInSubject} of ${subject.topics.length} completed</span>
        `;

        card.addEventListener("click", () => {
          if (subject.topics[0]) {
            window.DevPrepNav.openTopic(subject.topics[0].id);
          }
        });

        grid.appendChild(card);
      });
    }

    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  function populatePracticeSubjectFilter() {
    const select = document.getElementById("practice-subject-filter");
    if (!select) return;
    const current = select.value;
    select.innerHTML = '<option value="all">All Subjects</option>';
    window.DEVPREP_MANIFEST.subjects
      .filter((s) => s.topics.length > 0)
      .forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s.id;
        opt.textContent = s.name;
        select.appendChild(opt);
      });
    select.value = current || "all";
  }

  function applyPracticeFilters() {
    const subjectVal = document.getElementById("practice-subject-filter")?.value || "all";
    const diffVal = document.getElementById("practice-difficulty-filter")?.value || "all";

    filteredQuestions = practiceQuestions.filter((q) => {
      const matchSub = subjectVal === "all" || q.subjectId === subjectVal;
      const matchDiff = diffVal === "all" || q.difficulty === diffVal;
      return matchSub && matchDiff;
    });

    practiceIndex = 0;
    renderPracticeCard();
  }

  function renderPracticeCard() {
    const card = document.getElementById("practice-card");
    const empty = document.getElementById("practice-empty");
    const counter = document.getElementById("practice-counter");
    const attempted = document.getElementById("practice-attempted");

    if (attempted) {
      attempted.textContent = `Attempted this session: ${attemptedSet.size}`;
    }

    if (filteredQuestions.length === 0) {
      card?.classList.add("hidden");
      empty?.classList.remove("hidden");
      if (counter) counter.textContent = "Question 0 of 0";
      return;
    }

    empty?.classList.add("hidden");
    card?.classList.remove("hidden");

    const q = filteredQuestions[practiceIndex];
    if (counter) {
      counter.textContent = `Question ${practiceIndex + 1} of ${filteredQuestions.length}`;
    }

    document.getElementById("practice-badge-subject").textContent = q.subjectName;
    const diffBadge = document.getElementById("practice-badge-difficulty");
    diffBadge.textContent = q.difficulty;
    diffBadge.className = `badge badge-${q.difficulty.toLowerCase()}`;
    document.getElementById("practice-badge-topic").textContent = q.topicTitle;
    document.getElementById("practice-question-text").textContent = q.question;

    const answerBox = document.getElementById("practice-answer-box");
    answerBox.classList.add("hidden");
    const rawHtml = typeof marked !== "undefined" ? marked.parse(q.answer) : q.answer;
    document.getElementById("practice-answer-text").innerHTML =
      typeof DOMPurify !== "undefined" ? DOMPurify.sanitize(rawHtml) : rawHtml;

    document.getElementById("practice-reveal-btn").innerHTML =
      '<i data-lucide="eye"></i><span>Reveal Answer</span>';
    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  async function openPracticeMode() {
    populatePracticeSubjectFilter();
    const loading = document.getElementById("practice-loading");
    const card = document.getElementById("practice-card");

    if (practiceQuestions.length === 0) {
      loading?.classList.remove("hidden");
      card?.classList.add("hidden");
      await window.DevPrepSearch.buildIndex();
      practiceQuestions = window.DevPrepSearch.getExtractedQuestions();
      loading?.classList.add("hidden");
    }

    applyPracticeFilters();
  }

  function init() {
    applyTheme(window.DevPrepProgress.getTheme());

    document.getElementById("theme-toggle-btn")?.addEventListener("click", () => {
      const next = window.DevPrepProgress.getTheme() === "dark" ? "light" : "dark";
      window.DevPrepProgress.setTheme(next);
      applyTheme(next);
    });

    document.getElementById("hero-start-btn")?.addEventListener("click", () => {
      const first = window.DevPrepNav.getFlatTopics()[0];
      if (first) window.DevPrepNav.openTopic(first.id);
    });

    document.getElementById("hero-practice-btn")?.addEventListener("click", () => {
      window.DevPrepNav.openPractice();
    });

    document.getElementById("practice-subject-filter")?.addEventListener("change", applyPracticeFilters);
    document.getElementById("practice-difficulty-filter")?.addEventListener("change", applyPracticeFilters);

    document.getElementById("practice-reveal-btn")?.addEventListener("click", () => {
      const box = document.getElementById("practice-answer-box");
      const isHidden = box?.classList.toggle("hidden");
      if (!isHidden && filteredQuestions[practiceIndex]) {
        attemptedSet.add(`${filteredQuestions[practiceIndex].topicId}::${filteredQuestions[practiceIndex].question}`);
        document.getElementById("practice-attempted").textContent = `Attempted this session: ${attemptedSet.size}`;
      }
      const btn = document.getElementById("practice-reveal-btn");
      if (btn) {
        btn.innerHTML = isHidden
          ? '<i data-lucide="eye"></i><span>Reveal Answer</span>'
          : '<i data-lucide="eye-off"></i><span>Hide Answer</span>';
        if (typeof lucide !== "undefined") lucide.createIcons();
      }
    });

    document.getElementById("practice-prev-btn")?.addEventListener("click", () => {
      if (filteredQuestions.length === 0) return;
      practiceIndex = (practiceIndex - 1 + filteredQuestions.length) % filteredQuestions.length;
      renderPracticeCard();
    });

    document.getElementById("practice-next-btn")?.addEventListener("click", () => {
      if (filteredQuestions.length === 0) return;
      practiceIndex = (practiceIndex + 1) % filteredQuestions.length;
      renderPracticeCard();
    });

    window.DevPrepSearch.init();
    window.DevPrepNav.init();
    renderDashboard();

    // Pre-index Markdown files in the background so question counts & search are instant
    window.DevPrepSearch.buildIndex().then(() => {
      if (!document.getElementById("view-dashboard")?.classList.contains("hidden")) {
        renderDashboard();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    renderDashboard,
    openPracticeMode,
  };
})();
