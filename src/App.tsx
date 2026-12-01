/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * KidClaw Explorer — offline-first learning app for kids (Android tablets first).
 * No network, no AI calls, no open microphone: every question and answer is curated in src/data/.
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CircleHelp, Volume2, Sparkles, BookOpen, Calculator, Globe, Star, RotateCcw, ChevronLeft, Library, Gamepad2, Info, Hammer, CloudSun } from 'lucide-react';
import { Stage, Layer, Circle, Rect, Text as KonvaText } from 'react-konva';
import MarbleRunBuilder from './components/MarbleRunBuilder';
import { Subject, PlayQuestion, makeDealer } from './data/questions';
import { ASK_CARDS, AskCard } from './data/askCards';
import { speak, sfx } from './lib/voice';
import { fitToScreen } from './lib/fit';

// --- Types ---
type Mode = 'home' | 'quiz' | 'ask' | 'games' | 'library' | 'marble-run';

interface Fact { title: string; content: string; subject: Subject; }

// --- Constants ---
const SUBJECTS: { name: Subject; icon: React.ReactNode; color: string }[] = [
  { name: 'Geography', icon: <Globe className="w-8 h-8" />, color: 'bg-blue-500' },
  { name: 'Stars', icon: <Star className="w-8 h-8" />, color: 'bg-purple-500' },
  { name: 'Math', icon: <Calculator className="w-8 h-8" />, color: 'bg-emerald-500' },
  { name: 'Phonics', icon: <BookOpen className="w-8 h-8" />, color: 'bg-orange-500' },
  { name: 'Physics', icon: <Sparkles className="w-8 h-8" />, color: 'bg-pink-500' },
];

const KNOWLEDGE_BASE: Fact[] = [
  { subject: 'Geography', title: 'The Earth', content: 'The Earth is a big blue ball called a planet! Most of it is covered in water.' },
  { subject: 'Geography', title: 'Continents', content: 'There are seven continents, the giant pieces of land on Earth. We live on North America!' },
  { subject: 'Stars', title: 'The Sun', content: 'The Sun is actually a giant star! It gives us light and keeps us warm.' },
  { subject: 'Stars', title: 'The Moon', content: 'The Moon travels around the Earth about once a month. Astronauts have walked on it!' },
  { subject: 'Math', title: 'Adding', content: 'Adding is putting things together to see how many you have in all. Two apples and two more apples make four apples!' },
  { subject: 'Math', title: 'Doubles', content: 'A double is when you add a number to itself. Double three is three plus three, which makes six!' },
  { subject: 'Phonics', title: 'Letter A', content: "The letter A can say 'ah' like in apple and astronaut!" },
  { subject: 'Phonics', title: 'Rhymes', content: 'Rhyming words end with the same sound, like cat, hat, and bat!' },
  { subject: 'Physics', title: 'Gravity', content: 'Gravity is the invisible pull that brings things down to the ground, like a marble falling!' },
  { subject: 'Physics', title: 'Friction', content: 'Friction is what slows things down when they rub together. A marble rolls farther on a smooth floor than on a rug!' },
  { subject: 'Physics', title: 'NanoClaw Speed', content: 'NanoClaw is the fastest robot! He uses physics to zoom across the track!' },
];

const LETTERS = ['A', 'B', 'C', 'D'];
const questionSpeech = (q: PlayQuestion) => `${q.question} Is it ${q.options.map((o, i) => (i === q.options.length - 1 ? `or ${o}` : o)).join(', ')}?`;

function loadStars(): number { try { return Number(localStorage.getItem('kidclaw-stars')) || 0; } catch { return 0; } }
function saveStars(n: number) { try { localStorage.setItem('kidclaw-stars', String(n)); } catch { /* storage may be blocked */ } }

// --- Components ---

const GlassCard = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`glass rounded-3xl p-8 ${className}`}>
    {children}
  </motion.div>
);

const BackButton = ({ onClick }: { onClick: () => void }) => (
  <button onClick={onClick} aria-label="Back to home" className="glass w-[72px] h-[72px] rounded-full flex items-center justify-center hover:bg-white/30">
    <ChevronLeft className="w-9 h-9" />
  </button>
);

