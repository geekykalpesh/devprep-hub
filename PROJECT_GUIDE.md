# DevPrep Hub — Project Guide

This guide explains the architecture, content workflow, website internals, and future roadmap of **DevPrep Hub** so any developer can understand and extend the platform.

---

## 1. What Is DevPrep Hub and Why Are We Building It?

DevPrep Hub is a collaborative technical interview preparation platform built for two developers (Kalpesh Mahajan and Kartik). Instead of keeping scattered notes in private documents, every concept is stored as structured Markdown in Git, reviewed via Pull Requests, and rendered in a fast, searchable documentation website.

---

## 2. How the Architecture Works

DevPrep Hub strictly separates **Content** from **Presentation**:

```text
docs/ (Markdown .md files)  ──▶  website/js/data.js (Manifest)  ──▶  website/ (Static SPA)
```

- **`docs/`**: Pure Markdown files organized by subject (`javascript/`, `react/`, `nodejs/`, `express/`, `mongodb/`, `authentication/`, etc.). Readable directly on GitHub.
- **`website/js/data.js`**: Lightweight JavaScript manifest listing subjects, categories, and topics with their `.md` file paths.
- **`website/`**: Static HTML5 + CSS3 + Vanilla JS application that loads Markdown files dynamically via `fetch()`, parses them with `Marked.js`, sanitizes HTML with `DOMPurify`, highlights code with `Highlight.js`, and renders diagrams with `Mermaid.js`.

### Path Resolution (Local vs. GitHub Pages)

- **Locally**: When serving the repo root (`devprep-hub/`), the site is visited at `/website/`, so `docs/` is located at `../docs/...`.
- **GitHub Pages**: `.github/workflows/deploy.yml` assembles `_site/` with `website/*` at the root and `docs/` at `_site/docs/`, so `docs/` is located at `./docs/...`.
- `website/js/markdown.js` automatically resolves the correct base path (`../docs/` when pathname includes `/website/`, or `./docs/` otherwise, with automatic fallback).

---

## 3. How to Add a New Topic

1. Create a Markdown file in `docs/<subject>/<topic-slug>.md` following `docs/TEMPLATE.md`.
2. Open `website/js/data.js` and add an entry to the subject's `topics` array:

```js
{
  id: 'js-async-await',
  title: 'Async / Await',
  path: 'javascript/async-await.md',
  difficulty: 'Intermediate',
  tags: ['async', 'promises', 'es2017'],
  updatedAt: '2026-12-01'
}
```

3. Test locally and open a Pull Request.

---

## 4. How to Add a New Subject

1. Create or populate the folder under `docs/<subject-slug>/`.
2. In `website/js/data.js`, add or update the subject entry inside `DEVPREP_MANIFEST.subjects` with `id`, `category`, `name`, `icon`, `description`, and `topics`.
3. Categories with zero topics automatically display as **Coming Soon** in the sidebar.

---

## 5. How to Add Interview Questions

Inside any Markdown note, include Section **12. Interview Questions** formatted with `### Beginner`, `### Intermediate`, and `### Advanced` subheadings, and `**Q1: ...**` / `**Answer:**` pairs. The website's parser (`markdown.js`) extracts interview questions from the loaded Markdown files for both **Global Search** and **Interview Practice Mode**.

---

## 6. How to Create Diagrams

Use standard Mermaid fenced code blocks inside Markdown:

````markdown
```mermaid
flowchart LR
  Client --> Server --> Database
```
````

`markdown.js` detects `language-mermaid` blocks after sanitization and renders them using `Mermaid.js`.

---

## 7. How Search Works

`website/js/search.js` builds a client-side search index from `DEVPREP_MANIFEST` and lazily fetches & caches the Markdown text of all registered topics. Pressing `Ctrl+K` (or `Cmd+K`) opens the search modal, matching against subject names, topic titles, tags, headings, body text, and interview questions, grouped by subject.

---

## 8. How `localStorage` Progress Tracking Works

`website/js/progress.js` stores user state in browser `localStorage` under `devprep_hub_state_v1`:
- `completed`: array of completed topic IDs
- `bookmarks`: array of bookmarked topic IDs
- `recent`: recently opened topic IDs (up to 6)
- `theme`: `'dark'` or `'light'`

> **Important:** Progress is stored locally in the current browser only and is **not** synchronized across devices or users.

---

## 9. Deployment (GitHub Pages)

The workflow `.github/workflows/deploy.yml` triggers on pushes to `main` (and manual `workflow_dispatch`):
1. Copies `website/*` to `_site/` and `docs/` to `_site/docs/`.
2. Adds `.nojekyll` so GitHub Pages serves everything directly.
3. Uploads and deploys `_site` via `actions/upload-pages-artifact` and `actions/deploy-pages`.

Manual one-time setup on GitHub: **Repository Settings → Pages → Build and deployment → Source → GitHub Actions**.

---

## 10. Future Migration to React or Next.js

Because all content lives in `docs/*.md` and metadata is structured in `data.js`, migrating to Next.js or Astro in v2.0 requires:
- Reading `docs/` at build time (`fs.readdirSync` / `gray-matter`) instead of `fetch()`.
- Replacing `website/` UI modules with React components while keeping `docs/` untouched.
