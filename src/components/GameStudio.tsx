/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wand2, RotateCcw, Loader2 } from 'lucide-react';

const FALLBACK_IDEAS = ['Space Rocket Racer', 'Dinosaur Jump', 'Color Matcher'];

const BUILD_MESSAGES = [
  "KidClaw is sketching your game...",
  'NanoClaw is wiring up the buttons...',
  'Painting the pixels...',
  'Almost ready to play!',
];

export default function GameStudio() {
  const [ideas, setIdeas] = useState<string[]>(FALLBACK_IDEAS);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [buildMessage, setBuildMessage] = useState(BUILD_MESSAGES[0]);
  const [gameCode, setGameCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/game-ideas', { method: 'POST' })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (Array.isArray(data.ideas) && data.ideas.length) setIdeas(data.ideas);
      })
      .catch(() => {
        /* keep fallback ideas */
      });
  }, []);

  useEffect(() => {
    if (!isLoading) return;
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % BUILD_MESSAGES.length;
      setBuildMessage(BUILD_MESSAGES[i]);
    }, 1800);
    return () => clearInterval(interval);
  }, [isLoading]);

  const buildGame = async (idea: string) => {
    const description = idea.trim();
    if (!description) return;
    setIsLoading(true);
    setBuildMessage(BUILD_MESSAGES[0]);
    setError(null);
    try {
      const res = await fetch('/api/generate-game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: description }),
      });
      if (!res.ok) throw new Error(`Game generation failed: ${res.status}`);
      const data = await res.json();
      setGameCode(data.code);
    } catch (err) {
      console.error(err);
      setError("KidClaw couldn't build that one -- let's try a different idea!");
    } finally {
      setIsLoading(false);
    }
  };

  if (gameCode) {
    return (
      <div className="space-y-4">
        <div className="flex justify-center">
          <button
            onClick={() => {
              setGameCode(null);
              setPrompt('');
            }}
            className="glass px-8 py-4 rounded-full flex items-center gap-2 hover:bg-white/30 font-display font-bold"
          >
            <RotateCcw className="w-5 h-5" /> Build Another Game
          </button>
        </div>
        <div className="w-full aspect-[4/3] rounded-3xl overflow-hidden glass-dark">
          <iframe
            title="KidClaw-generated game"
            srcDoc={gameCode}
            sandbox="allow-scripts"
            className="w-full h-full border-0"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-[400px] glass-dark rounded-3xl flex flex-col items-center justify-center gap-6"
          >
            <Loader2 className="w-16 h-16 animate-spin text-cyan-400" />
            <p className="text-2xl font-display font-bold">{buildMessage}</p>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-8">
            <div className="glass rounded-3xl p-8 space-y-4">
              <p className="text-white/70">Type a game idea, or tap one below:</p>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && buildGame(prompt)}
                  placeholder="A dinosaur that jumps over cactuses..."
                  className="flex-1 glass-dark rounded-2xl px-6 py-4 text-lg placeholder:text-white/40 outline-none focus:ring-2 focus:ring-cyan-400"
                />
                <button
                  onClick={() => buildGame(prompt)}
                  disabled={!prompt.trim()}
                  className="glass rounded-2xl px-8 py-4 font-display font-bold hover:bg-white/30 disabled:opacity-40 disabled:hover:bg-transparent transition-all flex items-center gap-2"
                >
                  <Wand2 className="w-5 h-5" /> Build!
                </button>
              </div>
              {error && <p className="text-orange-400 font-medium">{error}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ideas.map((idea) => (
                <motion.button
                  key={idea}
                  whileHover={{ scale: 1.03, y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => buildGame(idea)}
                  className="glass-dark rounded-2xl p-6 text-left hover:bg-white/10 transition-colors"
                >
                  <Wand2 className="w-6 h-6 text-cyan-400 mb-2" />
                  <p className="font-display font-bold">{idea}</p>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