const DrivingQuizGame = ({ question, onAnswer, onNewQuestion }: { question: PlayQuestion; onAnswer: (index: number) => void; onNewQuestion: () => void }) => {
  const [carX, setCarX] = useState(0);
  const carXRef = useRef(0);               // the animation loop reads the live position from here
  const [blocks, setBlocks] = useState<{ id: number; text: string; x: number; y: number; index: number }[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [isNanoMode, setIsNanoMode] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: 600 });
  const requestRef = useRef<number | null>(null);
  const lastTime = useRef<number | null>(null);   // time-based motion: same speed on fast and slow tablets
  const onAnswerRef = useRef(onAnswer);
  onAnswerRef.current = onAnswer;           // always grade against the current question
  const lane = dimensions.width / 4;
  const blockW = Math.max(80, lane - 20);
  const moveCar = (x: number) => { const nx = Math.max(0, Math.min(dimensions.width - 60, x)); carXRef.current = nx; setCarX(nx); };

  useEffect(() => {
    if (!containerRef.current) return;
    fitToScreen(containerRef.current, 380);
    const w = containerRef.current.offsetWidth, h = containerRef.current.offsetHeight;
    setDimensions({ width: w, height: h });
    carXRef.current = w / 2 - 30; setCarX(w / 2 - 30);
    const lw = w / 4, bw = Math.max(80, lw - 20);
    setBlocks(question.options.map((opt, i) => ({ id: i, text: opt, x: lw * i + (lw - bw) / 2, y: -100, index: i })));
    setGameOver(false);
  }, [question]);

  const animate = (now: number) => {
    const dt = lastTime.current == null ? 0 : Math.min(0.05, (now - lastTime.current) / 1000);
    lastTime.current = now;
    setBlocks(prev => {
      const speed = (isNanoMode ? 420 : 150) * dt;   // pixels per second
      const next = prev.map(b => ({ ...b, y: b.y + speed }));
      const carY = dimensions.height - 120, carMid = carXRef.current + 30;
      const hitBlock = next.find(b => b.y + 70 > carY && b.y < carY + 100 && carMid > b.x && carMid < b.x + blockW);
      if (hitBlock && !gameOver) { setGameOver(true); onAnswerRef.current(hitBlock.index); return next; }
      if (next.every(b => b.y > dimensions.height) && !gameOver) return next.map(b => ({ ...b, y: -100 }));
      return next;
    });
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    if (gameOver) return;
    lastTime.current = null;
    requestRef.current = requestAnimationFrame(animate);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [dimensions, gameOver, isNanoMode, blockW]);

  const handleMove = (e: any) => {
    const pos = e.target.getStage().getPointerPosition();
    if (pos) moveCar(pos.x - 30);
  };

  const toggleNano = () => {
    setIsNanoMode(!isNanoMode);
    if (!isNanoMode) { sfx.vroom(); speak('NanoClaw Turbo Mode Activated! Zoom zoom!'); }
  };

  return (
    <div ref={containerRef} className="w-full glass-dark rounded-3xl overflow-hidden relative" style={{ touchAction: 'none', height: 480 }}>
      <Stage width={dimensions.width} height={dimensions.height} onMouseMove={handleMove} onTouchMove={handleMove} onTouchStart={handleMove} onMouseDown={handleMove}>
        <Layer>
          {[1, 2, 3].map(i => (
            <Rect key={i} x={lane * i} y={0} width={4} height={dimensions.height} fill={isNanoMode ? 'rgba(0,255,255,0.4)' : 'rgba(255,255,255,0.2)'} dash={[20, 20]} />
          ))}
          <Rect x={0} y={0} width={dimensions.width} height={100} fill="rgba(0,0,0,0.5)" />
          <KonvaText text={question.question} x={20} y={24} width={dimensions.width - 40} align="center" fill="white" fontSize={26} fontStyle="bold" />
          {blocks.map(b => (
            <React.Fragment key={b.id}>
              <Rect x={b.x} y={b.y} width={blockW} height={70} cornerRadius={14} shadowBlur={10} stroke="white" strokeWidth={2}
                fill={gameOver ? (b.index === question.correctAnswer ? '#10b981' : '#ef4444') : (isNanoMode ? '#06b6d4' : '#3b82f6')} />
              <KonvaText text={b.text} x={b.x + 6} y={b.y + 14} width={blockW - 12} height={44} align="center" verticalAlign="middle" fill="white" fontSize={20} fontStyle="bold" />
            </React.Fragment>
          ))}
          <Rect x={carX} y={dimensions.height - 120} width={60} height={100} fill={isNanoMode ? '#06b6d4' : '#f43f5e'} cornerRadius={12} shadowBlur={20} shadowColor={isNanoMode ? '#06b6d4' : '#f43f5e'} />
          <Rect x={carX + 10} y={dimensions.height - 110} width={40} height={25} fill="#94a3b8" cornerRadius={4} />
          <Rect x={carX + 10} y={dimensions.height - 60} width={40} height={15} fill="#94a3b8" cornerRadius={4} />
          <Circle x={carX + 15} y={dimensions.height - 115} radius={5} fill={isNanoMode ? '#00ffff' : '#fef08a'} shadowBlur={10} shadowColor={isNanoMode ? 'cyan' : 'yellow'} />
          <Circle x={carX + 45} y={dimensions.height - 115} radius={5} fill={isNanoMode ? '#00ffff' : '#fef08a'} shadowBlur={10} shadowColor={isNanoMode ? 'cyan' : 'yellow'} />
          {gameOver && (
            <KonvaText text={isNanoMode ? 'NANO SMASHED!' : 'SMASHED!'} x={0} y={dimensions.height / 2 - 80} width={dimensions.width} align="center" fill="white" fontSize={60} fontStyle="bold" shadowBlur={20} />
          )}
        </Layer>
      </Stage>

      <div className="absolute top-28 right-4">
        <button onClick={toggleNano} aria-label="Nano power turbo mode"
          className={`w-[88px] h-[88px] rounded-full glass flex flex-col items-center justify-center transition-all ${isNanoMode ? 'bg-cyan-500 border-cyan-400' : 'hover:bg-white/20'}`}>
          <Sparkles className={`w-8 h-8 ${isNanoMode ? 'text-white animate-spin' : 'text-cyan-400'}`} />
          <span className="text-[11px] block font-bold uppercase mt-1">Nano</span>
        </button>
      </div>

      {gameOver && (
        <div className="absolute inset-0 flex items-end justify-center pb-16 bg-black/30">
          <button onClick={() => { setGameOver(false); onNewQuestion(); }} className="glass px-12 py-6 min-h-[88px] rounded-full text-3xl font-bold hover:bg-white/30 transition-all">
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
  const [quizQuestion, setQuizQuestion] = useState<PlayQuestion | null>(null);
  const [gameQuestion, setGameQuestion] = useState<PlayQuestion | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [asked, setAsked] = useState<AskCard | null>(null);
  const [stars, setStars] = useState(loadStars);
  const deal = useMemo(makeDealer, []);
  const advancing = useRef(false);

  useEffect(() => { speak('Hey! What do you want to learn today?'); }, []);

  const addStar = () => setStars(s => { const n = s + 1; saveStars(n); return n; });

  const nextQuestion = (subject: Subject, isGame = false) => {
    const q = deal(subject);
    setFeedback(null); advancing.current = false;
    if (isGame) setGameQuestion(q); else { setQuizQuestion(q); setMode('quiz'); }
    speak(questionSpeech(q));
  };

  const handleAnswer = (index: number) => {
    const q = mode === 'games' ? gameQuestion : quizQuestion;
    if (!q || advancing.current) return;
    const right = q.options[q.correctAnswer];
    if (index === q.correctAnswer) {
      sfx.chime(); addStar();
      setFeedback(`Great job! ${right} is right! ⭐`);
      if (mode === 'games') { speak(`Great job! ${right} is right!`); return; }
      advancing.current = true;
      speak(`Great job! ${right} is right!`, () => { if (advancing.current) nextQuestion(selectedSubject!); });
    } else {
      sfx.boing();
      if (mode === 'games') { setFeedback(`Oops! The answer was ${right}.`); speak(`Oops! The answer was ${right}. Let's race again!`); }
      else { setFeedback("Not quite! Let's try again."); speak("Not quite! Let's try again."); }
    }
  };

  const goHome = () => { advancing.current = false; setAsked(null); setMode('home'); sfx.tap(); };
  const ask = (c: AskCard) => { sfx.pop(); setAsked(c); speak(`${c.question} ${c.answer}`); };

  const NavButton = ({ onClick, color, icon, label }: { onClick: () => void; color: string; icon: React.ReactNode; label: string }) => (
    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onClick} aria-label={label}
      className="glass rounded-full p-4 flex items-center gap-3 hover:bg-white/30 min-h-[88px]">
      <div className={`p-4 rounded-full ${color}`}>{icon}</div>
      <span className="text-xl font-display font-bold tracking-wide pr-4 hidden md:inline">{label}</span>
    </motion.button>
  );

  const title = 'What do you want to learn today?';

  return (
    <div className="relative z-10 p-6 md:p-10 max-w-6xl mx-auto font-sans">
      <div className="bg-blob bg-blue-600 top-[-10%] left-[-10%]" />
      <div className="bg-blob bg-purple-600 bottom-[-10%] right-[-10%]" />

      <header className={`flex flex-col items-center gap-6 ${mode === 'home' ? 'mb-10' : 'mb-6'}`}>
        <div className="flex flex-wrap justify-center gap-4">
          <NavButton onClick={() => { sfx.tap(); setAsked(null); setMode('ask'); speak('Tap a question, and I will tell you the answer!'); }} color="bg-blue-500" icon={<CircleHelp className="w-8 h-8" />} label="Ask KidClaw" />
          <NavButton onClick={() => { sfx.tap(); setMode('games'); setSelectedSubject('Physics'); nextQuestion('Physics', true); }} color="bg-pink-500" icon={<Gamepad2 className="w-8 h-8" />} label="Play Games" />
          <NavButton onClick={() => { sfx.tap(); setMode('library'); }} color="bg-orange-500" icon={<Library className="w-8 h-8" />} label="Library" />
          <NavButton onClick={() => { sfx.tap(); setMode('marble-run'); }} color="bg-indigo-500" icon={<Hammer className="w-8 h-8" />} label="Builder" />
          <button onClick={() => speak(`You have ${stars} stars! Keep exploring!`)} aria-label={`${stars} stars`}
            className="glass rounded-full px-6 min-h-[88px] text-3xl font-display font-bold">⭐ {stars}</button>
        </div>
        {mode === 'home' && <h1 className="text-4xl md:text-6xl font-display font-bold text-center text-glow">{title}</h1>}
      </header>

      <main>
        <AnimatePresence mode="wait">
          {mode === 'home' && (
            <motion.div key="home" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {SUBJECTS.map(sub => (
                <motion.button key={sub.name} whileHover={{ scale: 1.02, y: -5 }} whileTap={{ scale: 0.98 }}
                  onClick={() => { sfx.tap(); setSelectedSubject(sub.name); nextQuestion(sub.name); }}
                  className="glass rounded-3xl p-8 flex items-center gap-6 text-left hover:bg-white/30 transition-colors group min-h-[120px]">
                  <div className={`p-5 rounded-2xl ${sub.color} shadow-lg group-hover:scale-110 transition-transform`}>{sub.icon}</div>
                  <div>
                    <h3 className="text-2xl font-display font-bold mb-1">{sub.name}</h3>
                    <p className="text-white/60 text-base">Let's explore {sub.name.toLowerCase()}!</p>
                  </div>
                </motion.button>
              ))}
              <motion.a href="./puff/index.html" whileHover={{ scale: 1.02, y: -5 }} whileTap={{ scale: 0.98 }} onClick={() => sfx.tap()}
                className="glass rounded-3xl p-8 flex items-center gap-6 text-left hover:bg-white/30 transition-colors group min-h-[120px]">
                <div className="p-5 rounded-2xl bg-sky-500 shadow-lg group-hover:scale-110 transition-transform"><CloudSun className="w-8 h-8" /></div>
                <div>
                  <h3 className="text-2xl font-display font-bold mb-1">Weather &amp; Maps</h3>
                  <p className="text-white/60 text-base">Explore with Puff the cloud!</p>
                </div>
              </motion.a>
            </motion.div>
          )}

          {mode === 'ask' && (
            <motion.div key="ask" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center gap-4">
                <BackButton onClick={goHome} />
                <h2 className="text-2xl font-display font-bold">Tap a question! KidClaw knows the answer.</h2>
              </div>
              {asked && (
                <GlassCard className="flex flex-col md:flex-row items-start gap-6">
                  <div className={`text-6xl p-5 rounded-3xl ${asked.color}`}>{asked.emoji}</div>
                  <div className="flex-1">
                    <h3 className="text-3xl font-display font-bold mb-3">{asked.question}</h3>
                    <p className="text-2xl leading-snug text-white/90">{asked.answer}</p>
                  </div>
                  <button onClick={() => speak(`${asked.question} ${asked.answer}`)} aria-label="Say it again" className="glass w-[72px] h-[72px] rounded-full flex items-center justify-center shrink-0">
                    <Volume2 className="w-8 h-8" />
                  </button>
                </GlassCard>
              )}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {ASK_CARDS.map(c => (
                  <motion.button key={c.question} whileTap={{ scale: 0.96 }} onClick={() => ask(c)}
                    className={`glass-dark rounded-3xl p-5 min-h-[140px] flex flex-col items-center justify-center gap-2 text-center ${asked === c ? 'ring-4 ring-yellow-300' : ''}`}>
                    <span className="text-5xl">{c.emoji}</span>
                    <span className="text-lg font-bold leading-tight">{c.question}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {mode === 'games' && (
            <motion.div key="games" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center gap-4">
                <BackButton onClick={goHome} />
                <h2 className="text-2xl font-display font-bold">Smash the Answer! 🏎️</h2>
                <div className="flex gap-2 ml-auto flex-wrap">
                  {SUBJECTS.map(s => (
                    <button key={s.name} onClick={() => { sfx.tap(); setSelectedSubject(s.name); nextQuestion(s.name, true); }} aria-label={`Race ${s.name} questions`}
                      className={`rounded-2xl min-w-[72px] min-h-[72px] flex items-center justify-center ${selectedSubject === s.name ? s.color : 'glass'}`}>{s.icon}</button>
                  ))}
                </div>
              </div>
              {gameQuestion && (
                <DrivingQuizGame question={gameQuestion} onAnswer={handleAnswer} onNewQuestion={() => nextQuestion(selectedSubject || 'Physics', true)} />
              )}
              <p className="text-center text-xl text-white/80 min-h-[2rem]">{feedback || 'Slide your finger to steer the car into the right answer!'}</p>
            </motion.div>
          )}

          {mode === 'marble-run' && (
            <motion.div key="marble-run" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center gap-4">
                <BackButton onClick={goHome} />
                <h2 className="text-2xl font-display font-bold">Marble Run Builder! 🏗️</h2>
              </div>
              <MarbleRunBuilder />
            </motion.div>
          )}

          {mode === 'library' && (
            <motion.div key="library" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center gap-4">
                <BackButton onClick={goHome} />
                <h2 className="text-2xl font-display font-bold">KidClaw's Library — tap a card to hear it!</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {KNOWLEDGE_BASE.map((fact, i) => (
                  <motion.button key={i} whileHover={{ y: -5 }} whileTap={{ scale: 0.98 }} onClick={() => { sfx.pop(); speak(`${fact.title}. ${fact.content}`); }}
                    className="glass-dark rounded-3xl p-6 text-left hover:bg-white/10 transition-colors min-h-[120px]">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 rounded-lg bg-white/10"><Info className="w-5 h-5" /></div>
                      <span className="text-sm font-display uppercase tracking-widest text-white/50">{fact.subject}</span>
                    </div>
                    <h3 className="text-2xl font-display font-bold mb-2">{fact.title}</h3>
                    <p className="text-lg text-white/80">{fact.content}</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {mode === 'quiz' && quizQuestion && (
            <motion.div key="quiz" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-8">
              <div className="flex items-center gap-4 mb-4">
                <BackButton onClick={goHome} />
                <span className="text-white/70 font-display uppercase tracking-widest text-base">Quiz: {selectedSubject}</span>
              </div>
              <GlassCard className="text-center">
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-10 leading-tight">{quizQuestion.question}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {quizQuestion.options.map((option, index) => (
                    <motion.button key={`${quizQuestion.question}-${index}`} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => handleAnswer(index)}
                      className="glass-dark rounded-2xl p-6 min-h-[88px] text-2xl font-medium flex items-center gap-6 hover:bg-white/10 transition-colors text-left">
                      <span className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center font-display font-bold shrink-0">{LETTERS[index]}</span>
                      {option}
                    </motion.button>
                  ))}
                </div>
                {feedback && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className={`mt-8 text-3xl font-bold ${feedback.startsWith('Great') ? 'text-emerald-400' : 'text-orange-400'}`}>{feedback}</motion.div>
                )}
              </GlassCard>
              <div className="flex justify-center gap-4">
                <button onClick={() => nextQuestion(selectedSubject!)} className="glass px-8 min-h-[72px] rounded-full flex items-center gap-2 text-xl hover:bg-white/30">
                  <RotateCcw className="w-6 h-6" /> New Question
                </button>
                <button onClick={() => speak(questionSpeech(quizQuestion))} className="glass px-8 min-h-[72px] rounded-full flex items-center gap-2 text-xl hover:bg-white/30">
                  <Volume2 className="w-6 h-6" /> Repeat
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-12 text-center text-white/40 text-sm">
        <p>Made for curious explorers! 🚀 Works offline.</p>
      </footer>
    </div>
  );
}
