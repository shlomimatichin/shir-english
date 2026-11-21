// Memorize: tap-to-reveal flashcards. Random card (never one of the last 5),
// random direction. The English side has a 🔊 button with a pre-rendered MP3.
import { pickMemorize } from './engine.js';

const recent = [];

export function playWord(id) {
  try { new Audio(`assets/sound/${id}.mp3`).play().catch(() => {}); } catch { /* no audio */ }
}

const speakBtn = (id) =>
  `<button class="speak-btn" data-id="${id}" aria-label="השמע">🔊</button>`;

function side(text, isEnglish, id) {
  return isEnglish
    ? `<div class="card-line"><span class="card-text eng" dir="ltr">${text}</span>${speakBtn(id)}</div>`
    : `<div class="card-line"><span class="card-text heb">${text}</span></div>`;
}

export function startMemorize(container, nav) {
  nextCard(container, nav);
}

function nextCard(container, nav) {
  const { item, dir } = pickMemorize(recent);
  recent.push(item.id);
  if (recent.length > 20) recent.shift();
  if (location.search.includes('debug')) window.__memorizeCard = { id: item.id, dir };

  const en2he = dir === 'en2he';
  container.innerHTML = `
    <div class="game screen-in">
      <div class="game-top">
        <button class="home-btn" id="home-btn" aria-label="תפריט">🏠</button>
        <div class="ask">${en2he ? 'מה זה <b>בעברית</b>?' : 'איך אומרים <b>באנגלית</b>?'}</div>
        <div class="spacer"></div>
      </div>

      <div class="flashcard" id="card" role="button" tabindex="0">
        ${side(en2he ? item.en : item.he, en2he, item.id)}
        <div class="card-divider"></div>
        <div class="card-answer" id="answer" hidden>${side(en2he ? item.he : item.en, !en2he, item.id)}</div>
        <div class="card-hint" id="hint">👆 הקישי כדי לראות</div>
      </div>

      <button class="play-btn next-btn" id="next-btn" hidden>הבא ←</button>
    </div>`;

  const card = container.querySelector('#card');
  const reveal = () => {
    container.querySelector('#answer').hidden = false;
    container.querySelector('#hint').hidden = true;
    container.querySelector('#next-btn').hidden = false;
    card.classList.add('revealed');
  };
  card.addEventListener('click', reveal);
  card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') reveal(); });

  container.querySelectorAll('.speak-btn').forEach((b) =>
    b.addEventListener('click', (e) => { e.stopPropagation(); playWord(b.dataset.id); }));

  container.querySelector('#next-btn').addEventListener('click', () => nextCard(container, nav));
  container.querySelector('#home-btn').addEventListener('click', () => nav.toMenu());
}
