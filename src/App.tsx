/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from "motion/react";
import { Mic, MicOff, Volume2, Sparkles, BookOpen, Calculator, Globe, Star, Play, RotateCcw, ChevronLeft, Library, Gamepad2, Info, Hammer, Wand2 } from 'lucide-react';
import { Stage, Layer, Circle, Rect, Text as KonvaText } from 'react-konva';
import MarbleRunBuilder from './components/MarbleRunBuilder';
import GameStudio from './components/GameStudio';

// --- Types ---
type Mode = 'home' | 'quiz' | 'chat' | 'games' | 'library' | 'marble-run' | 'game-studio';
type Subject = 'Geography' | 'Stars' | 'Math' | 'Phonics' | 'Physics';

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

interface Fact {
  title: string;
  content: string;
  subject: Subject;
}

// --- Constants ---
// KidClaw's system prompt now lives server-side in server/index.ts, next to
// the Gemini calls that use it -- the browser never needs it.

const SUBJECTS: { name: Subject; icon: React.ReactNode; color: string }[] = [
  { name: 'Geography', icon: <Globe className="w-6 h-6" />, color: 'bg-blue-500' },
  { name: 'Stars', icon: <Star className="w-6 h-6" />, color: 'bg-purple-500' },
  { name: 'Math', icon: <Calculator className="w-6 h-6" />, color: 'bg-emerald-500' },
  { name: 'Phonics', icon: <BookOpen className="w-6 h-6" />, color: 'bg-orange-500' },
  { name: 'Physics', icon: <Sparkles className="w-6 h-6" />, color: 'bg-pink-500' },
];

const KNOWLEDGE_BASE: Fact[] = [
  { subject: 'Geography', title: 'The Earth', content: 'The Earth is a big blue ball called a planet! Most of it is covered in water.' },
  { subject: 'Stars', title: 'The Sun', content: 'The Sun is actually a giant star! It gives us light and keeps us warm.' },
  { subject: 'Math', title: 'Adding', content: 'Adding is just putting things together to see how many you have in total!' },
  { subject: 'Phonics', title: 'Letter A', content: "The letter A says 'ah' like in Apple or Astronaut!" },
  { subject: 'Physics', title: 'Gravity', content: 'Gravity is the invisible force that pulls things down to the ground, like a marble falling!' },
  { subject: 'Physics', title: 'NanoClaw Speed', content: 'NanoClaw is the fastest robot! He uses physics to zoom across the track!' },
];

// --- Utilities ---
const speak = (text: string) => {
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.pitch = 1.2;
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
};

// --- Components ---

