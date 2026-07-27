# BleuMonk — Wireframe Prototype

A dependency-free, clickable, **hi-fi grayscale wireframe** showing the customized experience
for three candidate tracks — **Consulting, Finance, Entrepreneur** — plus an **Admin Console**
where a Program Editor authors everything the candidates see.

Style: neumorphic-lite, monochromatic grayscale, soft shadows and rounded cards to convey a
near-final layout without committing to brand color. Fonts: Poppins (headings) + Barlow (body).

This is an **ideation wireframe**, not production. The rubrics, questions and firm profiles are
illustrative sample content.

## Why this is scalable (the point of the rebuild)

Readiness is **firm-specific** — McKinsey, BCG and Bain weight the same rubric differently, and so
do Goldman vs. a PE fund, or YC vs. a seed VC. So nothing is hardcoded:

- **Rubrics, questions, and firm profiles are data**, authored by the **Program Editor (Admin)** role.
- Adding a new firm, a new rubric dimension, or a new question = adding content in the Admin Console
  (represented here in `data.js`), **not** changing code.
- The **Admin Console** (top-bar tab) covers: Rubric authoring, Question authoring, Firm profiles,
  Experience config (what candidates see), Publishing & versioning, and Roles & access.

## Run locally

Open `index.html` in any browser. No build step, no server. (Fonts load from Google Fonts when online;
they fall back to system sans-serif offline.)

## Publish on GitHub Pages

1. Create a new GitHub repository.
2. Upload every file in this folder (keep `index.html` at the repo root).
3. **Settings → Pages → Build and deployment → Source = Deploy from a branch → Branch = `main` → Folder = `/ (root)`**, then **Save**.
4. Open the published URL once the check turns green. `.nojekyll` makes Pages serve the files as-is.

## What is covered

- **Track select (origin):** three candidate tracks + the Admin Console.
- **Firm-aware readiness:** each track home lets you pick a target firm; the Offer-Readiness Index
  re-scopes and marks the dimensions that firm prioritizes.
- **Real questions everywhere:** every diagnostic, drill and bank item shows an actual question plus a
  "what strong answers do" note and the rubric dimensions it is scored on.
- **Full candidate flow:** Diagnostic → Practice → Feedback (tied to rubric levels) → Prep Plan →
  Mock (book → session → result) → Outcomes → Rubric detail.
- **Admin Console:** author rubrics (dimensions + level descriptors + weights), questions, firm
  profiles, experience config, publishing/versioning, and roles.
- **Screen Map** (top-bar "Map") lists every screen for a full-capability walkthrough.

## Files

- `index.html` — entry point (+ font links)
- `data.js` — all content: tracks, firms, rubrics, questions, roles
- `app.js` — hash router + all candidate and admin screens
- `styles.css` — neumorphic-lite grayscale theme
- `.nojekyll` — serve as-is on GitHub Pages
