/**
 * Voice + sound helpers. Offline only: device text-to-speech (Android: Google TTS with the
 * offline English voice downloaded) and synthesized Web Audio sounds. Safe when either is missing.
 */
let voice: SpeechSynthesisVoice | null = null;

function pickVoice() {
  const s = window.speechSynthesis; if (!s) return;
  const all = s.getVoices(); const en = all.filter(v => /^en[-_]US/i.test(v.lang));
  voice = en.find(v => v.localService) || en[0] || all.find(v => /^en/i.test(v.lang)) || null;
}
if (typeof window !== 'undefined' && window.speechSynthesis) {
  pickVoice();
  try { window.speechSynthesis.onvoiceschanged = pickVoice; } catch { /* some WebViews forbid this */ }
}

let current: SpeechSynthesisUtterance | null = null;

/** Speak text; `onDone` runs when speaking ends (or right away-ish if speech is unavailable). */
export function speak(text: string, onDone?: () => void) {
  const s = window.speechSynthesis;
  if (!s) { if (onDone) setTimeout(onDone, Math.max(1200, text.split(' ').length * 300)); return; }
  try {
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = 'en-US'; u.rate = 0.9; u.pitch = 1.15;
    let done = false;
    const finish = () => { if (done || current !== u) return; done = true; current = null; onDone?.(); };
    u.onend = u.onerror = finish;
    current = u;
    // speak() right after cancel() clips the first word in Chrome; defer a tick.
    setTimeout(() => { if (current === u) s.speak(u); }, 30);
    // backstop: some engines never fire onend
    if (onDone) setTimeout(finish, Math.max(12000, text.split(' ').length * 700));
  } catch { onDone?.(); }
}

export function stopSpeaking() { current = null; try { window.speechSynthesis?.cancel(); } catch { /* ignore */ } }

/* ---------- tiny synthesized sound kit ---------- */
let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}
function tone(f: number, dur: number, at = 0, type: OscillatorType = 'sine', vol = 0.2, to?: number) {
  const c = audio(); if (!c) return;
  const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
}
export const sfx = {
  tap: () => tone(660, 0.08, 0, 'triangle', 0.15),
  chime: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, i * 0.09)),
  boing: () => tone(330, 0.35, 0, 'triangle', 0.2, 150),
  vroom: () => tone(70, 1.1, 0, 'sawtooth', 0.06, 220),
  pop: () => tone(480, 0.12, 0, 'triangle', 0.25, 920),
};
