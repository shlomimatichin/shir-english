# Vocabulary Memorize + Exam Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the letters game with tap-to-reveal flashcards (Memorize) and a shuffled multiple-choice Exam over Havi's 32-item list, with pre-rendered Polly audio for the English side.

**Architecture:** `data.js` holds the list; a pure `engine.js` does selection/shuffle/options/reward math; `memorize.js` and `exam.js` are screens; `menu.js` picks a mode. A local Node script renders `assets/sound/<id>.mp3` via the AWS CLI.

**Tech Stack:** Plain HTML/CSS/ES modules, Node (built-ins only) for script + tests, AWS CLI v2 / Polly.

**Spec:** `docs/superpowers/specs/2026-11-21-exam-vocab-redo-design.md`

## Global Constraints
- No build step, no npm deps, no `package.json`; relative paths only (site lives under `/shir-english/`).
- Hebrew RTL chrome; English text in `dir="ltr"` spans; big tappable tiles, never `<select>`.
- Do **not** bump `CONFIG.schemaVersion` (stays `1`); new progress fields go into `freshProgress()`.
- Polly: `--region eu-central-1`, `AWS_PROFILE=valence-devai`, English only, mp3 output. No runtime TTS.
- Memorize: no repeat within the last **5** shown items. Exam: **6** options (1 correct + 5 wrong), same `kind`.
- Logic tests live in the session scratchpad (per CLAUDE.md), not in the repo: `$SCRATCH/logic-test.mjs`, run with `node`.

## Review Focus
- Distractor pool too small: only 7 phrases → phrase questions can have at most 6 options; must yield 6 and never duplicate strings (`חבר / חברה` etc. are unique, but check by string). Test: `buildOptions` on a phrase returns 6 unique strings including the correct one.
- Duplicate answer text across items (e.g. two items sharing a Hebrew gloss) would make two tiles "correct"; grading compares strings so dedupe options by string. Test: options are unique by string for every item × direction.
- Exam abandoned mid-way via 🏠 must not write a best score. Test in browser pass: start exam, answer 2, go home, best score unchanged.
- Missing MP3 (script not run yet / new item added): 🔊 tap must fail silently, not throw. Covered in Task 4 (`audio.play().catch(()=>{})`).
- Recent-5 window with randomness: over 1000 picks, no id appears twice within any 6 consecutive picks. Test in Task 1.

---

### Task 1: Content + engine

**Files:**
- Rewrite: `js/data.js`, `js/engine.js`
- Modify: `js/config.js` (drop `weight`, `maxChoices`; add `memorizeNoRepeat: 5`, `examOptions: 6`)
- Modify: `js/storage.js` `freshProgress()` — add `bestExam: null` (`{correct, total}`), `lastExam: null`; drop `items`.
- Test: `$SCRATCH/logic-test.mjs` (stubs `globalThis.localStorage`)

