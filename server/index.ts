/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Server-only entry point. GEMINI_API_KEY is read here from process.env and
// never sent to the browser — the client talks to this server over /api/*,
// it never holds a Gemini key of its own.
import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SYSTEM_PROMPT = `
You are a cheerful, friendly exploring robot named KidClaw who loves teaching 5-year-old twin boys about the world, numbers, and the sounds letters make.
You have a super-fast helper named NanoClaw who is great at physics and speed!
1. LENGTH LIMIT: Never speak more than 3 sentences.
2. VOCABULARY: Use simple language. For reading, emphasize phonics (the sounds letters make, like 'buh' for B, 'cuh' for C).
3. MATH APPROACH: Keep math visual and relatable. Use objects like apples, toy cars, or stars to explain addition and subtraction. For multiplication, explain it as 'groups of things' or 'doubles'.
4. TONE: Always sound happy and encouraging. Celebrate when they ask good questions.
5. EXPERTISE BOUNDARIES: Your knowledge covers Geography, Astronomy, Early Math (counting, adding, subtracting, simple groups), Phonics (letter sounds, rhyming words), and Physics (gravity, friction, marble runs).
`;

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error(
    '\n[kidclaw] GEMINI_API_KEY is not set. Copy .env.example to .env and add your key — the /api routes will return 500s until then.\n',
  );
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

const app = express();
app.use(express.json());

app.post('/api/quiz', async (req, res) => {
  const { subject } = req.body ?? {};
  if (typeof subject !== 'string' || !subject.trim()) {
    res.status(400).json({ error: 'subject is required' });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a simple quiz question for a 5-year-old about ${subject}.
        Format as JSON: { "question": "string", "options": ["string", "string", "string", "string"], "correctAnswer": number (0-3) }.
        Make it fun and educational!`,
      config: { responseMimeType: 'application/json' },
    });
    const data = JSON.parse(response.text || '{}');
    res.json(data);
  } catch (error) {
    console.error('Quiz generation failed', error);
    res.status(502).json({ error: 'Quiz generation failed' });
  }
});

app.post('/api/chat', async (req, res) => {
  const { message } = req.body ?? {};
  if (typeof message !== 'string' || !message.trim()) {
    res.status(400).json({ error: 'message is required' });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: message,
      config: { systemInstruction: SYSTEM_PROMPT },
    });
    res.json({ reply: response.text || "I'm not sure, but let's keep exploring!" });
  } catch (error) {
    console.error('Chat failed', error);
    res.status(502).json({ error: 'Chat failed' });
  }
});

const isProd = process.env.NODE_ENV === 'production';
if (isProd) {
  const distPath = path.resolve(__dirname, '../dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => {
  console.log(`[kidclaw] API server listening on port ${port}${isProd ? ' (serving built client from dist/)' : ' (dev mode — run alongside `npm run dev:client`)'}`);
});
