// ============================================================================
//  LINGUISTIC DATA  —  the single source of truth for what the game teaches.
//  Everything else (engine, UI) is generic and driven by this file.
//
//  To extend later (P–Z, the vowel U, ...): add letters to LETTER_DEFS and/or
//  consonants to CONSONANTS, set `enabled: true`. Nothing else needs to change.
//
//  Hebrew nikud is built from explicit Unicode points so the combining order
//  is correct and the data stays easy to verify/correct.
// ============================================================================

// --- Nikud / marks (Unicode) ---
const SHVA   = 'ְ'; // ְ   neutral "e" — used for bare consonant SOUNDS (B = בְּ)
const PATACH = 'ַ'; // ַ   "a"  (vowel A, and combos _A)
const SEGOL  = 'ֶ'; // ֶ   "e"  (vowel E, and combos _E)
const CHIRIK = 'ִ'; // ִ   "i"  (vowel I, and combos _I)
const CHOLAM = 'ֹ'; // ֹ   "o"  (vowel O, and combos _O)
const DAGESH = 'ּ'; // ּ   plosive dot (בּ גּ דּ כּ = b g d k)
const GERESH = '׳'; // ׳   makes גּ -> "j" sound (ג׳)

const VOWEL_POINT = { a: PATACH, e: SEGOL, i: CHIRIK, o: CHOLAM };
const isSoftVowel = (v) => v === 'e' || v === 'i'; // C and G soften before E / I

// helper: base letter + optional dagesh + vowel point + optional geresh
const syl = (base, { dagesh = false, vowel = '', geresh = false } = {}) =>
  base + (dagesh ? DAGESH : '') + vowel + (geresh ? GERESH : '');

// ----------------------------------------------------------------------------
//  SINGLE LETTERS  A–O.  Each has four representations:
//   capital ("B"), lower ("b"), name (Hebrew letter-name), sound (Hebrew sound)
//  Consonant SOUNDS carry a שווא so a bare letter stays distinct from a combo
//  (B = בְּ  vs  BA = בַּ). Vowels use their own vowel point.
//  C and G show BOTH of their sounds in one tile.
// ----------------------------------------------------------------------------
const LETTER_DEFS = [
  { ch: 'A', vowel: true,  name: 'אֵיי',    sound: syl('א', { vowel: PATACH }) },                 // "ey"  / a
  { ch: 'B', vowel: false, name: 'בִּי',     sound: syl('ב', { dagesh: true, vowel: SHVA }) },      // bee   / b
  { ch: 'C', vowel: false, name: 'סִי',      sound: syl('כ', { dagesh: true, vowel: SHVA }) + ' / ' + syl('ס', { vowel: SHVA }) }, // see / k+s (cat/circle)
  { ch: 'D', vowel: false, name: 'דִּי',     sound: syl('ד', { dagesh: true, vowel: SHVA }) },      // dee   / d
  { ch: 'E', vowel: true,  name: 'אִי',      sound: syl('א', { vowel: SEGOL }) },                  // ee    / e
  { ch: 'F', vowel: false, name: 'אֶף',      sound: syl('פ', { vowel: SHVA }) },                   // ef    / f
  { ch: 'G', vowel: false, name: "גִ׳י",     sound: syl('ג', { dagesh: true, vowel: SHVA }) + ' / ' + syl('ג', { vowel: SHVA, geresh: true }) }, // jee / g+j (guy/jey)
  { ch: 'H', vowel: false, name: "אֵייץ׳",   sound: syl('ה', { vowel: SHVA }) },                   // eych  / h
  { ch: 'I', vowel: true,  name: 'אַיי',     sound: syl('א', { vowel: CHIRIK }) },                 // ay    / i
  { ch: 'J', vowel: false, name: "גֵ׳יי",    sound: syl('ג', { vowel: SHVA, geresh: true }) },     // jey   / j
  { ch: 'K', vowel: false, name: 'קֵיי',     sound: syl('ק', { vowel: SHVA }) },                   // key   / k
  { ch: 'L', vowel: false, name: 'אֶל',      sound: syl('ל', { vowel: SHVA }) },                   // el    / l
  { ch: 'M', vowel: false, name: 'אֶם',      sound: syl('מ', { vowel: SHVA }) },                   // em    / m
  { ch: 'N', vowel: false, name: 'אֶן',      sound: syl('נ', { vowel: SHVA }) },                   // en    / n
  { ch: 'O', vowel: true,  name: 'אוֹ',      sound: syl('א', { vowel: CHOLAM }) },                 // oh    / o
];

