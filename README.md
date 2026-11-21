# שיר לומדת אנגלית 🦄  ·  Shir learns English

A colourful, mobile-first practice game for a Hebrew-speaking child's English vocabulary test:
7 phrases (`Where do you live?`, `I don't have...` …) and 25 words (`house`, `teacher`, `eraser` …),
practiced in both directions (English → Hebrew and Hebrew → English). Heavy on unicorns, rainbows,
stars and confetti. Built as a zero-dependency static site.

**Play:** https://shlomimatichin.github.io/shir-english/

## Two modes

- **📖 Memorize** — flashcards. A random card (never one of the last 5), random direction; tap to
  reveal the answer, then "next". The English side has a 🔊 button that plays a recorded voice.
- **📝 Exam** — all 32 items once, in a new random order every exam, random direction per question.
  6 answer tiles (the wrong ones are other answers from the list, phrases with phrases, words with
  words). No audio. The header shows `question n/32 · ✓ k`; the end screen shows the score, the
  items she missed, and whether it's a new best. Leaving mid-exam doesn't count.

## Gamification

- Score is always visible up top. Correct exam answers count toward the reward ladder:
  **7 correct in a row → ⭐**, **5 ⭐ → 👑**, **5 👑 → 🦄**, **5 🦄 → 🚽**, **5 🚽 → 🦉**.
- Confetti + sparkles + a happy chime on correct; a gentle nudge on a miss.
- Progress (score, treasures, best exam) is saved in `localStorage`. The menu has a reset button.

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
No build step. Plain HTML/CSS/ES-modules. Installable as a PWA (works offline after first visit).

## Editing the content

The list lives in **`js/data.js`** (`{en, he, kind}` per item). After adding or changing an English
item, render its audio and add the MP3 to the `sw.js` asset list:

```bash
node tools/render-audio.mjs           # AWS Polly (Frankfurt, generative voice "Ruth")
node tools/render-audio.mjs --force   # re-render everything
```
It uses the AWS CLI with `AWS_PROFILE` (default `valence-devai`) and writes `assets/sound/<id>.mp3`,
which are committed and served as static files — nothing is generated at runtime.

## Project layout

```
index.html                  app shell
styles/base.css             tokens, fonts, layout, RTL
styles/theme.css            components + celebration animations
js/data.js                  ★ the vocabulary list (edit here)
js/config.js                tunable numbers
js/storage.js               localStorage progress
js/engine.js                memorize picking, exam shuffle, options, rewards
js/menu.js, memorize.js, exam.js   screens
js/splash.js                confetti / sparkles / sounds
js/app.js                   shell + navigation
tools/render-audio.mjs      Polly → assets/sound/*.mp3
assets/                     fonts (OFL), art (OpenMoji), icons, sound
```

See [`ATTRIBUTIONS.md`](ATTRIBUTIONS.md) for asset licenses.
