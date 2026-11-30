# DevPrep Hub

> A collaborative developer interview preparation platform maintained in Markdown and rendered through a modular static web application.

## Introduction

**DevPrep Hub** is a centralized technical knowledge base and interactive learning platform built for long-term developer interview preparation. Maintained collaboratively by **Kalpesh Mahajan** and **Kartik** through GitHub Pull Requests, it separates **content** (structured Markdown notes in `docs/`) from **presentation** (a static HTML/CSS/JavaScript web app in `website/`).

## Objectives

- Maintain clean, beginner-friendly, interview-ready technical notes in **Markdown** (`docs/`).
- Collaborate safely using **topic-specific feature branches** and **peer-reviewed Pull Requests**.
- Automatically surface approved Markdown notes on a modern, responsive documentation website (`website/`) without creating manual HTML pages per topic.
- Support daily revision with **Global Search (`Ctrl+K` / `Cmd+K`)**, **Learning Progress & Bookmarks** (`localStorage`), and **Interview Practice Mode**.

## Features

- **Markdown-First Architecture**: Write notes once in `.md` — readable directly on GitHub and rendered dynamically in the web app.
- **Interactive Dashboard**: Live counts of available subjects, topics, interview questions, completed topics, recent reads, and bookmarks.
- **Documentation Reader**: Renders Markdown with `Marked.js`, sanitizes HTML with `DOMPurify`, highlights code with `Highlight.js`, renders diagrams with `Mermaid.js`, and generates an interactive Table of Contents with scroll-spy.
- **Global Search (`Ctrl+K` / `Cmd+K`)**: Instant client-side search across subjects, topic titles, tags, headings, note content, and interview questions.
- **Interview Practice Mode**: Flashcard-style Q&A sourced from the Markdown notes, filterable by subject and difficulty.
- **Local Progress & Bookmarks**: Track completed topics and bookmark difficult concepts using browser `localStorage` (stored locally per browser/device).
- **Dark & Light Theme**: Dark-first developer aesthetic with persistent light mode toggle.

## Technologies Used

- **Notes**: Markdown (`.md`), Mermaid diagrams
- **Frontend**: Semantic HTML5, Modular CSS3, Vanilla JavaScript (ES Modules / clean modular scripts)
- **Client Libraries (CDN)**:
  - `Marked.js` — Markdown parsing
  - `DOMPurify` — HTML sanitization before DOM injection
  - `Highlight.js` — Syntax highlighting
  - `Mermaid.js` — Flowchart & sequence diagram rendering
  - `Lucide` — Crisp developer icons
- **Hosting & CI/CD**: GitHub Pages + GitHub Actions (`.github/workflows/deploy.yml`)

## Folder Structure

```text
devprep-hub/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── correction.md
│   │   └── new-topic.md
│   ├── workflows/
│   │   └── deploy.yml
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/
│   ├── authentication/
│   ├── deployment/
│   ├── dsa/
│   ├── express/
│   ├── git-github/
│   ├── html-css/
│   ├── interview-questions/
│   ├── javascript/
│   ├── mongodb/
│   ├── nodejs/
│   ├── react/
│   ├── rest-api/
│   ├── sql/
│   ├── system-design/
│   ├── testing/
│   ├── typescript/
│   └── TEMPLATE.md
├── website/
│   ├── assets/
│   │   ├── icons/
│   │   └── images/
│   ├── css/
│   │   ├── components.css
│   │   ├── responsive.css
│   │   └── style.css
│   ├── js/
│   │   ├── app.js
│   │   ├── data.js
│   │   ├── markdown.js
│   │   ├── navigation.js
│   │   ├── progress.js
│   │   └── search.js
│   └── index.html
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── PROJECT_GUIDE.md
└── README.md
```

## Installation & Running Locally

Because the website fetches Markdown files from `docs/` using `fetch()`, you must serve the project over a local HTTP server (opening `index.html` via `file://` will be blocked by browser CORS rules).

### Option 1: Python (Recommended — zero install)

Run from the repository root (`devprep-hub/`):

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000/website/
```

### Option 2: Node.js (`npx serve`)

```bash
npx serve . -l 8000
```

Then open `http://localhost:8000/website/`.

### Option 3: VS Code Live Server

1. Open the `devprep-hub` folder in VS Code.
2. Right-click `website/index.html` and select **Open with Live Server**.

## How to Contribute

1. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [PROJECT_GUIDE.md](PROJECT_GUIDE.md).
2. Always branch off the latest `main` using a topic-specific feature branch.
3. Write notes using `docs/TEMPLATE.md`.
4. Register the new topic in `website/js/data.js`.
5. Test locally, commit, push your feature branch, and open a Pull Request to `main`.

## GitHub Collaboration Workflow

- **Permanent Branch**: `main` only.
- **No permanent personal branches**: Never create permanent `kalpesh` or `kartik` branches.
- **No direct commits to `main`**: All changes go through Pull Requests reviewed by the other collaborator.

### Branch Naming Conventions

```text
feature/<your-name>-<topic>
fix/<your-name>-<issue>
docs/<your-name>-<subject>
```

Examples:
- `feature/kartik-javascript`
- `feature/kartik-react`
- `feature/kalpesh-mongodb`
- `feature/kalpesh-authentication`

### Pull Request Workflow

1. `git checkout main && git pull origin main`
2. `git checkout -b feature/<name>-<topic>`
3. Add/edit Markdown notes and update `website/js/data.js`
4. Test locally in the browser
5. `git add .` and `git commit -m "docs(javascript): add closures notes"`
6. `git push -u origin feature/<name>-<topic>`
7. Open a Pull Request targeting `main`
8. Review, address feedback, merge PR, and delete the merged feature branch

## Manual GitHub Setup (Owner Action Required)

To complete GitHub collaboration and deployment setup manually on GitHub:

1. **Invite Collaborator**: Go to **Repository Settings → Collaborators → Add people** and invite Kartik.
2. **Protect `main` Branch**: Go to **Settings → Branches → Add branch protection rule** for `main`:
   - Require a pull request before merging (at least 1 approval).
   - Prevent force pushes and branch deletions.
3. **Enable GitHub Pages**: Go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.

## Contributors

- **Kalpesh Mahajan** — Repository Owner & Collaborator
- **Kartik** — Collaborator

## Future Roadmap

| Version | Goal |
| :--- | :--- |
| **v1.0** | Markdown notes architecture + static documentation website |
| **v1.1** | Global search, bookmarks, and local progress tracking |
| **v1.2** | Interactive interview practice mode |
| **v2.0** | Migration to React / Next.js |
| **v3.0** | User accounts & cloud progress synchronization |

## License

This project is licensed under the [MIT License](LICENSE).
