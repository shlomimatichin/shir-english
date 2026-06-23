// Game logic: weighted item selection, question building, grading, weighting,
// scoring and the reward ladder. No DOM here — pure-ish, easy to reason about.
import { CONFIG } from './config.js';
import { ITEMS, FORM_LABEL } from './data.js';
import { getProgress, getItemStat, persist } from './storage.js';

const enabledItems = () => ITEMS.filter((it) => it.enabled);

// Valid prompt/answer form pairs per item type.
const formsOf = (item) => Object.keys(item.forms);

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// --- weighted-random item selection (avoids repeating the last item) ---
export function selectItem(lastId = null) {
  let pool = enabledItems();
  if (lastId && pool.length > 1) pool = pool.filter((it) => it.id !== lastId);

  const weights = pool.map((it) => getItemStat(it.id).weight);
  const total = weights.reduce((s, w) => s + w, 0);
  let r = Math.random() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

// --- build a question for an item ---
// Shows one form, asks for another. Choices are the same answer-form drawn from
// items of the SAME type (so a single-letter sound is never mixed with a combo).
export function buildQuestion(item) {
  const forms = formsOf(item);
  const promptForm = pick(forms);
  const answerForm = pick(forms.filter((f) => f !== promptForm));

  const correct = item.forms[answerForm];

  // distractors: other same-type items that have this answer form, unique strings
  const seen = new Set([correct]);
  const distractors = [];
  for (const other of shuffle(enabledItems())) {
    if (other.type !== item.type) continue;
    if (other.id === item.id) continue;
    const val = other.forms[answerForm];
    if (val == null || seen.has(val)) continue;
    seen.add(val);
    distractors.push(val);
    if (distractors.length >= CONFIG.maxChoices - 1) break;
  }

  const choices = shuffle([correct, ...distractors]);

  return {
    itemId: item.id,
    type: item.type,
    promptForm,
    answerForm,
    promptValue: item.forms[promptForm],
    promptLabel: FORM_LABEL[promptForm],
    answerLabel: FORM_LABEL[answerForm],
    correct,
    choices,
  };
}

// --- adjust an item's frequency weight after an answer ---
function adjustWeight(stat, wasCorrect) {
  const w = CONFIG.weight;
  if (wasCorrect) {
    stat.consecutiveCorrect += 1;
    if (stat.consecutiveCorrect >= w.easeAfterStreak) {
      stat.weight = Math.max(w.min, stat.weight * w.downFactor);
    }
  } else {
    stat.consecutiveCorrect = 0;
    stat.weight = Math.min(w.max, stat.weight * w.upFactor + w.upAdd);
  }
}

// --- grade an answer string; updates score, streak, rewards, weights ---
// Returns what changed so the UI can celebrate appropriately.
export function submitAnswer(question, chosenValue) {
  const correct = chosenValue === question.correct;
  const p = getProgress();
  const stat = getItemStat(question.itemId);

  const result = {
    correct,
    pointsGained: 0,
    newStar: false,
    newCrown: false,
    newUnicorn: false,
    newToilet: false,
    newOwl: false,
    streak: p.currentStreak,
  };

  adjustWeight(stat, correct);

  if (correct) {
    stat.correct += 1;
    p.currentStreak += 1;
    p.bestStreak = Math.max(p.bestStreak, p.currentStreak);

    const bonus = Math.min(CONFIG.points.streakBonusMax, p.currentStreak * CONFIG.points.streakStep);
    result.pointsGained = CONFIG.points.correct + bonus;
    p.score += result.pointsGained;

    // reward ladder: 7-in-a-row -> star -> crown -> unicorn -> toilet -> owl
    p.correctTowardStar += 1;
    if (p.correctTowardStar >= CONFIG.rewards.correctPerStar) {
      p.correctTowardStar = 0;
      p.stars += 1;
      result.newStar = true;
      if (p.stars >= CONFIG.rewards.starsPerCrown) {
        p.stars -= CONFIG.rewards.starsPerCrown;
        p.crowns += 1;
        result.newCrown = true;
        if (p.crowns >= CONFIG.rewards.crownsPerUnicorn) {
          p.crowns -= CONFIG.rewards.crownsPerUnicorn;
          p.unicorns += 1;
          result.newUnicorn = true;
          if (p.unicorns >= CONFIG.rewards.unicornsPerToilet) {
            p.unicorns -= CONFIG.rewards.unicornsPerToilet;
            p.toilets += 1;
            result.newToilet = true;
            if (p.toilets >= CONFIG.rewards.toiletsPerOwl) {
              p.toilets -= CONFIG.rewards.toiletsPerOwl;
              p.owls += 1;
              result.newOwl = true;
            }
          }
        }
      }
    }
  } else {
    stat.wrong += 1;
    p.currentStreak = 0;
    p.correctTowardStar = 0; // a star requires CONSECUTIVE correct answers
  }

  result.streak = p.currentStreak;
  persist();
  return result;
}