const DrivingQuizGame = ({ question, onAnswer, onNewQuestion }: { question: QuizQuestion; onAnswer: (index: number) => void; onNewQuestion: () => void }) => {
  const [carX, setCarX] = useState(0);
  const [blocks, setBlocks] = useState<{ id: number; text: string; x: number; y: number; index: number }[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [isNanoMode, setIsNanoMode] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: 600 });
  const requestRef = useRef<number>(null);

  useEffect(() => {
    if (containerRef.current) {
      const w = containerRef.current.offsetWidth;
      const h = containerRef.current.offsetHeight;
      setDimensions({ width: w, height: h });
      setCarX(w / 2 - 30);
      
      // Initialize blocks
      const newBlocks = question.options.map((opt, i) => ({
        id: i,
        text: opt,
        x: (w / 4) * i + (w / 8) - 40,
        y: -100,
        index: i
      }));
      setBlocks(newBlocks);
    }
  }, [question]);

  const animate = (time: number) => {
    setBlocks(prev => {
      const speed = isNanoMode ? 8 : 3;
      const next = prev.map(b => ({ ...b, y: b.y + speed }));
      
      // Collision detection
      const carY = dimensions.height - 120;
      const hitBlock = next.find(b => b.y + 60 > carY && b.y < carY + 100 && Math.abs(b.x + 40 - (carX + 30)) < 50);
      
      if (hitBlock && !gameOver) {
        setGameOver(true);
        onAnswer(hitBlock.index);
        return next;
      }

      // Reset if missed
      if (next.every(b => b.y > dimensions.height) && !gameOver) {
        return next.map(b => ({ ...b, y: -100 }));
      }

      return next;
    });
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [dimensions, gameOver, isNanoMode]);

  const handleMove = (e: any) => {
    const stage = e.target.getStage();
    const pos = stage.getPointerPosition();
    if (pos) setCarX(pos.x - 30);
  };

  const toggleNano = () => {
    setIsNanoMode(!isNanoMode);
    if (!isNanoMode) {
      speak("NanoClaw Turbo Mode Activated! Zoom zoom!");
    }
  };

  return (
    <div ref={containerRef} className="w-full h-[600px] glass-dark rounded-3xl overflow-hidden relative cursor-none">
      <Stage width={dimensions.width} height={dimensions.height} onMouseMove={handleMove} onTouchMove={handleMove}>
        <Layer>
          {/* Road Lines */}
          {[1, 2, 3].map(i => (
            <Rect key={i} x={(dimensions.width / 4) * i} y={0} width={4} height={dimensions.height} fill={isNanoMode ? "rgba(0,255,255,0.4)" : "rgba(255,255,255,0.2)"} dash={[20, 20]} />
          ))}

          {/* Question Text */}
          <Rect x={0} y={0} width={dimensions.width} height={100} fill="rgba(0,0,0,0.5)" />
          <KonvaText 
            text={question.question} 
            x={20} y={30} 
            width={dimensions.width - 40}
            align="center"
            fill="white" 
            fontSize={24} 
            fontStyle="bold"
          />

          {/* Answer Blocks */}
          {blocks.map(b => (
            <React.Fragment key={b.id}>
              <Rect 
                x={b.x} y={b.y} 
                width={80} height={60} 
                fill={gameOver ? (b.index === question.correctAnswer ? '#10b981' : '#ef4444') : (isNanoMode ? '#06b6d4' : '#3b82f6')} 
                cornerRadius={10}
                shadowBlur={10}
                stroke="white"
                strokeWidth={2}
              />
              <KonvaText 
                text={b.text} 
                x={b.x} y={b.y + 20} 
                width={80} 
                align="center" 
                fill="white" 
                fontSize={14} 
                fontStyle="bold"
              />
            </React.Fragment>
          ))}

          {/* The Car */}
          <Rect 
            x={carX} y={dimensions.height - 120} 
            width={60} height={100} 
            fill={isNanoMode ? "#06b6d4" : "#f43f5e"} 
            cornerRadius={12}
            shadowBlur={20}
            shadowColor={isNanoMode ? "#06b6d4" : "#f43f5e"}
          />
          {/* Car Windows */}
          <Rect x={carX + 10} y={dimensions.height - 110} width={40} height={25} fill="#94a3b8" cornerRadius={4} />
          <Rect x={carX + 10} y={dimensions.height - 60} width={40} height={15} fill="#94a3b8" cornerRadius={4} />
          {/* Headlights */}
          <Circle x={carX + 15} y={dimensions.height - 115} radius={5} fill={isNanoMode ? "#00ffff" : "#fef08a"} shadowBlur={10} shadowColor={isNanoMode ? "cyan" : "yellow"} />
          <Circle x={carX + 45} y={dimensions.height - 115} radius={5} fill={isNanoMode ? "#00ffff" : "#fef08a"} shadowBlur={10} shadowColor={isNanoMode ? "cyan" : "yellow"} />
          
          {gameOver && (
            <KonvaText 
              text={isNanoMode ? "NANO SMASHED!" : "SMASHED!"} 
              x={0} y={dimensions.height / 2} 
              width={dimensions.width} 
              align="center" 
              fill="white" 
              fontSize={60} 
              fontStyle="bold"
              shadowBlur={20}
            />
          )}
        </Layer>
      </Stage>
      
      <div className="absolute top-28 right-4">
        <button 
          onClick={toggleNano}
          className={`p-4 rounded-full glass transition-all ${isNanoMode ? 'bg-cyan-500 border-cyan-400' : 'hover:bg-white/20'}`}
        >
          <Sparkles className={`w-8 h-8 ${isNanoMode ? 'text-white animate-spin' : 'text-cyan-400'}`} />
          <span className="text-[10px] block font-bold uppercase mt-1">Nano Power</span>
        </button>
      </div>

      {gameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <button 
            onClick={() => {
              setGameOver(false);
              onNewQuestion();
            }}
            className="glass px-12 py-6 rounded-full text-3xl font-bold hover:bg-white/30 transition-all"
          >
            Next Race! 🏎️
          </button>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [mode, setMode] = useState<Mode>('home');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [quizQuestion, setQuizQuestion] = useState<QuizQuestion | null>(null);
  const [gameQuestion, setGameQuestion] = useState<QuizQuestion | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [textDraft, setTextDraft] = useState('');
  const [micUnsupported, setMicUnsupported] = useState(false);

  useEffect(() => {
    speak("Hey! What do you want to learn today?");
  }, []);

  const generateQuiz = async (subject: Subject, isGame: boolean = false) => {
    setIsLoading(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject }),
      });
      if (!res.ok) throw new Error(`Quiz request failed: ${res.status}`);
      const data = await res.json();

      if (isGame) {
        setGameQuestion(data);
      } else {
        setQuizQuestion(data);
        setMode('quiz');
      }

      const optionsText = data.options.map((opt: string, i: number) => `${i + 1}. ${opt}`).join(". ");
      speak(`${data.question}. Your choices are: ${optionsText}`);
    } catch (error) {
      console.error("Quiz generation failed", error);
      setFeedback("KidClaw couldn't think of a question. Let's try again!");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChat = async (input: string) => {
    setMode('chat');
    setIsLoading(true);
    const newHistory = [...chatHistory, { role: 'user' as const, text: input }];
    setChatHistory(newHistory);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input }),
      });
      if (!res.ok) throw new Error(`Chat request failed: ${res.status}`);
      const { reply } = await res.json();

      setChatHistory([...newHistory, { role: 'model', text: reply || "I'm not sure, but let's keep exploring!" }]);
      speak(reply || "I'm not sure, but let's keep exploring!");
    } catch (error) {
      console.error("Chat failed", error);
      const fallback = "Oops, my signal got fuzzy! Can you ask me again?";
      setChatHistory([...newHistory, { role: 'model', text: fallback }]);
      speak(fallback);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleListening = () => {
    setMode('chat');

    if (!('webkitSpeechRecognition' in window)) {
      setMicUnsupported(true);
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      handleChat(transcript);
    };

    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  const handleSendText = () => {
    const trimmed = textDraft.trim();
    if (!trimmed || isLoading) return;
    setTextDraft('');
    handleChat(trimmed);
  };

  const handleAnswer = (index: number) => {
    const currentQuestion = mode === 'games' ? gameQuestion : quizQuestion;
    if (!currentQuestion) return;

    if (index === currentQuestion.correctAnswer) {
      setFeedback("Great job! That's right!");
      speak("Great job! That's right!");
      if (mode !== 'games') {
        setTimeout(() => generateQuiz(selectedSubject!), 2000);
      }
    } else {
      setFeedback("Not quite! Let's try again.");
      speak("Not quite! Let's try again.");
    }
  };

  const GlassCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass rounded-3xl p-8 ${className}`}
    >
      {children}
    </motion.div>
  );

  return (
    <div className="relative z-10 p-6 md:p-12 max-w-4xl mx-auto font-sans">
      <div className="bg-blob bg-blue-600 top-[-10%] left-[-10%]" />
      <div className="bg-blob bg-purple-600 bottom-[-10%] right-[-10%]" />

      <header className="flex flex-col items-center gap-8 mb-12">
        <div className="flex gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleListening}
            className={`glass rounded-full p-6 flex items-center gap-4 transition-all duration-300 ${isListening ? 'bg-red-500/40 border-red-400' : 'hover:bg-white/30'}`}
          >
            <div className={`p-4 rounded-full ${isListening ? 'bg-red-500 animate-pulse' : 'bg-blue-500'}`}>
              {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </div>
            <span className="text-xl font-display font-bold tracking-wide pr-4 hidden md:inline">
              {isListening ? "Listening..." : "Ask KidClaw"}
            </span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setMode('games');
              setSelectedSubject('Physics');
              generateQuiz('Physics', true);
            }}
            className="glass rounded-full p-6 flex items-center gap-4 hover:bg-white/30"
          >
            <div className="p-4 rounded-full bg-pink-500">
              <Gamepad2 className="w-8 h-8" />
            </div>
            <span className="text-xl font-display font-bold tracking-wide pr-4 hidden md:inline">Play Games</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setMode('library')}
            className="glass rounded-full p-6 flex items-center gap-4 hover:bg-white/30"
          >
            <div className="p-4 rounded-full bg-orange-500">
              <Library className="w-8 h-8" />
            </div>
            <span className="text-xl font-display font-bold tracking-wide pr-4 hidden md:inline">Library</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setMode('marble-run')}
            className="glass rounded-full p-6 flex items-center gap-4 hover:bg-white/30"
          >
            <div className="p-4 rounded-full bg-indigo-500">
              <Hammer className="w-8 h-8" />
            </div>
            <span className="text-xl font-display font-bold tracking-wide pr-4 hidden md:inline">Builder</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setMode('game-studio')}
            className="glass rounded-full p-6 flex items-center gap-4 hover:bg-white/30"
          >
            <div className="p-4 rounded-full bg-cyan-500">
              <Wand2 className="w-8 h-8" />
            </div>
            <span className="text-xl font-display font-bold tracking-wide pr-4 hidden md:inline">Game Studio</span>
          </motion.button>
        </div>

        <h1 className="text-4xl md:text-6xl font-display font-bold text-center text-glow">
          {mode === 'home'
            ? "What do you want to learn today?"
            : mode.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
        </h1>
      </header>

      <main>
        <AnimatePresence mode="wait">
          {mode === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {SUBJECTS.map((sub) => (
                <motion.button
                  key={sub.name}
                  whileHover={{ scale: 1.02, y: -5 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setSelectedSubject(sub.name);
                    generateQuiz(sub.name);
                  }}
                  className="glass rounded-3xl p-8 flex items-center gap-6 text-left hover:bg-white/30 transition-colors group"
                >
                  <div className={`p-5 rounded-2xl ${sub.color} shadow-lg group-hover:scale-110 transition-transform`}>
                    {sub.icon}
                  </div>
                  <div>
                    <h3 className="text-2xl font-display font-bold mb-1">{sub.name}</h3>
                    <p className="text-white/60 text-sm">Let's explore {sub.name.toLowerCase()}!</p>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          )}

          {mode === 'games' && (
            <motion.div key="games" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center gap-4">
                <button onClick={() => setMode('home')} className="glass p-3 rounded-full hover:bg-white/30">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-2xl font-display font-bold">Smash the Answer! 🏎️</h2>
              </div>
              {isLoading && !gameQuestion ? (
                <div className="h-[600px] glass-dark rounded-3xl flex items-center justify-center">
                  <div className="text-2xl animate-pulse">Preparing the track...</div>
                </div>
              ) : gameQuestion ? (
                <DrivingQuizGame 
                  question={gameQuestion} 
                  onAnswer={handleAnswer} 
                  onNewQuestion={() => generateQuiz(selectedSubject || 'Physics', true)} 
                />
              ) : null}
              <p className="text-center text-white/60">Move your finger to steer the car into the right block!</p>
            </motion.div>
          )}

          {mode === 'marble-run' && (
            <motion.div key="marble-run" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center gap-4">
                <button onClick={() => setMode('home')} className="glass p-3 rounded-full hover:bg-white/30">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-2xl font-display font-bold">Marble Run Builder! 🏗️</h2>
              </div>
              <MarbleRunBuilder />
            </motion.div>
          )}

          {mode === 'game-studio' && (
            <motion.div key="game-studio" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center gap-4">
                <button onClick={() => setMode('home')} className="glass p-3 rounded-full hover:bg-white/30">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-2xl font-display font-bold">Build a New Game! ✨</h2>
              </div>
              <GameStudio />
            </motion.div>
          )}

          {mode === 'library' && (
            <motion.div key="library" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center gap-4">
                <button onClick={() => setMode('home')} className="glass p-3 rounded-full hover:bg-white/30">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-2xl font-display font-bold">KidClaw's Knowledge Base</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {KNOWLEDGE_BASE.map((fact, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ y: -5 }}
                    onClick={() => speak(fact.content)}
                    className="glass-dark rounded-3xl p-6 cursor-pointer hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 rounded-lg bg-white/10">
                        <Info className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-display uppercase tracking-widest text-white/40">{fact.subject}</span>
                    </div>
                    <h3 className="text-xl font-display font-bold mb-2">{fact.title}</h3>
                    <p className="text-white/70">{fact.content}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {mode === 'quiz' && quizQuestion && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="space-y-8"
            >
              <div className="flex items-center gap-4 mb-4">
                <button onClick={() => setMode('home')} className="glass p-3 rounded-full hover:bg-white/30">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <span className="text-white/60 font-display uppercase tracking-widest text-sm">Quiz Mode: {selectedSubject}</span>
              </div>

              <GlassCard className="text-center">
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-12 leading-tight">
                  {quizQuestion.question}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {quizQuestion.options.map((option, index) => (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleAnswer(index)}
                      className="glass-dark rounded-2xl p-6 text-xl font-medium flex items-center gap-6 hover:bg-white/10 transition-colors text-left"
                    >
                      <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-display font-bold">
                        {index + 1}
                      </span>
                      {option}
                    </motion.button>
                  ))}
                </div>

                {feedback && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mt-8 text-2xl font-bold ${feedback.includes('Great') ? 'text-emerald-400' : 'text-orange-400'}`}
                  >
                    {feedback}
                  </motion.div>
                )}
              </GlassCard>

              <div className="flex justify-center gap-4">
                <button onClick={() => generateQuiz(selectedSubject!)} className="glass px-8 py-4 rounded-full flex items-center gap-2 hover:bg-white/30">
                  <RotateCcw className="w-5 h-5" /> New Question
                </button>
                <button onClick={() => speak(`${quizQuestion.question}. Your choices are: ${quizQuestion.options.join(", ")}`)} className="glass px-8 py-4 rounded-full flex items-center gap-2 hover:bg-white/30">
                  <Volume2 className="w-5 h-5" /> Repeat
                </button>
              </div>
            </motion.div>
          )}

          {mode === 'chat' && (
            <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center gap-4">
                <button onClick={() => setMode('home')} className="glass p-3 rounded-full hover:bg-white/30">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <span className="text-white/60 font-display uppercase tracking-widest text-sm">Talking with KidClaw</span>
              </div>

              {micUnsupported && (
                <div className="glass-dark rounded-2xl p-4 text-white/70 text-sm">
                  Voice input isn't available in this browser -- type your question below instead!
                </div>
              )}

              <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-4 custom-scrollbar">
                {chatHistory.length === 0 && !isLoading && (
                  <div className="glass-dark rounded-3xl p-6 text-white/60 text-center">
                    Ask KidClaw anything about geography, stars, math, phonics, or physics!
                  </div>
                )}
                {chatHistory.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[80%] p-6 rounded-3xl ${msg.role === 'user' ? 'glass bg-blue-500/20' : 'glass-dark'}`}>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="glass-dark p-6 rounded-3xl animate-pulse">KidClaw is thinking...</div>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <input
                  type="text"
                  value={textDraft}
                  onChange={(e) => setTextDraft(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendText()}
                  placeholder="Type a question for KidClaw..."
                  className="flex-1 glass-dark rounded-2xl px-6 py-4 text-lg placeholder:text-white/40 outline-none focus:ring-2 focus:ring-blue-400"
                />
                <button
                  onClick={handleSendText}
                  disabled={!textDraft.trim() || isLoading}
                  className="glass rounded-2xl px-8 py-4 font-display font-bold hover:bg-white/30 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
                >
                  Send
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-12 text-center text-white/40 text-sm">
        <p>Made for the twins to explore the universe! 🚀</p>
      </footer>
    </div>
  );
}
