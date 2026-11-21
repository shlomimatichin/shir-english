// Persistent progress in localStorage. Survives closing and reopening.
import { CONFIG } from './config.js';

const KEY = 'shir-english:progress';

function freshProgress() {
  return {
    version: CONFIG.schemaVersion,
    score: 0,
    stars: 0,
    crowns: 0,
    unicorns: 0,
    toilets: 0,
    owls: 0,
    currentStreak: 0,   // consecutive correct answers (resets on a wrong answer)
    bestStreak: 0,
    correctTowardStar: 0, // counts up to CONFIG.rewards.correctPerStar
    soundOn: true,
    bestExam: null,     // { correct, total } — best finished exam
    lastExam: null,     // { correct, total } — most recent finished exam
  };
}

let progress = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshProgress();
    const data = JSON.parse(raw);
    if (data.version !== CONFIG.schemaVersion) {
      // Simple migration: keep nothing risky, start clean on a schema bump.
      return freshProgress();
    }
    const { items, ...rest } = data; // `items` (old per-letter weights) is no longer used
    return { ...freshProgress(), ...rest };
  } catch {
    return freshProgress();
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    /* storage full / disabled — game still works for the session */
  }
}

export function getProgress() {
  return progress;
}

export function persist() {
  save();
}

export function resetAll() {
  progress = freshProgress();
  save();
  return progress;
}
