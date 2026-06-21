# שיר לומדת אנגלית 🦄  ·  Shir learns English

A colourful, mobile-first memorization game that helps a Hebrew-speaking child learn to read
English letters **A–O** (capital + lowercase) and consonant+vowel **combos** (`BA`, `GE`, `CO` …).
Show one form of a letter/sound, tap the matching one. Heavy on unicorns, rainbows, stars and
confetti. Built as a zero-dependency static site.

**Play:** https://shlomimatichin.github.io/shir-english/

## How it works

- A question shows one *form* of an item and asks for another:
  - **letters** have four forms — capital `B`, lowercase `b`, Hebrew **name** `בִּי`, Hebrew **sound** `בְּ`
  - **combos** have two forms — latin `ba` and Hebrew **sound** `בַּ`
- Consonant *sounds* carry a שווא (`B = בְּ`) so a single letter stays distinct from a combo (`BA = בַּ`).
- **C** and **G** show both of their sounds (`כְּ / סְ`, `גְּ / גְ׳`) and follow the English hard/soft
  rule inside combos (hard before A/O, soft before E/I: `ca=כַּ`, `ce=סֶ`, `ge=גֶ׳`).
- Answers are big tappable tiles (up to 16). The first tap is graded, then the correct answer is revealed.

## Gamification

- Score is always visible up top.
- **5 correct in a row → ⭐**, **5 ⭐ → 👑**, **5 👑 → 🦄**. Earned unicorns join a rainbow "treasure" shelf.
- Confetti + sparkles + a happy chime on correct; a gentle nudge on a miss.
- **Adaptive difficulty:** every item has a frequency *weight*. Answer it right a few times and it
  shows up less often (down to 0.15×); miss it and it comes back more often (up to 3×).
- Progress is saved in `localStorage` and survives closing the app. The menu has a red-confirmation
  **reset** button.

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
No build step. Plain HTML/CSS/ES-modules. Installable as a PWA (works offline after first visit).

## Editing the content

All the linguistic data lives in **`js/data.js`** — letter names/sounds and the combo-spelling
rules. Numbers (scoring, weights, reward thresholds) live in **`js/config.js`**. Nothing else needs
to change.

**To add more letters (P–Z) or the vowel U later:** add entries to `LETTER_DEFS` and/or
`CONSONANTS` in `js/data.js`. The engine and UI are fully data-driven and need no changes.

## Project layout

```
index.html              app shell
styles/base.css         tokens, fonts, layout, RTL
styles/theme.css        components + celebration animations
js/data.js              ★ letters + combos (edit here)
js/config.js            tunable numbers
js/storage.js           localStorage progress
js/engine.js            selection, questions, weighting, rewards
js/game.js, menu.js     screens
js/splash.js            confetti / sparkles / sounds
js/app.js               shell + navigation
assets/                 fonts (OFL), art (OpenMoji), icons
```

See [`ATTRIBUTIONS.md`](ATTRIBUTIONS.md) for asset licenses.
