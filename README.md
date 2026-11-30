# DevPrep Hub

> Interactive React + Vite + Tailwind CSS v4 developer interview preparation platform maintained by **Kalpesh Mahajan** & **Kartik**.

## Features

- **No Static Markdown Bottleneck:** Structured interactive React topic modules under `src/data/topics/`.
- **Understand, Remember & Explain:** Every topic includes a **Simple Analogy**, **30-Second Spoken Interview Pitch**, **Step-by-Step Flow**, **Copyable Code Examples**, **Common Mistakes**, and **Expandable Interview Q&As**.
- **Interactive Animated Visualizers:** Live playgrounds for the **JavaScript Event Loop**, **Closures Backpack**, **React Virtual DOM Keys**, **Express Middleware Pipeline**, and **JWT + Refresh Token Rotation**.
- **Fast Media Support:** Built-in `MediaSlot` component supports lazy-loaded images and click-to-load YouTube explainers.
- **Global Search (`Ctrl+K` / `Cmd+K`):** Instant search across titles, analogies, pitches, tags, and questions.
- **Active Recall Practice Mode:** Flashcards with **Got It!** / **Need Review** confidence tracking saved in `localStorage`.

## Run Locally

```bash
npm install
npm run dev
```

## Build & Preview Production

```bash
npm run build
npm run preview
```

## Contributing (Kalpesh & Kartik)

1. Sync `main`: `git checkout main && git pull origin main`
2. Create a feature branch: `git checkout -b feature/<name>-<topic>`
3. Add or update topics in `src/data/topics/<subject>.js` (or add visualizers in `src/components/Visualizers.jsx`).
4. Verify `npm run lint` and `npm run build`.
5. Push your branch and open a Pull Request targeting `main`.

## Manual GitHub Setup

1. **Invite Collaborator:** Settings → Collaborators → Add Kartik.
2. **Protect `main`:** Settings → Branches → Require Pull Request before merging.
3. **Enable GitHub Pages:** Settings → Pages → Source → **GitHub Actions**.
