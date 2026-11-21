// Main menu: hero, two mode buttons (memorize / exam), the "treasure" collection, sound toggle,
// and a red reset-confirmation modal.
import { CONFIG } from './config.js';
import { getProgress, resetAll, persist } from './storage.js';

function collection(p) {
  // Earned trophies, biggest first: owls, toilets, unicorns (each a different hue), crowns, stars.
  let html = '';
  for (let i = 0; i < (p.owls || 0); i++) html += `<span class="coin">🦉</span>`;
  for (let i = 0; i < (p.toilets || 0); i++) html += `<span class="coin">🚽</span>`;
  for (let i = 0; i < p.unicorns; i++) {
    html += `<span class="coin uni" style="filter:hue-rotate(${i * 47}deg)">🦄</span>`;
  }
  for (let i = 0; i < p.crowns; i++) html += `<span class="coin">👑</span>`;
  for (let i = 0; i < p.stars; i++) html += `<span class="coin">⭐</span>`;
  if (!html) html = `<span class="coin-empty">עוד מעט יהיו פה כוכבים, כתרים וחדי־קרן! ✨</span>`;
  return html;
}

function progressBar(p) {
  const need = CONFIG.rewards.correctPerStar;
  const have = p.correctTowardStar;
  const pct = Math.round((have / need) * 100);
  return `
    <div class="prog">
      <div class="prog-label">עוד ${need - have} כדי לקבל כוכב ⭐</div>
      <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
    </div>`;
}

function bestLine(p) {
  if (!p.bestExam) return '';
  const last = p.lastExam ? ` · אחרון: <span class="num">${p.lastExam.correct}/${p.lastExam.total}</span>` : '';
  return `<div class="best-line">🏆 שיא במבחן: <span class="num">${p.bestExam.correct}/${p.bestExam.total}</span>${last}</div>`;
}

export function renderMenu(container, nav) {
  const p = getProgress();
  container.innerHTML = `
    <div class="menu screen-in">
      <div class="hero">
        <img class="hero-unicorn float" src="assets/art/unicorn.svg" alt="חד־קרן" />
        <img class="hero-rainbow" src="assets/art/rainbow.svg" alt="" />
        <h1 class="title">שיר לומדת אנגלית</h1>
        <p class="subtitle">אוצר מילים למבחן</p>
      </div>

      <div class="modes">
        <button class="play-btn" id="memorize-btn">📖 לשנן</button>
        <button class="play-btn pop" id="exam-btn">📝 מבחן</button>
        ${bestLine(p)}
      </div>

      <section class="shelf">
        <h2 class="shelf-title">האוצר שלי 💎</h2>
        <div class="collection">${collection(p)}</div>
        ${progressBar(p)}
      </section>

      <div class="menu-foot">
        <button class="chip" id="sound-toggle">${p.soundOn ? '🔊 צליל' : '🔇 שקט'}</button>
        <button class="chip danger-chip" id="reset-btn">🗑️ איפוס</button>
      </div>
    </div>`;

  container.querySelector('#memorize-btn').addEventListener('click', () => nav.toMemorize());
  container.querySelector('#exam-btn').addEventListener('click', () => nav.toExam());

  container.querySelector('#sound-toggle').addEventListener('click', (e) => {
    p.soundOn = !p.soundOn;
    e.currentTarget.textContent = p.soundOn ? '🔊 צליל' : '🔇 שקט';
    persist();
  });

  container.querySelector('#reset-btn').addEventListener('click', () => openResetModal(nav));
}

function openResetModal(nav) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal danger" role="dialog" aria-modal="true">
      <div class="modal-emoji">⚠️</div>
      <h3 class="modal-title">למחוק את הכול?</h3>
      <p class="modal-body">כל הניקוד, הכוכבים, הכתרים וחדי־הקרן יימחקו ולא יחזרו.</p>
      <div class="modal-actions">
        <button class="btn btn-cancel" id="m-cancel">ביטול</button>
        <button class="btn btn-danger" id="m-confirm">כן, למחוק</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  const close = () => overlay.remove();
  overlay.querySelector('#m-cancel').addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.querySelector('#m-confirm').addEventListener('click', () => {
    resetAll();
    close();
    nav.toMenu();
  });
}
