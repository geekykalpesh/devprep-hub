# Contributing to DevPrep Hub

Welcome! This guide walks you through every step required to contribute technical notes or website improvements to **DevPrep Hub**.

---

## Collaboration Rules

1. **Permanent branch:** `main` is the only permanent branch.
2. **Never commit directly to `main`:** All changes must go through a Pull Request.
3. **No permanent personal branches:** Do not create long-lived `kalpesh` or `kartik` branches. Create short-lived, topic-specific feature branches and delete them after merging.
4. **Peer review:** Every Pull Request must be reviewed by the other developer before merging.

---

## 1. Clone the Repository

```bash
git clone https://github.com/geekykalpesh/devprep-hub.git
cd devprep-hub
```

---

## 2. Configure Git (First-Time Setup)

Set your name and email so commits are attributed correctly:

```bash
git config user.name "Your Name"
git config user.email "your-email@example.com"
```

---

## 3. Sync with `main` Before Starting Work

Always start from the latest `main` branch to avoid merge conflicts:

```bash
git checkout main
git pull origin main
```

---

## 4. Create a Feature Branch

Use the naming convention `<type>/<your-name>-<topic>`:

```bash
git checkout -b feature/kartik-javascript
```

Other examples:
- `feature/kalpesh-mongodb`
- `feature/kartik-react-hooks`
- `fix/kalpesh-search-highlight`

---

## 5. Create or Update Markdown Notes

1. Copy the structure from [`docs/TEMPLATE.md`](docs/TEMPLATE.md).
2. Save your note inside the matching subject folder under `docs/` using lowercase kebab-case:
   - Example: `docs/javascript/async-await.md`
3. Include clear explanations, working code examples, and Beginner/Intermediate/Advanced interview questions.
4. Register the new topic in [`website/js/data.js`](website/js/data.js) under the appropriate subject's `topics` array so the website sidebar, search, and reader can load it.

---

## 6. Test Locally

Start a local HTTP server from the repository root:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/website/` in your browser and verify:
- Your new topic appears in the sidebar and dashboard.
- Clicking it renders the Markdown cleanly without errors.
- Code blocks are syntax-highlighted.
- Global Search (`Ctrl+K` / `Cmd+K`) finds your topic.
- Interview Practice Mode includes your questions (if added).

---

## 7. Commit Your Changes

Check what changed:

```bash
git status
```

Stage and commit with a clear, descriptive message:

```bash
git add .
git commit -m "docs(javascript): add async-await notes and interview questions"
```

Recommended commit prefixes:
- `docs(<subject>):` — Adding or updating Markdown notes
- `feat(website):` — New website feature
- `fix(<scope>):` — Bug fix or typo correction
- `chore:` — Maintenance, templates, or workflows

---

## 8. Push Your Feature Branch

```bash
git push -u origin feature/kartik-javascript
```

---

## 9. Create a Pull Request

1. Go to `https://github.com/geekykalpesh/devprep-hub` on GitHub.
2. Click **Compare & pull request** for your pushed branch.
3. Ensure **base** is `main` and **compare** is your feature branch.
4. Fill out the Pull Request template checklist completely.
5. Request a review from your collaborator.

---

## 10. How to Review Another Developer's PR

1. Open the **Pull Requests** tab on GitHub.
2. Read the PR description and inspect the **Files changed** tab.
3. Optionally test the branch locally:
   ```bash
   git fetch origin
   git checkout feature/kalpesh-mongodb
   python -m http.server 8000
   ```
4. Leave constructive comments on clarity, accuracy, code examples, or missing edge cases.
5. Approve the PR once everything looks good, or request changes clearly.

---

## 11. Resolving Merge Conflicts

If `main` moved forward while you worked on your branch:

```bash
git checkout main
git pull origin main
git checkout feature/kartik-javascript
git merge main
```

If Git reports conflicts:
1. Open the conflicted files and look for `<<<<<<<`, `=======`, `>>>>>>>` markers.
2. Keep the correct combined content and remove the conflict markers.
3. Test locally again.
4. Stage, commit, and push:
   ```bash
   git add .
   git commit -m "chore: resolve merge conflicts with main"
   git push
   ```

---

## 12. Delete Merged Branches

After your PR is merged into `main`, clean up both remote (via GitHub's "Delete branch" button) and local branches:

```bash
git checkout main
git pull origin main
git branch -d feature/kartik-javascript
```

---

## Why Direct Commits to `main` Are Not Allowed

- `main` represents verified, production-ready notes and working website code.
- Direct commits bypass peer review, increasing the risk of broken links, invalid Markdown, or broken website deployments on GitHub Pages.
- Pull Requests create a clean learning history and ensure both developers understand every concept added to the hub.
