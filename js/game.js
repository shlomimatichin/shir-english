// The play loop: show a prompt, offer answer tiles, grade the first tap, then
// celebrate and move on. Always ends a question by revealing the right answer.
import { selectItem, buildQuestion, submitAnswer } from './engine.js';
import { confettiBurst, sparkleAt, rewardPop, playCorrect, playWrong } from './splash.js';

const PRAISE = ['כל הכבוד!', 'מדהים!', 'וואו!', 'יששש! 🎉', 'איזה יופי!', 'את אלופה! 💪'];
const isHebrewForm = (form) => form === 'name' || form === 'sound';

let lastId = null;
let timer = null;

export function startGame(container, nav) {
  lastId = null;
  nextQuestion(container, nav);
}

function nextQuestion(container, nav) {
  clearTimeout(timer);
  const item = selectItem(lastId);
  lastId = item.id;
  render(container, nav, buildQuestion(item));
}

function render(container, nav, q) {
  // test hook (only when the page is opened with ?debug) — never affects normal play
  if (location.search.includes('debug')) window.__correctValue = q.correct;

  const promptCls = isHebrewForm(q.promptForm) ? 'heb' : 'eng';
  const answerCls = isHebrewForm(q.answerForm) ? 'heb' : 'eng';

  const tiles = q.choices.map((c) =>
    `<button class="tile ${answerCls}" data-val="${encodeURIComponent(c)}">${c}</button>`
  ).join('');

  container.innerHTML = `
    <div class="game screen-in">
      <div class="game-top">
        <button class="home-btn" id="home-btn" aria-label="תפריט">🏠</button>
        <div class="ask">מצאי את <b>${q.answerLabel}</b></div>
        <div class="spacer"></div>
      </div>

      <div class="prompt-wrap">
        <div class="prompt-tag">${q.promptLabel}</div>
        <div class="prompt-card"><span class="prompt-value ${promptCls}">${q.promptValue}</span></div>
        <div class="feedback" id="feedback"></div>
      </div>

      <div class="choices">${tiles}</div>
    </div>`;

  container.querySelector('#home-btn').addEventListener('click', () => {
    clearTimeout(timer);
    nav.toMenu();
  });

  const state = { graded: false };
  const tileEls = Array.from(container.querySelectorAll('.tile'));
  tileEls.forEach((el) => {
    el.addEventListener('click', () => onTap(el, q, state, tileEls, container, nav));
  });
}

function onTap(el, q, state, tileEls, container, nav) {
  // After grading, any tap moves on immediately.
  if (state.graded) {
    clearTimeout(timer);
    nextQuestion(container, nav);
    return;
  }
  state.graded = true;

  const chosen = decodeURIComponent(el.dataset.val);
  const res = submitAnswer(q, chosen);
  const feedback = container.querySelector('#feedback');

  // reveal the correct tile(s)
  tileEls.forEach((t) => {
    const val = decodeURIComponent(t.dataset.val);
    if (val === q.correct) t.classList.add('right');
  });

  let delay;
  if (res.correct) {
    el.classList.add('right', 'chosen');
    sparkleAt(el);
    playCorrect();
    feedback.textContent = PRAISE[Math.floor(Math.random() * PRAISE.length)] + (res.pointsGained ? `  +${res.pointsGained}` : '');
    feedback.className = 'feedback good';
    nav.refresh();

    if (res.newOwl) { rewardPop('🦉', 'ינשוף חדש!'); delay = 2400; }
    else if (res.newToilet) { rewardPop('🚽', 'אסלה חדשה!'); delay = 2400; }
    else if (res.newUnicorn) { rewardPop('🦄', 'חד־קרן חדש!'); delay = 2400; }
    else if (res.newCrown) { rewardPop('👑', 'כתר חדש!'); delay = 2400; }
    else if (res.newStar) { rewardPop('⭐', 'כוכב חדש!'); delay = 2400; }
    else { confettiBurst(22); delay = 1200; }
  } else {
    el.classList.add('wrong', 'chosen');
    playWrong();
    feedback.textContent = 'כמעט! זה ' + q.correct;
    feedback.className = 'feedback oops';
    nav.refresh();
    delay = 2000;
  }

  timer = setTimeout(() => nextQuestion(container, nav), delay);
}
