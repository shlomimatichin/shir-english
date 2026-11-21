// Tunable knobs for the whole game. Change numbers here, nothing else.
export const CONFIG = {
  schemaVersion: 1,

  memorizeNoRepeat: 5, // memorize never repeats one of the last N cards
  examOptions: 6,      // answer tiles per exam question (1 right + 5 wrong)

  // Scoring
  points: {
    correct: 10,
    streakStep: 2,     // bonus per current-streak level
    streakBonusMax: 20 // capped extra points from streak
  },

  // Reward ladder: 7 correct-in-a-row -> star, 5 stars -> crown, 5 crowns -> unicorn,
  // 5 unicorns -> toilet, 5 toilets -> owl
  rewards: {
    correctPerStar: 7,
    starsPerCrown: 5,
    crownsPerUnicorn: 5,
    unicornsPerToilet: 5,
    toiletsPerOwl: 5,
  },
};
