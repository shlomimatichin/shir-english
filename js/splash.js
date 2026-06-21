// Celebration effects: emoji confetti, sparkle burst, reward pop-ups, and short
// synthesized sounds (WebAudio — no audio files needed, works offline).
import { getProgress } from './storage.js';

const CONFETTI = ['🦄', '🌈', '⭐', '✨', '💖', '🌟', '🍭', '🦋', '🌸'];

let audioCtx = null;
function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  return audioCtx;
}

function tone(freq, startSec, durSec, type = 'sine', gain = 0.18) {
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + startSec;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + durSec);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + durSec + 0.02);
}

export function playCorrect() {
  if (!getProgress().soundOn) return;
  // happy rising arpeggio
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.08, 0.22, 'triangle', 0.16));
}

export function playWrong() {
  if (!getProgress().soundOn) return;
  tone(311.13, 0, 0.18, 'sine', 0.12); // gentle low "boop", never harsh
}

export function playReward() {
  if (!getProgress().soundOn) return;
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.07, 0.3, 'triangle', 0.18));
}

// Rain a burst of emoji confetti from the top of the screen.
export function confettiBurst(count = 28) {
  const layer = document.getElementById('fx-layer');
  if (!layer) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) count = Math.min(count, 8);

  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'confetti';
    el.textContent = CONFETTI[Math.floor(Math.random() * CONFETTI.length)];
    const left = Math.random() * 100;
    const dx = (Math.random() - 0.5) * 160;
    const dur = 1.1 + Math.random() * 1.1;
    const delay = Math.random() * 0.25;
    const size = 1.4 + Math.random() * 1.8;
    const rot = (Math.random() - 0.5) * 720;
    el.style.left = left + 'vw';
    el.style.fontSize = size + 'rem';
    el.style.setProperty('--dx', dx + 'px');
    el.style.setProperty('--rot', rot + 'deg');
    el.style.animationDuration = dur + 's';
    el.style.animationDelay = delay + 's';
    layer.appendChild(el);
    setTimeout(() => el.remove(), (dur + delay) * 1000 + 100);
  }
}

// Sparkles bursting outward from a specific element (e.g. the tapped tile).
export function sparkleAt(targetEl) {
  const layer = document.getElementById('fx-layer');
  if (!layer || !targetEl) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = targetEl.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  for (let i = 0; i < 10; i++) {
    const s = document.createElement('div');
    s.className = 'sparkle';
    s.textContent = '✨';
    const ang = (Math.PI * 2 * i) / 10;
    const dist = 50 + Math.random() * 50;
    s.style.left = cx + 'px';
    s.style.top = cy + 'px';
    s.style.setProperty('--sx', Math.cos(ang) * dist + 'px');
    s.style.setProperty('--sy', Math.sin(ang) * dist + 'px');
    layer.appendChild(s);
    setTimeout(() => s.remove(), 850);
  }
}

// Big centered reward pop ("you earned a crown!").
export function rewardPop(emoji, text) {
  const layer = document.getElementById('fx-layer');
  if (!layer) return;
  const wrap = document.createElement('div');
  wrap.className = 'reward-pop';
  wrap.innerHTML = `<div class="reward-emoji">${emoji}</div><div class="reward-text">${text}</div>`;
  layer.appendChild(wrap);
  confettiBurst(40);
  playReward();
  setTimeout(() => wrap.remove(), 2200);
}
