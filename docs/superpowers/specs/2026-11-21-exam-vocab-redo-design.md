# Redo: vocabulary memorize + exam (design)

## Intent
Shir has an English test on a fixed list from her teacher (Havi): 7 phrases + 25 words.
Replace the letters/phonics game with practice for exactly that list. Teacher's tip:
"say it in English, Shir answers in Hebrew, without looking" — but both directions are practiced.

## Goals
- **Memorize mode** — tap-to-reveal flashcards, random item, no repeat within the last 5 shown.
  Random direction per card (EN→HE or HE→EN). English side carries a 🔊 button that plays a
  pre-rendered MP3. No scoring.
- **Exam mode** — every item exactly once, freshly shuffled each exam, random direction per
  question. 6 options (correct + 5 wrong answers taken from other items in the list, same
  `kind`: phrase vs word). No audio. Live header "שאלה 12/32 · ✓ 9"; end screen with score and
  the list of missed items; best score persisted. Correct answers feed the existing
  ⭐→👑→🦄→🚽→🦉 ladder; celebration/confetti stays.
- **Audio rendering script** run locally by the parent — no runtime TTS.

## Non-goals
- Hebrew audio. Letters/combos/digraphs content. Weighted spaced repetition. Self-grading in
  memorize mode.

## Constraints (from CLAUDE.md)
No build step, no npm deps, no package.json; static files on GitHub Pages under `/shir-english/`;
mobile-first, Hebrew RTL chrome; big tappable tiles. Don't bump `schemaVersion` — add new fields
to `freshProgress()` so existing stars survive.

## Approaches
1. **Pre-rendered MP3s committed to the repo (chosen)** — a local script calls Polly, files are
   served as static assets and cached by the service worker. Works offline, no secrets in browser.
2. Runtime Polly from the browser — rejected: needs AWS credentials in the page.
3. Browser `speechSynthesis` — rejected: quality varies by device; user asked for Polly.

## Decisions
- `js/data.js`: `ITEMS = [{id, en, he, kind:'phrase'|'word'}]`, Hebrew exactly as Havi wrote it
  (incl. `את/ה`, `חבר / חברה`). `id` is a stable slug of `en` (used as the MP3 filename).
- `tools/render-audio.mjs` (Node, no deps): imports `js/data.js`, shells out to
  `aws polly synthesize-speech --region eu-central-1` with `AWS_PROFILE=valence-devai`, US English,
  generative engine if the chosen voice supports it in Frankfurt else neural; writes
  `assets/sound/<id>.mp3`; skips existing files unless `--force`.
- Exam: 32 questions (each item once, random direction) — builder's call, not 64.
- Rewards only from exam correct answers.
- `sw.js`: bump cache name, add the new asset list including MP3s.

## Left to the builder
Exact voice choice (verify availability with `aws polly describe-voices`), screen styling within
the existing theme, end-screen layout.
