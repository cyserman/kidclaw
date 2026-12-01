# Changelog

## 0.2.0 — Offline cleanup for Android tablets
**Safety**
- Removed Gemini entirely. The API key was being inlined into the client bundle (`vite define`), where anyone could extract it.
- Replaced the open AI voice chat (microphone → Gemini → spoken reply) with **Ask KidClaw** tap cards: 20 pre-written, fact-checked answers.
- Removed microphone permission and Google Fonts (network request).

**Offline**
- Quizzes now use an offline bank of 50 checked questions (10 per subject), dealt without repeats.
- Installable PWA: manifest, icons, service worker that precaches every built file (list generated at build time).
- Vite `base: './'` so the build works from any path (GitHub Pages, Capacitor).

**Fixes**
- Driving game graded collisions against a stale car position, so steering didn't affect the answer. Now uses a live ref; grading always uses the current question.
- The chat screen was never shown (mode never switched to it) — replaced by Ask KidClaw.
- Game speed was per-frame (varied with device speed); now pixels per second.
- Game board and marble builder overflowed a tablet screen (car hidden below the fold, touch scrolling blocked); both now size themselves to fit.
- Quiz waits for KidClaw to finish speaking before the next question.

**Kid UX**
- Touch targets 72–88 px, larger text, spoken feedback and sound effects, ⭐ star counter saved on the device.
- Marble builder: ramps in both directions, bouncy round bumpers, "marble starts here" marker, spoken piece names.
- Added **Puff's Weather & Map Adventure** (`public/puff/`).
- Added `AGENTS.md` builder rules (with `CLAUDE.md` symlink) and a GitHub Pages deploy workflow.

**Removed dependencies:** `@google/genai`, `express`, `dotenv`, `@types/express`, `tsx`.
