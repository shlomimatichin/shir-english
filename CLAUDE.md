# CLAUDE.md — working notes for this repo

A unicorn vocabulary game: a Hebrew-speaking 7-year-old practices the word list for her English test. See `README.md`
for the player-facing description. This file is the **non-obvious** stuff to know before editing.

## Hard constraints
- **No build step, no dependencies.** Plain HTML + CSS + ES modules, served as static files from
  the repo root on GitHub Pages (`main` branch). Do not introduce a bundler, framework, npm
  runtime deps, or a `package.json` in the repo. Keep paths relative (the site lives under
  `/shir-english/`).
- **Mobile-first, Hebrew RTL.** UI chrome is Hebrew; the English being taught stays English.
  Answers are big tappable tiles, deliberately **not** a `<select>`. Keep the celebration (confetti
  / sparkles / reward pops) as the one loud thing; everything else stays calm.

## Architecture (all in `js/`, ES modules)
- `data.js` — **the single source of content**: `ITEMS = [{id, en, he, kind:'phrase'|'word'}]`.
  `id` is a slug of `en` and is also the audio filename (`assets/sound/<id>.mp3`).
- `engine.js` — `pickMemorize(recentIds)` (no repeat in last 5), `buildExam()` (shuffle, random
  direction), `buildOptions(item, dir)` (6 options, same-`kind` distractors), `awardCorrect/awardWrong`
  (score, streak, reward ladder), `finishExam` (best/last exam).
- `memorize.js` (tap-to-reveal flashcards + 🔊), `exam.js` (multiple choice + summary), `menu.js`,
  `app.js` (nav + ribbon). `config.js` — tunable numbers. `storage.js` — localStorage.
  `splash.js` — effects + synthesized (Web Audio) UI sounds.
- `tools/render-audio.mjs` — local Node script: AWS Polly (eu-central-1, generative "Ruth",
  `AWS_PROFILE` default `valence-devai`) → `assets/sound/*.mp3`, committed. No runtime TTS.

## Conventions that bite if you miss them
- **Adding an item** = edit `data.js`, run `node tools/render-audio.mjs`, add the MP3 to `sw.js`
  ASSETS, and bump `CACHE` in `sw.js`. Hebrew stays exactly as the teacher wrote it.
- **Grading compares the displayed string** (`chosen === q.correct`); options are de-duped by string.
- Audio is English only, and only in Memorize — never in Exam (the exam tests recall without it).
- **Never bump `CONFIG.schemaVersion` lightly.** `storage.js load()` wipes progress on a version
  mismatch. New fields should be *added to `freshProgress()*` and they default in via the
  `{...freshProgress(), ...saved}` merge — that's how the daughter's score/stars survive updates.
- **`?debug`** sets `window.__correctValue` (exam) and `window.__memorizeCard` (memorize) for the
  test harness only; harmless in normal play.

## Reward ladder (in `config.js` + `engine.js awardCorrect`)
Fed only by **exam** answers. 7 *consecutive* correct → ⭐ → (×5) 👑 → (×5) 🦄 → (×5) 🚽 → (×5) 🦉. "Consecutive" means a wrong
answer resets `correctTowardStar`. Display order (biggest first) lives in `app.js refreshRibbon` and
`menu.js collection`.

## Verifying changes (harness lives in the session scratchpad, not the repo)
- **Logic:** a Node script that stubs `localStorage`, imports the real modules, and asserts item
  counts, no-repeat window, exam coverage, option rules, reward math (`logic-test.mjs`).
- **Browser:** Playwright via system Chrome (`chromium.launch({channel:'chrome'})`) against
  `python3 -m http.server`, driving menu → memorize (reveal, 🔊 fetch, no-repeat) → full exam with one miss → summary →
  abandoned exam → reload persistence, and
  screenshotting to eyeball the Hebrew. Click animated buttons with `{force:true}` (the pulse makes them
  "unstable"). The cached Playwright Chromium build is often mismatched — `channel:'chrome'` avoids it.

## Deploy
Commit, push `main`. GitHub Pages auto-builds (`gh api repos/<owner>/shir-english/pages/builds/latest`
to poll). Then re-check the live URL on a phone-sized viewport.
