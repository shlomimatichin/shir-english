// Exam: every item once, fresh shuffle, random direction. 6 options, no audio.
// Live "question n/32 · ✓ k" header, then a summary with the missed items.
import { buildExam, buildOptions, awardCorrect, awardWrong, finishExam } from './engine.js';
import { confettiBurst, sparkleAt, rewardPop, playCorrect, playWrong, playReward } from './splash.js';

const PRAISE = ['כל הכבוד!', 'מדהים!', 'וואו!', 'יששש! 🎉', 'איזה יופי!', 'את אלופה! 💪'];
const REWARDS = [
  ['newOwl', '🦉', 'ינשוף חדש!'],
  ['newToilet', '🚽', 'אסלה חדשה!'],
  ['newUnicorn', '🦄', 'חד־קרן חדש!'],
  ['newCrown', '👑', 'כתר חדש!'],
  ['newStar', '⭐', 'כוכב חדש!'],
];

const SKIP_GUARD_MS = 600;
let timer = null;
let session = null; // { questions, index, correct, missed }

const textSpan = (text, isEnglish) =>
  isEnglish ? `<span class="eng" dir="ltr">${text}</span>` : `<span class="heb">${text}</span>`;

export function startExam(container, nav) {
  clearTimeout(timer);
  session = { questions: buildExam(), index: 0, correct: 0, missed: [] };
  showQuestion(container, nav);
}

function showQuestion(container, nav) {
  clearTimeout(timer);
  const s = session;
  if (s.index >= s.questions.length) return showSummary(container, nav);

  const { item, dir } = s.questions[s.index];
  const q = buildOptions(item, dir);
  const en2he = dir === 'en2he';
  if (location.search.includes('debug')) window.__correctValue = q.correct;

  const tiles = q.options.map((o, i) =>
    `<button class="tile ${en2he ? 'heb' : 'eng'}" data-i="${i}" ${en2he ? '' : 'dir="ltr"'}>${o}</button>`
  ).join('');

  container.innerHTML = `
    <div class="game screen-in">
      <div class="game-top">
        <button class="home-btn" id="home-btn" aria-label="תפריט">🏠</button>
        <div class="exam-status">שאלה <span class="num">${s.index + 1}/${s.questions.length}</span> · ✓ <span class="num">${s.correct}</span></div>
        <div class="spacer"></div>
      </div>
      <div class="exam-bar"><div class="exam-bar-fill" style="width:${Math.round((s.index / s.questions.length) * 100)}%"></div></div>

      <div class="prompt-wrap">
        <div class="prompt-tag">${en2he ? 'מה זה בעברית?' : 'איך אומרים באנגלית?'}</div>
        <div class="prompt-card">${textSpan(q.prompt, !en2he).replace('class="', 'class="prompt-value ')}</div>
        <div class="feedback" id="feedback"></div>
      </div>

      <div class="choices words">${tiles}</div>
    </div>`;

  container.querySelector('#home-btn').addEventListener('click', () => {
    clearTimeout(timer);
    session = null; // abandoned exams are not scored
    nav.toMenu();
  });

  let gradedAt = 0;
  const tileEls = Array.from(container.querySelectorAll('.tile'));
  tileEls.forEach((el) => el.addEventListener('click', () => {
    if (gradedAt) {
      // tap to skip ahead — but ignore a quick double-tap so the correction is seen
      if (Date.now() - gradedAt < SKIP_GUARD_MS) return;
      s.index += 1; showQuestion(container, nav); return;
    }
    gradedAt = Date.now();
    const chosen = q.options[Number(el.dataset.i)];
    const feedback = container.querySelector('#feedback');
    tileEls.forEach((t) => { if (q.options[Number(t.dataset.i)] === q.correct) t.classList.add('right'); });

    let delay;
    if (chosen === q.correct) {
      s.correct += 1;
      el.classList.add('right', 'chosen');
      sparkleAt(el);
      playCorrect();
      const res = awardCorrect();
      feedback.textContent = PRAISE[Math.floor(Math.random() * PRAISE.length)] + `  +${res.pointsGained}`;
      feedback.className = 'feedback good';
      const reward = REWARDS.find(([flag]) => res[flag]);
      if (reward) { rewardPop(reward[1], reward[2]); delay = 2400; } else { confettiBurst(22); delay = 1200; }
    } else {
      s.missed.push({ item, dir, chosen });
      el.classList.add('wrong', 'chosen');
      playWrong();
      awardWrong();
      feedback.innerHTML = 'כמעט! התשובה: ' + textSpan(q.correct, !en2he);
      feedback.className = 'feedback oops';
      delay = 2200;
    }
    container.querySelector('.exam-status').innerHTML =
      `שאלה <span class="num">${s.index + 1}/${s.questions.length}</span> · ✓ <span class="num">${s.correct}</span>`;
    nav.refresh();
    timer = setTimeout(() => { s.index += 1; showQuestion(container, nav); }, delay);
  }));
}

function showSummary(container, nav) {
  const s = session;
  const total = s.questions.length;
  const { isBest } = finishExam(s.correct, total);
  const ratio = s.correct / total;
  const msg = ratio >= 0.9 ? 'מושלם! 🦄' : ratio >= 0.7 ? 'כל הכבוד! 🌟' : 'עוד קצת תרגול 💪';

  const missed = s.missed.map(({ item }) =>
    `<li class="missed-row"><span class="eng" dir="ltr">${item.en}</span><span class="missed-dash">—</span><span class="heb">${item.he}</span></li>`
  ).join('');

  container.innerHTML = `
    <div class="summary screen-in">
      <div class="summary-title">סוף המבחן</div>
      <div class="summary-score num">${s.correct}/${total}</div>
      <div class="summary-msg">${msg}</div>
      ${isBest ? '<div class="summary-best">🏆 שיא חדש!</div>' : ''}
      ${missed ? `<section class="shelf"><h2 class="shelf-title">כדאי לחזור על:</h2><ul class="missed">${missed}</ul></section>` : ''}
      <div class="summary-actions">
        <button class="play-btn" id="again-btn">📝 מבחן חדש</button>
        <button class="chip" id="menu-btn">🏠 לתפריט</button>
      </div>
    </div>`;

  if (ratio >= 0.9) { confettiBurst(60); playReward(); }
  nav.refresh();
  session = null;
  container.querySelector('#again-btn').addEventListener('click', () => startExam(container, nav));
  container.querySelector('#menu-btn').addEventListener('click', () => nav.toMenu());
}
