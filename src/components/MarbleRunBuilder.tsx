import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { Play, RotateCcw, Trash2, MousePointer2 } from 'lucide-react';
import { speak, sfx } from '../lib/voice';
import { fitToScreen } from '../lib/fit';

type PieceType = 'rampR' | 'rampL' | 'block' | 'bumper';

const PIECES: { type: PieceType; emoji: string; label: string; color: string; say: string }[] = [
  { type: 'rampR', emoji: '↘️', label: 'Ramp', color: 'bg-blue-500', say: 'Ramp going down to the right!' },
  { type: 'rampL', emoji: '↙️', label: 'Ramp', color: 'bg-sky-500', say: 'Ramp going down to the left!' },
  { type: 'block', emoji: '🟧', label: 'Block', color: 'bg-orange-500', say: 'Block! A flat piece.' },
  { type: 'bumper', emoji: '🔴', label: 'Bumper', color: 'bg-red-500', say: 'Bumper! Boing boing!' },
];
const MARBLE_START = { x: 100, y: 50 };

const MarbleRunBuilder: React.FC = () => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const [count, setCount] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedType, setSelectedType] = useState<PieceType>('rampR');

  useEffect(() => {
    const el = sceneRef.current!; fitToScreen(el, 340);
    const w = el.offsetWidth, h = el.offsetHeight;
    const engine = Matter.Engine.create(); engineRef.current = engine;
    const render = Matter.Render.create({ element: el, engine, options: { width: w, height: h, wireframes: false, background: 'transparent', pixelRatio: Math.min(2, window.devicePixelRatio || 1) } });
    renderRef.current = render;
    Matter.Composite.add(engine.world, [
      Matter.Bodies.rectangle(w / 2, h + 10, w, 20, { isStatic: true, render: { fillStyle: '#1e293b' } }),
      Matter.Bodies.rectangle(-10, h / 2, 20, h, { isStatic: true }),
      Matter.Bodies.rectangle(w + 10, h / 2, 20, h, { isStatic: true }),
    ]);
    Matter.Render.run(render);
    const runner = Matter.Runner.create(); runnerRef.current = runner; Matter.Runner.run(runner, engine);
    return () => {
      Matter.Render.stop(render); render.canvas.remove();
      Matter.Runner.stop(runner); Matter.Engine.clear(engine);
    };
  }, []);

  const addElement = (e: React.PointerEvent) => {
    if (isSimulating) return;
    const rect = sceneRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const fill = PIECES.find(p => p.type === selectedType)!.color;
    const colors: Record<string, string> = { 'bg-blue-500': '#3b82f6', 'bg-sky-500': '#0ea5e9', 'bg-orange-500': '#f59e0b', 'bg-red-500': '#ef4444' };
    const body = selectedType === 'bumper'
      ? Matter.Bodies.circle(x, y, 26, { isStatic: true, restitution: 1.1, label: 'track', render: { fillStyle: colors[fill] } })
      : Matter.Bodies.rectangle(x, y, selectedType === 'block' ? 90 : 160, 20, {
          isStatic: true, label: 'track', friction: 0.02,
          angle: selectedType === 'rampR' ? 0.4 : selectedType === 'rampL' ? -0.4 : 0,
          render: { fillStyle: colors[fill] },
        });
    Matter.Composite.add(engineRef.current!.world, body);
    setCount(c => c + 1); sfx.pop();
  };

  const startSimulation = () => {
    setIsSimulating(true); sfx.vroom();
    Matter.Composite.add(engineRef.current!.world, Matter.Bodies.circle(MARBLE_START.x, MARBLE_START.y, 15, { restitution: 0.6, friction: 0.001, label: 'marble', render: { fillStyle: '#f43f5e' } }));
    speak('Here it goes! Watch gravity pull the marble down!');
  };

  const resetSimulation = () => {
    setIsSimulating(false);
    const world = engineRef.current!.world;
    Matter.Composite.allBodies(world).forEach(b => { if (b.label === 'marble') Matter.Composite.remove(world, b); });
  };

  const clearAll = () => {
    setCount(0); setIsSimulating(false); sfx.boing();
    const world = engineRef.current!.world;
    Matter.Composite.allBodies(world).forEach(b => { if (b.label === 'marble' || b.label === 'track') Matter.Composite.remove(world, b); });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 items-center justify-between glass p-4 rounded-2xl">
        <div className="flex gap-3">
          {PIECES.map(p => (
            <button key={p.type} onClick={() => { setSelectedType(p.type); sfx.tap(); speak(p.say); }} aria-label={p.say}
              className={`min-w-[88px] min-h-[80px] px-4 rounded-2xl flex flex-col items-center justify-center text-lg font-bold transition-all ${selectedType === p.type ? `${p.color} text-white ring-4 ring-white/70` : 'glass hover:bg-white/10'}`}>
              <span className="text-3xl leading-none">{p.emoji}</span>{p.label}
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <button onClick={isSimulating ? resetSimulation : startSimulation}
            className={`min-h-[80px] px-6 rounded-2xl flex items-center gap-2 text-xl font-bold text-white ${isSimulating ? 'bg-red-500' : 'bg-green-500'}`}>
            {isSimulating ? <RotateCcw className="w-7 h-7" /> : <Play className="w-7 h-7" />}
            {isSimulating ? 'Reset' : 'Drop Marble!'}
          </button>
          <button onClick={clearAll} aria-label="Clear all pieces" className="min-h-[80px] px-6 rounded-2xl glass hover:bg-red-500/20 text-red-300 flex items-center gap-2 text-xl font-bold">
            <Trash2 className="w-7 h-7" /> Clear
          </button>
        </div>
      </div>

      <div ref={sceneRef} onPointerDown={addElement} style={{ touchAction: 'none', height: 420 }}
        className="w-full glass-dark rounded-3xl relative overflow-hidden cursor-crosshair">
        <div className="absolute pointer-events-none text-center" style={{ left: MARBLE_START.x - 40, top: 8, width: 80 }}>
          <div className="text-3xl">🔴</div>
          <div className="text-xs font-bold text-white/70">Marble starts here</div>
        </div>
        {!isSimulating && count === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-white/40 pointer-events-none">
            <div className="text-center">
              <MousePointer2 className="w-12 h-12 mx-auto mb-4 opacity-40" />
              <p className="text-2xl font-display">Pick a piece, then tap here to place it!</p>
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-white/60 text-lg">Build a path from the red marble to the floor, then tap "Drop Marble!"</p>
    </div>
  );
};

export default MarbleRunBuilder;
