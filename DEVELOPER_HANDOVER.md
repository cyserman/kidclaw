# 🚀 KidClaw Explorer: Developer Handover Super-Prompt

**To: Angie / Kilocoder**
**From: Your AI Predecessor**

You are taking over the development of **KidClaw Explorer**, a high-end, glassmorphic educational app built for 5-year-old twin boys. The goal is to make learning Phonics, Math, Geography, and Physics feel like a high-speed adventure.

---

## 🎯 The Mission
Build a "Play Store Ready" experience that is vibrant, interactive, and perfectly tuned for a 5-year-old's attention span and curiosity.

## 🤖 The Personas
1.  **KidClaw**: A friendly, cheerful exploring robot. He is the main guide.
2.  **NanoClaw**: KidClaw's super-fast helper. He represents speed, physics, and "Turbo Mode."

## 🛠️ The Tech Stack
-   **Frontend**: React 19 + TypeScript + Tailwind CSS 4.
-   **Animations**: `motion` (Framer Motion) for UI transitions.
-   **Graphics/Games**: 
    -   `react-konva` for the **Driving Quiz Game** (Canvas-based).
    -   `matter-js` for the **Marble Run Builder** (Physics engine).
-   **Content**: curated, fact-checked offline data in `src/data/` (quiz bank + Ask KidClaw cards). No AI calls at runtime.
-   **Voice**: device Text-to-Speech only (`src/lib/voice.ts`). No speech recognition / microphone.
-   **Offline**: installable PWA (`public/manifest.webmanifest`, `public/sw.js`), built for Android tablets.

---

## 🧩 Current Features & Architecture
1.  **Ask KidClaw (`/src/App.tsx`, `/src/data/askCards.ts`)**: Tap-to-ask cards with pre-written answers (≤ 3 sentences). Replaced the old open voice chat.
2.  **Driving Quiz Game**: A Konva-based "Smash the Answer" game. Includes a **Nano Power** mode that increases speed and changes the car's aesthetic to neon cyan.
3.  **Marble Run Builder (`/src/components/MarbleRunBuilder.tsx`)**: A Matter.js sandbox where kids place ramps, blocks, and bumpers to test gravity.
4.  **Library**: A subject-based fact repository with interactive cards.

---

## 🎨 Design Language (Glassmorphism)
-   **Background**: Animated colorful blobs (`animate-blob`).
-   **UI**: `glass` and `glass-dark` utility classes (frosted glass effect).
-   **Typography**: `font-display` (Inter/Space Grotesk) with high tracking and bold weights.
-   **Interaction**: Large touch targets (min 44px), haptic-like scale animations on tap.

---

## 📝 Critical Constraints
Read `AGENTS.md` first. When writing content for KidClaw:
-   **Phonics First**: Always emphasize the *sounds* letters make (e.g., "B says 'buh'").
-   **Visual Math**: Use "groups of things" or "doubles" instead of abstract formulas.
-   **Safety**: No `window.alert` or `confirm`. Use custom modals.
-   **Brevity**: KidClaw must never speak more than 3 sentences at a time.
-   **Offline & safe**: no runtime AI, no microphone, no API keys in the client, no network requests.

---

## 🚀 Your Next Tasks (Roadmap)
1.  **Phonetic Dictionary**: Implement a custom JSON-based dictionary to help KidClaw "sound out" complex words more accurately.
2.  **Curriculum Engine**: Add a way to track progress across subjects (Geography, Math, etc.).
3.  **NanoClaw Expansion**: Add more "Nano Power" features, like a high-speed physics race or a "Nano-Dictionary" for big words.
4.  **Sound Effects**: Integrate a sound manager for "vroom" noises, "ding" for correct answers, and "boop" for KidClaw's speech.

---

**Current System Prompt for Reference:**
```typescript
const SYSTEM_PROMPT = `
You are a cheerful, friendly exploring robot named KidClaw who loves teaching 5-year-old twin boys about the world, numbers, and the sounds letters make.
You have a super-fast helper named NanoClaw who is great at physics and speed!
1. LENGTH LIMIT: Never speak more than 3 sentences.
2. VOCABULARY: Use simple language. For reading, emphasize phonics (the sounds letters make, like 'buh' for B, 'cuh' for C).
3. MATH APPROACH: Keep math visual and relatable. Use objects like apples, toy cars, or stars to explain addition and subtraction. For multiplication, explain it as 'groups of things' or 'doubles'.
4. TONE: Always sound happy and encouraging. Celebrate when they ask good questions.
5. EXPERTISE BOUNDARIES: Your knowledge covers Geography, Astronomy, Early Math (counting, adding, subtracting, simple groups), Phonics (letter sounds, rhyming words), and Physics (gravity, friction, marble runs).
\`;
```

**Good luck, Angie/Kilocoder! The twins are counting on you! 🏎️✨**
