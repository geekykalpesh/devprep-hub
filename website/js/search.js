/**
 * DevPrep Hub — Global Search Modal & Client-Side Markdown Indexer
 */

window.DevPrepSearch = (() => {
  let indexedDocs = [];
  let indexReady = false;
  let indexingPromise = null;
  let selectedIndex = 0;

  const modal = () => document.getElementById("search-modal");
  const input = () => document.getElementById("global-search-input");
  const resultsEl = () => document.getElementById("search-results");
  const statusEl = () => document.getElementById("search-index-status");

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function highlightMatch(text, query) {
    if (!query) return escapeHtml(text);
    const safeText = escapeHtml(text);
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(${escapedQuery})`, "gi");
    return safeText.replace(regex, "<mark>$1</mark>");
  }

  async function buildIndex() {
    if (indexReady) return indexedDocs;
    if (indexingPromise) return indexingPromise;

    indexingPromise = (async () => {
      const manifest = window.DEVPREP_MANIFEST;
      const entries = [];
      const tasks = [];

      for (const subject of manifest.subjects) {
        for (const topic of subject.topics) {
          tasks.push(
            window.DevPrepMarkdown.fetchMarkdown(topic.path)
              .then((raw) => {
                const headings = Array.from(raw.matchAll(/^#{1,3}\s+(.+)$/gm)).map((m) => m[1]);
                const questions = window.DevPrepMarkdown.extractInterviewQuestions(raw, topic, subject);
                entries.push({
                  topic,
                  subject,
                  headings,
                  body: raw.replace(/[#*`>_~-]/g, " "),
                  questions,
                });
              })
              .catch(() => {
                entries.push({
                  topic,
                  subject,
                  headings: [],
                  body: "",
                  questions: [],
                });
              })
          );
        }
      }

      await Promise.all(tasks);
      indexedDocs = entries;
      indexReady = true;
      if (statusEl()) {
        statusEl().textContent = `${indexedDocs.length} topics indexed`;
      }
      return indexedDocs;
    })();

    return indexingPromise;
  }

  function getExtractedQuestions() {
    return indexedDocs.flatMap((doc) => doc.questions);
  }

  function findSnippet(doc, query) {
    const q = query.toLowerCase();
    const matchedHeading = doc.headings.find((h) => h.toLowerCase().includes(q));
    if (matchedHeading) return `Section: ${matchedHeading}`;

    const matchedQ = doc.questions.find((item) => item.question.toLowerCase().includes(q));
    if (matchedQ) return `Q: ${matchedQ.question}`;

    const idx = doc.body.toLowerCase().indexOf(q);
    if (idx !== -1) {
      const start = Math.max(0, idx - 35);
      const end = Math.min(doc.body.length, idx + 85);
      return `...${doc.body.slice(start, end).trim()}...`;
    }

    return `${doc.subject.name} • ${doc.topic.difficulty} • ${doc.topic.tags.join(", ")}`;
  }

  function renderResults(query) {
    const container = resultsEl();
    if (!container) return;
    container.innerHTML = "";
    selectedIndex = 0;

    const q = query.trim().toLowerCase();
    const source = indexReady
      ? indexedDocs
      : window.DEVPREP_MANIFEST.subjects.flatMap((s) =>
          s.topics.map((t) => ({ topic: t, subject: s, headings: [], body: "", questions: [] }))
        );

    const matches = q
      ? source.filter((doc) => {
          return (
            doc.topic.title.toLowerCase().includes(q) ||
            doc.subject.name.toLowerCase().includes(q) ||
            doc.topic.tags.some((tag) => tag.toLowerCase().includes(q)) ||
            doc.headings.some((h) => h.toLowerCase().includes(q)) ||
            doc.body.toLowerCase().includes(q)
          );
        })
      : source.slice(0, 8);

    if (matches.length === 0) {
      container.innerHTML = `
        <div class="reader-state" style="border:none; padding: 28px 12px;">
          <p class="muted" style="margin:0;">No results found for "<strong>${escapeHtml(query)}</strong>".</p>
        </div>
      `;
      return;
    }

    // Group by subject
    const grouped = new Map();
    matches.slice(0, 20).forEach((doc) => {
      if (!grouped.has(doc.subject.name)) grouped.set(doc.subject.name, []);
      grouped.get(doc.subject.name).push(doc);
    });

    let itemIdx = 0;
    grouped.forEach((docs, subjectName) => {
      const groupTitle = document.createElement("div");
      groupTitle.className = "search-group-title";
      groupTitle.textContent = subjectName;
      container.appendChild(groupTitle);

      docs.forEach((doc) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `search-result-item${itemIdx === 0 ? " selected" : ""}`;
        btn.dataset.topicId = doc.topic.id;
        btn.dataset.index = String(itemIdx);

        const snippet = findSnippet(doc, q);
        btn.innerHTML = `
          <div><strong>${highlightMatch(doc.topic.title, q)}</strong></div>
          <div class="search-result-snippet">${highlightMatch(snippet, q)}</div>
        `;

        btn.addEventListener("click", () => {
          closeModal();
          window.DevPrepNav.openTopic(doc.topic.id);
        });

        container.appendChild(btn);
        itemIdx += 1;
      });
    });
  }

  function openModal() {
    const m = modal();
    if (!m) return;
    m.classList.remove("hidden");
    const inp = input();
    if (inp) {
      inp.value = "";
      inp.focus();
    }
    if (statusEl() && !indexReady) {
      statusEl().textContent = "Indexing notes...";
    }
    renderResults("");
    buildIndex().then(() => {
      if (!m.classList.contains("hidden") && inp) {
        renderResults(inp.value);
      }
    });
  }

  function closeModal() {
    const m = modal();
    if (m) m.classList.add("hidden");
  }

  function moveSelection(delta) {
    const items = Array.from(resultsEl().querySelectorAll(".search-result-item"));
    if (items.length === 0) return;
    items[selectedIndex]?.classList.remove("selected");
    selectedIndex = (selectedIndex + delta + items.length) % items.length;
    items[selectedIndex]?.classList.add("selected");
    items[selectedIndex]?.scrollIntoView({ block: "nearest" });
  }

  function init() {
    const openBtn = document.getElementById("open-search-btn");
    const m = modal();
    const inp = input();

    openBtn?.addEventListener("click", openModal);
    m?.addEventListener("click", (e) => {
      if (e.target === m) closeModal();
    });

    inp?.addEventListener("input", () => renderResults(inp.value));

    inp?.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        moveSelection(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        moveSelection(-1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const items = resultsEl().querySelectorAll(".search-result-item");
        items[selectedIndex]?.click();
      } else if (e.key === "Escape") {
        closeModal();
      }
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (m?.classList.contains("hidden")) {
          openModal();
        } else {
          closeModal();
        }
      } else if (e.key === "Escape" && !m?.classList.contains("hidden")) {
        closeModal();
      }
    });
  }

  return {
    init,
    buildIndex,
    openModal,
    closeModal,
    getExtractedQuestions,
  };
})();
