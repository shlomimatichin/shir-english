# CLAUDE.md — working notes for this repo

A unicorn phonics game that teaches a Hebrew-speaking 7-year-old to read English. See `README.md`
for the player-facing description. This file is the **non-obvious** stuff to know before editing.

## Hard constraints
- **No build step, no dependencies.** Plain HTML + CSS + ES modules, served as static files from
  the repo root on GitHub Pages (`main` branch). Do not introduce a bundler, framework, npm
  runtime deps, or a `package.json` in the repo. Keep paths relative (the site lives under
  `/shir-english/`).
- **Mobile-first, Hebrew RTL.** UI chrome is Hebrew; the English letters being taught stay English.
  Answers are big tappable tiles, deliberately **not** a `<select>`. Keep the celebration (confetti
  / sparkles / reward pops) as the one loud thing; everything else stays calm.

## Architecture (all in `js/`, ES modules)
- `data.js` — **the single source of content.** Letters, CV combos, digraphs. Everything else is
  generic and driven by this. Items are `{id, type:'letter'|'combo', group:'letter'|'cv'|'digraph',
  forms}`. A "form" is one way to show an item (letters: capital/lower/name/sound; combos &
  digraphs: latin/sound).
- `engine.js` — weighted selection, `buildQuestion` (prompt form + a different answer form +
  same-`type` distractors, ≤16), `submitAnswer` (scoring, streak, reward ladder, per-item weight).
- `config.js` — all tunable numbers. `storage.js` — localStorage. `app.js`/`menu.js`/`game.js` —
  screens. `splash.js` — effects + synthesized (Web Audio) sounds, no audio files.

## Conventions that bite if you miss them
- **Hebrew is built from explicit Unicode marks** via the `syl()` helper in `data.js`, never typed
  as pre-composed glyphs — keeps combining order correct. Nikud constants are at the top of the file.
- **Shlomi (the parent) is the authority on the Hebrew phonetics.** When adding/altering letter
  sounds, propose a table and let him verify; he edits `data.js` directly. There are deliberate
  judgment calls already flagged in the plan (U vowel, W vs V, Q, `th`'s two sounds, `ng`).
- **Grading compares the displayed string** (`chosenValue === question.correct`). So items that share
  a sound (C/K both /k/, S/soft-C both /s/, F/ph both /f/) are fine — any matching tile is accepted,
  and distractors are de-duped by string. Don't add "ambiguity" guards.
- **Never bump `CONFIG.schemaVersion` lightly.** `storage.js load()` wipes progress on a version
  mismatch. New fields should be *added to `freshProgress()`* and they default in via the
  `{...freshProgress(), ...saved}` merge — that's how the daughter's score/stars survive updates.
- **`?debug`** sets `window.__correctValue` (used by the test harness only; harmless in normal play).

## Reward ladder (in `config.js` + `engine.js submitAnswer`)
7 *consecutive* correct → ⭐ → (×5) 👑 → (×5) 🦄 → (×5) 🚽 → (×5) 🦉. "Consecutive" means a wrong
answer resets `correctTowardStar`. Display order (biggest first) lives in `app.js refreshRibbon` and
`menu.js collection`.

## Verifying changes (harness lives in the session scratchpad, not the repo)
- **Logic:** a Node script that stubs `localStorage`, imports the real modules, and asserts item
  counts + reward math (`logic-test.mjs`). Run with `node`.
- **Browser:** Playwright via system Chrome (`chromium.launch({channel:'chrome'})`) against
  `python3 -m http.server`, driving menu → game → correct/wrong → reward → persistence → reset, and
  screenshotting to eyeball nikud. Click animated buttons with `{force:true}` (the pulse makes them
  "unstable"). The cached Playwright Chromium build is often mismatched — `channel:'chrome'` avoids it.

## Deploy
Commit, push `main`. GitHub Pages auto-builds (`gh api repos/<owner>/shir-english/pages/builds/latest`
to poll). Then re-check the live URL on a phone-sized viewport.
