// App shell: owns the DOM root, the always-visible score ribbon, and navigation
// between the menu, memorize and exam screens.
import { getProgress } from './storage.js';
import { renderMenu } from './menu.js';
import { startMemorize } from './memorize.js';
import { startExam } from './exam.js';

const ribbonEl = document.getElementById('score-ribbon');
const screenEl = document.getElementById('screen');

function trophy(emoji, n) {
  return n > 0 ? `<span class="trophy"><span class="t-emoji">${emoji}</span><span class="t-count">${n}</span></span>` : '';
}

export function refreshRibbon() {
  const p = getProgress();
  const trophies = [trophy('🦉', p.owls), trophy('🚽', p.toilets), trophy('🦄', p.unicorns), trophy('👑', p.crowns), trophy('⭐', p.stars)]
    .filter(Boolean).join('') || '<span class="trophy trophy-empty">✨</span>';
  const flame = p.currentStreak > 0 ? `<span class="streak">🔥${p.currentStreak}</span>` : '';
  ribbonEl.innerHTML = `
    <div class="trophies">${trophies}</div>
    <div class="score-box"><span class="score-label">ניקוד</span><span class="score-num">${p.score}</span></div>
    ${flame}
  `;
}

const nav = {
  toMenu() { renderMenu(screenEl, nav); refreshRibbon(); },
  toMemorize() { startMemorize(screenEl, nav); refreshRibbon(); },
  toExam() { startExam(screenEl, nav); refreshRibbon(); },
  refresh: refreshRibbon,
};

// Resume an audio context after the first user gesture (mobile autoplay policy).
window.addEventListener('pointerdown', function unlock() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) { try { new AC().resume(); } catch {} }
  window.removeEventListener('pointerdown', unlock);
}, { once: true });

nav.toMenu();

// Register the service worker for offline play (ignored on file://).
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // A new version took over: reload once so she sees it now, not on the next launch.
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloaded) { reloaded = true; location.reload(); }
  });
}
