/**
 * DevPrep Hub — Sidebar Navigation, Hash Routing & Topic Reader Controller
 */

window.DevPrepNav = (() => {
  let currentTopicId = null;

  function getFlatTopics() {
    const list = [];
    for (const subject of window.DEVPREP_MANIFEST.subjects) {
      for (const topic of subject.topics) {
        list.push({ ...topic, subject });
      }
    }
    return list;
  }

  function findTopicById(topicId) {
    return getFlatTopics().find((t) => t.id === topicId) || null;
  }

  function findTopicByFilename(filename) {
    return getFlatTopics().find((t) => t.path.endsWith(`/${filename}`) || t.path === filename) || null;
  }

  function closeMobileSidebar() {
    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    const menuBtn = document.getElementById("mobile-menu-btn");
    sidebar?.classList.remove("open");
    backdrop?.classList.add("hidden");
    menuBtn?.setAttribute("aria-expanded", "false");
  }

  function toggleMobileSidebar() {
    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    const menuBtn = document.getElementById("mobile-menu-btn");
    const isOpen = sidebar?.classList.toggle("open");
    backdrop?.classList.toggle("hidden", !isOpen);
    menuBtn?.setAttribute("aria-expanded", String(Boolean(isOpen)));
  }

  function setActiveView(viewId) {
    document.querySelectorAll(".view").forEach((el) => el.classList.add("hidden"));
    document.getElementById(viewId)?.classList.remove("hidden");

    document.getElementById("nav-dashboard-btn")?.classList.toggle("active", viewId === "view-dashboard");
    document.getElementById("sidebar-practice-btn")?.classList.toggle("active", viewId === "view-practice");

    if (viewId !== "view-reader") {
      currentTopicId = null;
      highlightActiveTopicInSidebar();
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function highlightActiveTopicInSidebar() {
    document.querySelectorAll(".topic-link-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.topicId === currentTopicId);
    });
  }

  function renderSidebar() {
    const tree = document.getElementById("sidebar-tree");
    if (!tree) return;
    tree.innerHTML = "";

    const manifest = window.DEVPREP_MANIFEST;
    const state = window.DevPrepProgress.loadState();

    manifest.categories.forEach((cat) => {
      const catEl = document.createElement("div");
      catEl.className = "sidebar-category";

      const titleEl = document.createElement("div");
      titleEl.className = "sidebar-category-title";
      titleEl.textContent = cat.name;
      catEl.appendChild(titleEl);

      cat.subjects.forEach((subjectId) => {
        const subject = manifest.subjects.find((s) => s.id === subjectId);
        if (!subject) return;

        const hasTopics = subject.topics.length > 0;
        const groupBtn = document.createElement("button");
        groupBtn.type = "button";
        groupBtn.className = "subject-group-btn";
        groupBtn.innerHTML = `
          <span class="subject-group-left">
            <i data-lucide="${subject.icon}"></i>
            <span>${subject.name}</span>
          </span>
          ${
            hasTopics
              ? `<span class="muted" style="font-size:11px;">${subject.topics.length}</span>`
              : `<span class="coming-soon-pill">Coming Soon</span>`
          }
        `;

        catEl.appendChild(groupBtn);

        if (hasTopics) {
          const linksWrap = document.createElement("div");
          linksWrap.className = "topic-links";

          subject.topics.forEach((topic) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "topic-link-btn";
            btn.dataset.topicId = topic.id;

            const isDone = state.completed.includes(topic.id);
            btn.innerHTML = `
              <span>${topic.title}</span>
              ${isDone ? '<span class="topic-status-dot" title="Completed"></span>' : ""}
            `;

            btn.addEventListener("click", () => {
              closeMobileSidebar();
              openTopic(topic.id);
            });

            linksWrap.appendChild(btn);
          });

          groupBtn.addEventListener("click", () => {
            linksWrap.classList.toggle("hidden");
          });

          catEl.appendChild(linksWrap);
        }
      });

      tree.appendChild(catEl);
    });

    highlightActiveTopicInSidebar();
    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  function updateReaderActionButtons(topicId) {
    const bookmarkBtn = document.getElementById("toggle-bookmark-btn");
    const completeBtn = document.getElementById("toggle-complete-btn");

    const bookmarked = window.DevPrepProgress.isBookmarked(topicId);
    const completed = window.DevPrepProgress.isCompleted(topicId);

    if (bookmarkBtn) {
      bookmarkBtn.innerHTML = `<i data-lucide="bookmark"></i><span>${bookmarked ? "Bookmarked" : "Bookmark"}</span>`;
      bookmarkBtn.classList.toggle("btn-secondary", bookmarked);
    }

    if (completeBtn) {
      completeBtn.innerHTML = `<i data-lucide="check-circle-2"></i><span>${completed ? "Completed" : "Mark Completed"}</span>`;
      completeBtn.classList.toggle("btn-success", completed);
      completeBtn.classList.toggle("btn-secondary", !completed);
    }

    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  function updatePagination(topicId) {
    const flat = getFlatTopics();
    const idx = flat.findIndex((t) => t.id === topicId);
    const prevBtn = document.getElementById("prev-topic-btn");
    const nextBtn = document.getElementById("next-topic-btn");

    if (idx > 0) {
      const prev = flat[idx - 1];
      prevBtn.classList.remove("hidden");
      document.getElementById("prev-topic-title").textContent = `${prev.subject.name}: ${prev.title}`;
      prevBtn.onclick = () => openTopic(prev.id);
    } else {
      prevBtn.classList.add("hidden");
    }

    if (idx !== -1 && idx < flat.length - 1) {
      const next = flat[idx + 1];
      nextBtn.classList.remove("hidden");
      document.getElementById("next-topic-title").textContent = `${next.subject.name}: ${next.title}`;
      nextBtn.onclick = () => openTopic(next.id);
    } else {
      nextBtn.classList.add("hidden");
    }
  }

  async function openTopic(topicId, updateHash = true) {
    const item = findTopicById(topicId);
    if (!item) {
      openDashboard();
      return;
    }

    currentTopicId = topicId;
    if (updateHash) {
      window.location.hash = `topic=${encodeURIComponent(topicId)}`;
    }

    setActiveView("view-reader");
    highlightActiveTopicInSidebar();
    window.DevPrepProgress.recordVisit(topicId);

    document.title = `${item.title} — DevPrep Hub`;

    const breadcrumbs = document.getElementById("reader-breadcrumbs");
    if (breadcrumbs) {
      breadcrumbs.innerHTML = `
        <span>${item.subject.name}</span>
        <span>/</span>
        <strong>${item.title}</strong>
        <span class="badge badge-${item.difficulty.toLowerCase()}">${item.difficulty}</span>
      `;
    }

    updateReaderActionButtons(topicId);
    updatePagination(topicId);

    const loadingEl = document.getElementById("reader-loading");
    const errorEl = document.getElementById("reader-error");
    const outputEl = document.getElementById("markdown-output");
    const tocEl = document.getElementById("toc-list");

    loadingEl?.classList.remove("hidden");
    errorEl?.classList.add("hidden");
    outputEl.innerHTML = "";
    tocEl.innerHTML = "";

    try {
      const md = await window.DevPrepMarkdown.fetchMarkdown(item.path);
      loadingEl?.classList.add("hidden");
      await window.DevPrepMarkdown.renderInto(outputEl, tocEl, md);
    } catch (err) {
      loadingEl?.classList.add("hidden");
      errorEl?.classList.remove("hidden");
      const msgEl = document.getElementById("reader-error-msg");
      if (msgEl) {
        msgEl.textContent = `Unable to load "${item.path}". (${err.message})`;
      }
    }
  }

  function openDashboard(updateHash = true) {
    if (updateHash) window.location.hash = "dashboard";
    document.title = "DevPrep Hub — Collaborative Developer Interview Preparation";
    setActiveView("view-dashboard");
    window.DevPrepApp.renderDashboard();
  }

  function openPractice(updateHash = true) {
    if (updateHash) window.location.hash = "practice";
    document.title = "Interview Practice Mode — DevPrep Hub";
    setActiveView("view-practice");
    window.DevPrepApp.openPracticeMode();
  }

  function handleHashRoute() {
    const hash = window.location.hash.replace(/^#/, "");
    if (hash.startsWith("topic=")) {
      const topicId = decodeURIComponent(hash.slice(6));
      openTopic(topicId, false);
    } else if (hash === "practice") {
      openPractice(false);
    } else {
      openDashboard(false);
    }
  }

  function init() {
    renderSidebar();

    document.getElementById("mobile-menu-btn")?.addEventListener("click", toggleMobileSidebar);
    document.getElementById("sidebar-backdrop")?.addEventListener("click", closeMobileSidebar);

    document.getElementById("brand-home-link")?.addEventListener("click", (e) => {
      e.preventDefault();
      closeMobileSidebar();
      openDashboard();
    });

    document.getElementById("nav-dashboard-btn")?.addEventListener("click", () => {
      closeMobileSidebar();
      openDashboard();
    });

    document.getElementById("sidebar-practice-btn")?.addEventListener("click", () => {
      closeMobileSidebar();
      openPractice();
    });

    document.getElementById("nav-practice-btn")?.addEventListener("click", () => {
      closeMobileSidebar();
      openPractice();
    });

    document.getElementById("error-back-dashboard")?.addEventListener("click", () => openDashboard());

    document.getElementById("toggle-bookmark-btn")?.addEventListener("click", () => {
      if (!currentTopicId) return;
      window.DevPrepProgress.toggleBookmark(currentTopicId);
      updateReaderActionButtons(currentTopicId);
    });

    document.getElementById("toggle-complete-btn")?.addEventListener("click", () => {
      if (!currentTopicId) return;
      window.DevPrepProgress.toggleCompleted(currentTopicId);
      updateReaderActionButtons(currentTopicId);
      renderSidebar();
    });

    window.addEventListener("hashchange", handleHashRoute);
    handleHashRoute();
  }

  return {
    init,
    renderSidebar,
    openTopic,
    openDashboard,
    openPractice,
    getFlatTopics,
    findTopicById,
    findTopicByFilename,
  };
})();