// ----------------------------------------------------------------------------
//  CONSONANT + VOWEL COMBOS.  Each consonant knows how to spell itself before a
//  given vowel. C and G follow the English hard/soft rule automatically.
//  Vowels used for combos: A E I O.
// ----------------------------------------------------------------------------
const COMBO_VOWELS = ['a', 'e', 'i', 'o'];

const CONSONANTS = [
  { ch: 'B', heb: (v) => syl('ב', { dagesh: true, vowel: VOWEL_POINT[v] }) },
  // C: soft "s" (samekh) before e/i  →  ce/ci ;  hard "k" (kaf+dagesh) before a/o → ca/co
  { ch: 'C', heb: (v) => isSoftVowel(v) ? syl('ס', { vowel: VOWEL_POINT[v] }) : syl('כ', { dagesh: true, vowel: VOWEL_POINT[v] }) },
  { ch: 'D', heb: (v) => syl('ד', { dagesh: true, vowel: VOWEL_POINT[v] }) },
  { ch: 'F', heb: (v) => syl('פ', { vowel: VOWEL_POINT[v] }) },
  // G: soft "j" (gimel+geresh) before e/i → ge/gi ; hard "g" (gimel+dagesh) before a/o → ga/go
  { ch: 'G', heb: (v) => isSoftVowel(v) ? syl('ג', { vowel: VOWEL_POINT[v], geresh: true }) : syl('ג', { dagesh: true, vowel: VOWEL_POINT[v] }) },
  { ch: 'H', heb: (v) => syl('ה', { vowel: VOWEL_POINT[v] }) },
  { ch: 'J', heb: (v) => syl('ג', { vowel: VOWEL_POINT[v], geresh: true }) },
  { ch: 'K', heb: (v) => syl('ק', { vowel: VOWEL_POINT[v] }) },
  { ch: 'L', heb: (v) => syl('ל', { vowel: VOWEL_POINT[v] }) },
  { ch: 'M', heb: (v) => syl('מ', { vowel: VOWEL_POINT[v] }) },
  { ch: 'N', heb: (v) => syl('נ', { vowel: VOWEL_POINT[v] }) },
];

// ----------------------------------------------------------------------------
//  Build the flat item list the engine consumes.
//  A "form" is one way to show an item; a question shows one form, asks another.
//   - letters: capital | lower | name | sound
//   - combos : latin   | sound
// ----------------------------------------------------------------------------
function buildItems() {
  const items = [];

  for (const def of LETTER_DEFS) {
    items.push({
      id: 'L_' + def.ch,
      type: 'letter',
      enabled: true,
      isVowel: def.vowel,
      forms: {
        capital: def.ch,
        lower: def.ch.toLowerCase(),
        name: def.name,
        sound: def.sound,
      },
    });
  }

  for (const c of CONSONANTS) {
    for (const v of COMBO_VOWELS) {
      items.push({
        id: 'C_' + c.ch + v.toUpperCase(),
        type: 'combo',
        enabled: true,
        forms: {
          latin: c.ch.toLowerCase() + v, // e.g. "ba"
          sound: c.heb(v),               // e.g. בַּ
        },
      });
    }
  }

  return items;
}

export const ITEMS = buildItems();

// Human-friendly Hebrew labels for each form, used by the game to tell her what
// to look for ("find the ...").
export const FORM_LABEL = {
  capital: 'אות גדולה',
  lower: 'אות קטנה',
  name: 'שם האות',
  sound: 'הצליל',
  latin: 'באנגלית',
};
