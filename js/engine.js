// Pure game logic: memorize picking, exam building, answer options, rewards.
import { ITEMS } from './data.js';
import { CONFIG } from './config.js';
import { getProgress, persist } from './storage.js';

const DIRS = ['en2he', 'he2en'];
const randDir = () => DIRS[Math.floor(Math.random() * 2)];
const answerKey = (dir) => (dir === 'en2he' ? 'he' : 'en');

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Random card, never one of the last N shown. Caller keeps `recentIds`.
export function pickMemorize(recentIds = []) {
  const blocked = new Set(recentIds.slice(-CONFIG.memorizeNoRepeat));
  const pool = ITEMS.filter((i) => !blocked.has(i.id));
  const item = pool[Math.floor(Math.random() * pool.length)];
  return { item, dir: randDir() };
}

// Every item exactly once, fresh order, random direction per question.
export function buildExam() {
  return shuffle(ITEMS).map((item) => ({ item, dir: randDir() }));
}

// Prompt + correct answer + shuffled options (wrong ones: other same-kind answers).
export function buildOptions(item, dir) {
  const key = answerKey(dir);
  const correct = item[key];
  const others = [...new Set(
    ITEMS.filter((o) => o.kind === item.kind && o.id !== item.id).map((o) => o[key])
  )].filter((s) => s !== correct);
  const wrong = shuffle(others).slice(0, CONFIG.examOptions - 1);
  return {
    prompt: dir === 'en2he' ? item.en : item.he,
    correct,
    options: shuffle([correct, ...wrong]),
  };
}

// --- rewards: 7 in a row -> star -> crown -> unicorn -> toilet -> owl ---
const LADDER = [
  ['stars', 'starsPerCrown', 'crowns', 'newCrown'],
  ['crowns', 'crownsPerUnicorn', 'unicorns', 'newUnicorn'],
  ['unicorns', 'unicornsPerToilet', 'toilets', 'newToilet'],
  ['toilets', 'toiletsPerOwl', 'owls', 'newOwl'],
];

export function awardCorrect() {
  const p = getProgress();
  const res = { pointsGained: 0, newStar: false, newCrown: false, newUnicorn: false, newToilet: false, newOwl: false };
  p.currentStreak += 1;
  p.bestStreak = Math.max(p.bestStreak, p.currentStreak);
  const bonus = Math.min(CONFIG.points.streakBonusMax, p.currentStreak * CONFIG.points.streakStep);
  res.pointsGained = CONFIG.points.correct + bonus;
  p.score += res.pointsGained;

  p.correctTowardStar += 1;
  if (p.correctTowardStar >= CONFIG.rewards.correctPerStar) {
    p.correctTowardStar = 0;
    p.stars += 1;
    res.newStar = true;
    for (const [from, perKey, to, flag] of LADDER) {
      if (p[from] < CONFIG.rewards[perKey]) break;
      p[from] -= CONFIG.rewards[perKey];
      p[to] += 1;
      res[flag] = true;
    }
  }
  persist();
  return res;
}

export function awardWrong() {
  const p = getProgress();
  p.currentStreak = 0;
  p.correctTowardStar = 0; // a star requires CONSECUTIVE correct answers
  persist();
}

export function finishExam(correct, total) {
  const p = getProgress();
  p.lastExam = { correct, total };
  const isBest = !p.bestExam || correct > p.bestExam.correct;
  if (isBest) p.bestExam = { correct, total };
  persist();
  return { isBest };
}
