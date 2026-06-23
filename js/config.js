// Tunable knobs for the whole game. Change numbers here, nothing else.
export const CONFIG = {
  schemaVersion: 1,

  // Spaced-repetition weighting. Each item has a weight; selection is weighted-random.
  weight: {
    default: 1,
    min: 0.15,   // floor: an item she knows well still shows up rarely
    max: 3,      // ceiling: an item she misses shows up often
    easeAfterStreak: 3, // start easing the weight DOWN after this many correct in a row (per item)
    downFactor: 0.6,    // on each correct beyond the streak threshold: weight *= downFactor
    upFactor: 1.7,      // on a wrong answer: weight = weight*upFactor + upAdd
    upAdd: 0.3,
  },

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

  maxChoices: 16, // answer grid never shows more than this
};
