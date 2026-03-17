# 🏎️ KidClaw Explorer

KidClaw Explorer is a cheerful, glassmorphic educational app designed for 5-year-old twin boys. It combines voice interaction, interactive physics-based games, and a rich knowledge base to make learning about Phonics, Math, Geography, Stars, and Physics fun and engaging.

## 🌟 Key Features

### 1. **Ask KidClaw (Voice Chat)**
- Tap the big microphone button to talk directly to KidClaw, the friendly exploring robot.
- KidClaw answers in simple, encouraging language (3 sentences or less).
- Uses **Web Speech API** for real-time speech-to-text and text-to-speech.

### 2. **Smash the Answer! (Driving Quiz Game)**
- A high-excitement interactive game where kids steer a race car into the correct answer block.
- Powered by **Konva.js** for smooth canvas animations and collision detection.
- Teaches association between spoken words, visual text, and numbers.

### 3. **Marble Run Builder**
- A creative physics sandbox where kids can design their own marble runs.
- **Place Elements**: Tap to place ramps, blocks, and bumpers.
- **Physics Simulation**: Powered by **Matter.js**, allowing for realistic gravity and collisions.
- **Test & Iterate**: Drop a marble to see how it interacts with your design, then reset or clear to start over.

### 4. **KidClaw's Library**
- A "base library" of facts across multiple subjects.
- Interactive cards that KidClaw reads aloud when tapped.
- Covers topics like Gravity, The Sun, Phonics sounds, and more.

### 4. **Modern Glassmorphic Design**
- Frosted glass UI elements that "pop" off the screen.
- Vibrant, animated background blobs for a modern, high-quality feel.

---

## 🛠️ Setup Instructions

### 1. API Configuration
This app requires a **Gemini API Key** to generate dynamic quiz questions and power the AI chat.

- **Environment Variable**: `GEMINI_API_KEY`
- In AI Studio, configure this in the **Secrets** panel.

### 2. Permissions
The app requires **Microphone** access for the voice chat feature.
- Ensure `requestFramePermissions: ["microphone"]` is set in `metadata.json`.

### 3. Development
To run the app locally:
```bash
npm install
npm run dev
```

---

## 🏎️ How to Play

1. **Home Screen**: Choose between "Ask KidClaw", "Play Games", or "Library".
2. **Quiz Mode**: Tap a subject (like "Stars") to start a quiz. KidClaw will read the question and options. Tap the correct number to answer.
3. **Driving Game**: Tap "Play Games". Steer the red car by sliding your finger or mouse. Smash into the block that has the right answer!
4. **Voice Chat**: Tap the microphone at the top. Wait for KidClaw to say "Listening...", then ask your question!

---

## 🚀 Future Roadmap (Play Store Ready)
- **Phonetic Dictionary**: Add a custom JSON dictionary for more precise "sounding out" of letters in Phonics mode.
- **Dynamic Curriculum**: Swap prompts based on the day of the week (e.g., Math Mondays).
- **More Games**: Add a "Marble Run Builder" using the physics engine.

---

*Made with ❤️ for the twins to explore the universe!*
