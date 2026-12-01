# KidClaw — Builder Rules (for Claude Code, Hermes, and any AI agent)

Everything in this repo is software **for young children** (ages ~5–7) to use or hear. Treat it as a kid-safe build zone.
`CLAUDE.md` is a symlink to this file.

## Who uses it
- Two sharp kids playing on **Android 15 tablets in Chrome**, mostly landscape (~1280×800). Phones and desktop are secondary.
- Assume a pre-reader: everything must work by tapping and listening. All text is also spoken.
- Two players means fair turns and celebrating teamwork, not winners.

## Non-negotiable rules
1. **Offline-first.** The installed app must work with no signal. No runtime CDNs, web fonts, API calls, analytics, or trackers. If a feature truly needs live data, it must fail gracefully and offline play must still work.
2. **No AI or open input at runtime.** No LLM calls, no microphone/speech recognition, no free-text boxes for kids. All questions and answers are written ahead of time in `src/data/` and reviewed.
3. **No secrets in the client.** Never inject API keys into the bundle (`define`, `import.meta.env`, etc.). Anything shipped to the browser is public.
4. **Nothing leaves the device.** No accounts, ads, external links, chat, or data collection. Progress is saved in `localStorage` only, wrapped in try/catch.
5. **No personal info in this repo.** It's public: no real names, photos, addresses, or family stories. Use "Player 1 / Player 2"; parents can set names on the device.
6. **Truth matters.** Facts must be checked (numbers, science, geography). Made-up content (like pretend weather) is labeled pretend.
7. **Gentle content.** Storms and other big things are explained calmly with what to do. Wrong answers get kind feedback ("Not quite! Let's try again."). Nothing scary or shaming.
8. **Original characters only** (KidClaw, NanoClaw, Puff). No copyrighted characters or brand art.

## Kid-screen design
- Touch targets **≥ 72 px**, big icons, high contrast. Play areas fit the screen with no scrolling (`src/lib/fit.ts`).
- Speak everything; wait for speech to finish before moving on (`speak(text, onDone)` in `src/lib/voice.ts`).
- Animation speed is time-based (pixels per second), never per frame — tablets vary.
- Respect `prefers-reduced-motion`.

## Layout
- `src/App.tsx` — home, quiz, Ask KidClaw cards, driving game, library.
- `src/components/MarbleRunBuilder.tsx` — Matter.js physics sandbox.
- `src/data/questions.ts` — offline quiz bank (first option = correct; shuffled at play time).
- `src/data/askCards.ts` — "Ask KidClaw" questions with pre-written answers (≤ 3 sentences).
- `src/lib/voice.ts` — offline text-to-speech + synthesized sound effects.
- `public/puff/index.html` — Puff's Weather & Map Adventure (self-contained, offline).
- `public/sw.js` + `public/manifest.webmanifest` — installable offline app; the build writes the precache list.

## Adding content
- New quiz question: add to `QUESTIONS` with the correct answer first, 4 short options (≤ 14 characters fit the race blocks).
- New Ask card: add to `ASK_CARDS`; answer ≤ 3 sentences, kid words, fact-checked.

## Verify before calling anything done
1. `npm run lint` (typecheck) and `npm run build` pass.
2. Serve `dist/` and play it at 1280×800 with touch: every mode works, quiz advances after speech, the car steers and hits blocks, the marble builder drops.
3. No requests leave the origin; after one load, go offline and reload — it still works (main app and Puff).
4. Note anything that still needs a real-tablet check (TTS voice, install, performance).