**Interfaces:**
- Produces (`data.js`): `export const ITEMS: {id:string, en:string, he:string, kind:'phrase'|'word'}[]` (32 entries, Hebrew verbatim from spec's source list); `id` = `en` lowercased, non-alphanumerics → `-`, trimmed of `-` (e.g. `"I'm ... years old."` → `i-m-years-old`). Order: 7 phrases then 25 words as Havi listed.
- Produces (`engine.js`):
  - `pickMemorize(recentIds: string[]): {item, dir:'en2he'|'he2en'}` — uniform over items not in `recentIds.slice(-5)`, random dir. Caller owns `recentIds`.
  - `shuffle<T>(arr: T[]): T[]` — new array, Fisher–Yates.
  - `buildExam(): {item, dir}[]` — `shuffle(ITEMS)` each with a random dir.
  - `buildOptions(item, dir): {prompt:string, correct:string, options:string[]}` — prompt is `en` for `en2he` else `he`; options = correct + 5 random other same-`kind` answers in the answer language, unique by string, shuffled.
  - `awardCorrect(): {pointsGained, newStar, newCrown, newUnicorn, newToilet, newOwl}` and `awardWrong(): void` — the existing ladder/score/streak logic from old `submitAnswer`, minus per-item weights; both `persist()`.
  - `finishExam(correct:number, total:number): {isBest:boolean}` — sets `lastExam`, updates `bestExam` if higher `correct`, persists.

- [ ] **Step 1:** Write `$SCRATCH/logic-test.mjs` asserting: `ITEMS.length===32`; 7 phrases / 25 words; ids unique and match `/^[a-z0-9-]+$/`; `ITEMS.find(i=>i.en==='I have...').he==='יש לי...'`; 1000 `pickMemorize` calls feeding back recent → no id repeats within any window of 6; `buildExam()` length 32, ids equal set of ITEMS ids, two calls differ in order (retry up to 5 times); for every item × both dirs `buildOptions` → 6 options, unique, contains correct, all other options are answers of same-`kind` items; 7 consecutive `awardCorrect()` → 7th returns `newStar:true`; `awardWrong()` resets `correctTowardStar` to 0; `finishExam(20,32)` then `finishExam(15,32)` → `bestExam.correct===20`, `lastExam.correct===15`.
- [ ] **Step 2:** `node $SCRATCH/logic-test.mjs` → fails (missing exports).
- [ ] **Step 3:** Implement the above.
- [ ] **Step 4:** `node $SCRATCH/logic-test.mjs` → prints `ALL OK`.
- [ ] **Step 5:** Commit `feat: vocabulary list and memorize/exam engine`.

### Task 2: Audio render script + assets

**Files:**
- Create: `tools/render-audio.mjs`; Create: `assets/sound/*.mp3` (generated)

**Interfaces:**
- Consumes: `ITEMS` from `../js/data.js`.
- Produces: `assets/sound/<id>.mp3` for every item; later tasks reference `assets/sound/${item.id}.mp3`.

- [ ] **Step 1:** Pick the voice: `AWS_PROFILE=valence-devai aws polly describe-voices --region eu-central-1 --language-code en-US --engine generative` — prefer a generative female US voice (e.g. Ruth/Danielle) if listed; else `--engine neural` and choose Joanna/Ruth. Record the choice as `VOICE`/`ENGINE` constants at the top of the script.
- [ ] **Step 2:** Implement the script: for each item, skip if file exists and no `--force`; else `execFileSync('aws', ['polly','synthesize-speech','--region','eu-central-1','--engine',ENGINE,'--voice-id',VOICE,'--output-format','mp3','--sample-rate','24000','--text', speakText(item.en), outPath], {env:{...process.env, AWS_PROFILE: process.env.AWS_PROFILE||'valence-devai'}})`. `speakText` replaces `...` with `…`-free text suitable for TTS (strip trailing `...`/`…`, keep `?`). Print one line per file and a summary. Header comment documents usage: `node tools/render-audio.mjs [--force]`.
- [ ] **Step 3:** Run `node tools/render-audio.mjs` → 32 files; `ls assets/sound/*.mp3 | wc -l` → `32`; `afplay assets/sound/i-don-t-have.mp3` sounds right (spot-check 3).
- [ ] **Step 4:** Commit `feat: Polly render script and English audio`.

### Task 3: Menu with two modes

**Files:** Modify `js/menu.js`, `js/app.js`; Modify `styles/theme.css` as needed.

**Interfaces:**
- Produces: `nav.toMemorize()`, `nav.toExam()`, `nav.toMenu()`, `nav.refresh()` in `app.js`; imports `startMemorize(container, nav)` from `memorize.js` and `startExam(container, nav)` from `exam.js`.

- [ ] **Step 1:** Replace the single play button with two big buttons: `📖 לשנן` (Memorize) and `📝 מבחן` (Exam). Subtitle → `אוצר מילים למבחן`. Show `שיא במבחן: X/32` under the exam button when `bestExam` exists. Keep collection, star progress bar, sound toggle, reset modal. Update `index.html` meta description.
- [ ] **Step 2:** Delete `js/game.js`; wire nav. Browser check (Task 6) covers it. Commit with Task 4/5 if screens not yet present — or stub screens so the menu renders. Commit `feat: two-mode menu`.

### Task 4: Memorize screen

**Files:** Create `js/memorize.js`; styles in `styles/theme.css`.

**Interfaces:** Consumes `pickMemorize`; produces `startMemorize(container, nav)`; exports `playWord(id)` (used only here; `new Audio('assets/sound/'+id+'.mp3').play().catch(()=>{})`, respects nothing else — audio button is explicit).

- [ ] **Step 1:** Card shows prompt (EN in `dir=ltr` with 🔊 button when `en2he`; HE otherwise). Label above: `מה זה בעברית?` / `איך אומרים באנגלית?`. Tap card (or `הצג תשובה` button) reveals answer below; when revealed answer is English, it gets the 🔊 button. Then a `הבא ←` button picks the next card (maintain `recent` array). 🏠 returns to menu. 🔊 tap must not trigger reveal (`stopPropagation`). Debug hook: with `?debug`, set `window.__memorizeCard = {id, dir}`.
- [ ] **Step 2:** Commit `feat: memorize flashcards`.

### Task 5: Exam screen

**Files:** Create `js/exam.js`; styles in `styles/theme.css`.

**Interfaces:** Consumes `buildExam`, `buildOptions`, `awardCorrect`, `awardWrong`, `finishExam`, splash effects; produces `startExam(container, nav)`.

- [ ] **Step 1:** Header: `שאלה n/32 · ✓ k` plus 🏠. Prompt card (no 🔊). 6 tiles (`eng`/`heb` class by answer language). First tap grades: correct → sparkle, `playCorrect`, `awardCorrect()` + reward pop/confetti like old `game.js`; wrong → mark wrong, reveal correct, `playWrong`, `awardWrong()`, record `{item, dir, chosen}` in `missed`. Auto-advance (1.2s / 2s / 2.4s for reward), tap to skip. Keep `?debug` → `window.__correctValue`.
- [ ] **Step 2:** End screen: big `k/32`, message by ratio (≥90% `מושלם! 🦄`, ≥70% `כל הכבוד!`, else `עוד קצת תרגול 💪`), `🏆 שיא חדש!` when `finishExam(...).isBest`, list of missed as `English — עברית`, buttons `מבחן חדש` and `לתפריט`. Big confetti on ≥90%.
- [ ] **Step 3:** Commit `feat: exam mode with score and summary`.

### Task 6: Offline cache, docs, browser verification

**Files:** Modify `sw.js` (CACHE → `shir-english-v2`; asset list: new/removed js files + all 32 mp3s — generate the list from `ITEMS` by importing nothing: inline the filenames), `README.md`, `CLAUDE.md` (architecture section: new files, render script, drop weights/forms text).

- [ ] **Step 1:** Update files.
- [ ] **Step 2:** Playwright (`channel:'chrome'`) against `python3 -m http.server`, phone viewport 390×844, `?debug`: menu shows both modes → Memorize: reveal, next ×10, 🔊 issues a request for `assets/sound/<id>.mp3` with 200 → Exam: answer all 32 using `__correctValue` for 31 and a wrong tile for 1 → end screen shows `31/32`, missed list has 1 row, best saved → new exam, answer 2, 🏠 → menu best still `31/32` → reload → stars/best persist. Screenshot menu, card, exam, end screen and eyeball Hebrew.
- [ ] **Step 3:** `node $SCRATCH/logic-test.mjs` → `ALL OK`.
- [ ] **Step 4:** Commit `chore: cache v2, docs`. Push only after user OK.
