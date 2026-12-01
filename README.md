# 🏎️ KidClaw Explorer

Offline learning games for curious kids, built for **Android tablets**. No internet, accounts, ads, or AI calls needed once installed.

## What's inside
- **Quizzes** — Geography, Stars, Math, Phonics, and Physics. KidClaw reads every question and choice out loud; right answers earn ⭐ stars.
- **Ask KidClaw** — tap a question card ("Why is the sky blue?", "How do fish breathe?") and KidClaw reads a short, fact-checked answer.
- **Smash the Answer!** — steer the race car with your finger into the right answer block. Tap ✨ Nano for turbo mode.
- **Marble Run Builder** — place ramps, blocks, and bumpers, then drop the marble and watch gravity work.
- **Library** — tap fact cards to hear them.
- **Weather & Maps with Puff** — pretend weather days, all 50 states, capitals, highways, map skills, and games ([`public/puff/`](public/puff/index.html)).

## Install on an Android tablet
1. Open the app's web address in **Chrome** (GitHub Pages: `https://cyserman.github.io/kidclaw/`) while online.
2. Tap **⋮ → Install app** (or **Add to Home screen**). It opens full-screen like a normal app.
3. Open it once while online so it saves itself to the tablet. After that it works with no signal.
4. For voices offline: **Settings → Text-to-speech → Google → install the English (US) voice data.**
5. Optional: use Family Link or screen pinning to keep kids in the app.

## Develop
```bash
npm install
npm run dev      # local dev server on :3000
npm run lint     # typecheck
npm run build    # production build in dist/ (offline cache list is generated here)
npm run preview  # serve the build
```
No API keys or `.env` needed.

Pushing to `main` deploys to GitHub Pages via `.github/workflows/pages.yml` (repo **Settings → Pages → Source: GitHub Actions**).

## Rules for contributors and AI agents
See [`AGENTS.md`](AGENTS.md): offline-first, no runtime AI or open input, no secrets in the client, no personal info in this public repo, fact-checked content, big touch targets, everything spoken.
