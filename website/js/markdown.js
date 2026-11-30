/**
 * DevPrep Hub — Markdown Loader, Sanitizer, Highlighter & Question Extractor
 */

window.DevPrepMarkdown = (() => {
  const cache = new Map();
  let scrollObserver = null;

  /**
   * Resolve base path to `docs/` for both local `/website/` serving and
   * GitHub Pages root deployment (`_site/docs/`).
   */
  function getDocsBaseCandidates() {
    if (window.location.pathname.includes("/website/")) {
      return ["../docs/", "./docs/"];
    }
    return ["./docs/", "../docs/"];
  }

  async function fetchMarkdown(relativePath) {
    if (cache.has(relativePath)) {
      return cache.get(relativePath);
    }

    const bases = getDocsBaseCandidates();
    let lastError = null;

    for (const base of bases) {
      try {
        const response = await fetch(`${base}${relativePath}`);
        if (response.ok) {
          const text = await response.text();
          cache.set(relativePath, text);
          return text;
        }
        lastError = new Error(`HTTP ${response.status} while loading ${base}${relativePath}`);
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError || new Error(`Unable to load ${relativePath}`);
  }

  function configureMarked() {
    if (typeof marked === "undefined") return;
    marked.setOptions({
      gfm: true,
      breaks: false,
    });
  }

  function slugify(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  }

  async function renderInto(containerEl, tocEl, markdownText) {
    configureMarked();

    const rawHtml = marked.parse(markdownText);
    const cleanHtml =
      typeof DOMPurify !== "undefined"
        ? DOMPurify.sanitize(rawHtml, {
            USE_PROFILES: { html: true },
          })
        : rawHtml;

    containerEl.innerHTML = cleanHtml;

    // Transform mermaid code blocks into .mermaid containers
    const mermaidBlocks = containerEl.querySelectorAll("pre code.language-mermaid");
    mermaidBlocks.forEach((codeEl) => {
      const pre = codeEl.parentElement;
      const div = document.createElement("div");
      div.className = "mermaid";
      div.textContent = codeEl.textContent;
      pre.replaceWith(div);
    });

    // Syntax highlighting for remaining code blocks
    if (typeof hljs !== "undefined") {
      containerEl.querySelectorAll("pre code").forEach((block) => {
        hljs.highlightElement(block);
      });
    }

    // Render Mermaid diagrams safely
    if (typeof mermaid !== "undefined") {
      const theme = window.DevPrepProgress.getTheme() === "light" ? "default" : "dark";
      mermaid.initialize({ startOnLoad: false, theme, securityLevel: "strict" });
      const diagrams = containerEl.querySelectorAll(".mermaid");
      if (diagrams.length > 0) {
        try {
          await mermaid.run({ nodes: diagrams });
        } catch {
          // Leave text fallback if mermaid syntax fails
        }
      }
    }

    // Rewrite relative .md links inside notes so clicking them navigates inside the app
    containerEl.querySelectorAll("a[href]").forEach((anchor) => {
      const href = anchor.getAttribute("href");
      if (!href) return;
      if (href.startsWith("http://") || href.startsWith("https://")) {
        anchor.setAttribute("target", "_blank");
        anchor.setAttribute("rel", "noopener noreferrer");
      } else if (href.endsWith(".md")) {
        anchor.addEventListener("click", (e) => {
          e.preventDefault();
          const filename = href.split("/").pop();
          const targetTopic = window.DevPrepNav.findTopicByFilename(filename);
          if (targetTopic) {
            window.DevPrepNav.openTopic(targetTopic.id);
          }
        });
      }
    });

    buildToc(containerEl, tocEl);
  }

  function buildToc(containerEl, tocEl) {
    if (!tocEl) return;
    tocEl.innerHTML = "";

    if (scrollObserver) {
      scrollObserver.disconnect();
    }

    const headings = Array.from(containerEl.querySelectorAll("h2, h3"));
    if (headings.length === 0) {
      tocEl.innerHTML = '<span class="muted" style="font-size:12px;">No sections</span>';
      return;
    }

    const links = [];
    headings.forEach((heading, index) => {
      const id = slugify(heading.textContent) || `section-${index}`;
      heading.id = id;

      const link = document.createElement("a");
      link.href = `#${id}`;
      link.textContent = heading.textContent;
      link.className = `toc-link depth-${heading.tagName === "H3" ? 3 : 2}`;
      link.addEventListener("click", (e) => {
        e.preventDefault();
        heading.scrollIntoView({ behavior: "smooth", block: "start" });
      });

      tocEl.appendChild(link);
      links.push({ id, link });
    });

    scrollObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((item) => item.link.classList.remove("active"));
            const active = links.find((item) => item.id === entry.target.id);
            if (active) active.link.classList.add("active");
          }
        });
      },
      { rootMargin: "-80px 0px -70% 0px" }
    );

    headings.forEach((h) => scrollObserver.observe(h));
  }

  /**
   * Extract Beginner / Intermediate / Advanced interview questions from Markdown
   * for Interview Practice Mode & Global Search.
   */
  function extractInterviewQuestions(markdownText, topic, subject) {
    const questions = [];
    const lines = markdownText.split(/\r?\n/);
    let inInterviewSection = false;
    let currentDifficulty = topic.difficulty || "Intermediate";
    let currentQ = null;
    let collectingAnswer = false;
    let answerLines = [];

    const flushQuestion = () => {
      if (currentQ && answerLines.length > 0) {
        questions.push({
          topicId: topic.id,
          topicTitle: topic.title,
          subjectId: subject.id,
          subjectName: subject.name,
          difficulty: currentDifficulty,
          question: currentQ.trim(),
          answer: answerLines.join("\n").trim(),
        });
      }
      currentQ = null;
      collectingAnswer = false;
      answerLines = [];
    };

    for (const line of lines) {
      if (/^##\s+\d+\.\s+Interview Questions/i.test(line)) {
        inInterviewSection = true;
        continue;
      }
      if (inInterviewSection && /^##\s+\d+\./.test(line)) {
        flushQuestion();
        break;
      }
      if (!inInterviewSection) continue;

      const diffMatch = line.match(/^###\s+(Beginner|Intermediate|Advanced)/i);
      if (diffMatch) {
        flushQuestion();
        currentDifficulty = diffMatch[1][0].toUpperCase() + diffMatch[1].slice(1).toLowerCase();
        continue;
      }

      const qMatch = line.match(/^\*\*Q\d+:\s*(.+?)\*\*$/);
      if (qMatch) {
        flushQuestion();
        currentQ = qMatch[1];
        continue;
      }

      const aMatch = line.match(/^\*\*Answer:\*\*\s*(.*)$/);
      if (aMatch && currentQ) {
        collectingAnswer = true;
        if (aMatch[1]) answerLines.push(aMatch[1]);
        continue;
      }

      if (collectingAnswer && !line.startsWith("---")) {
        answerLines.push(line);
      }
    }
    flushQuestion();
    return questions;
  }

  return {
    fetchMarkdown,
    renderInto,
    extractInterviewQuestions,
  };
})();
