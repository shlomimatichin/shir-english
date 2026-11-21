// ============================================================================
//  CONTENT — the single source of truth for what the game teaches.
//  Havi's list for Shir's English test (20/11/2026): 7 phrases + 25 words.
//  Hebrew is written exactly as the teacher sent it (plain, no nikud).
//
//  Adding an item: append {en, he, kind}, then run `node tools/render-audio.mjs`
//  to create its MP3, and add the file to sw.js.
//  `id` is derived from `en` and doubles as the audio filename.
// ============================================================================

const RAW = [
  // --- phrases ---
  { en: 'Where do you live?', he: 'איפה את/ה גר/ה?', kind: 'phrase' },
  { en: 'I live in...', he: 'אני גר/ה ב...', kind: 'phrase' },
  { en: 'How old are you?', he: 'בן/בת כמה את/ה?', kind: 'phrase' },
  { en: "I'm ... years old.", he: 'אני בן/בת ...', kind: 'phrase' },
  { en: 'Do you have...?', he: 'האם יש לך...?', kind: 'phrase' },
  { en: 'I have...', he: 'יש לי...', kind: 'phrase' },
  { en: "I don't have...", he: 'אין לי...', kind: 'phrase' },
  // --- words ---
  { en: 'house', he: 'בית', kind: 'word' },
  { en: 'new', he: 'חדש', kind: 'word' },
  { en: 'friend', he: 'חבר / חברה', kind: 'word' },
  { en: 'grade', he: 'כיתה', kind: 'word' },
  { en: 'town', he: 'עיר / יישוב', kind: 'word' },
  { en: 'school', he: 'בית ספר', kind: 'word' },
  { en: 'teacher', he: 'מורה', kind: 'word' },
  { en: 'talk', he: 'לדבר / שיחה', kind: 'word' },
  { en: 'family', he: 'משפחה', kind: 'word' },
  { en: 'bird', he: 'ציפור', kind: 'word' },
  { en: 'fly', he: 'לעוף', kind: 'word' },
  { en: 'English', he: 'אנגלית', kind: 'word' },
  { en: 'lesson', he: 'שיעור', kind: 'word' },
  { en: 'want', he: 'רוצה', kind: 'word' },
  { en: 'nice', he: 'נחמד', kind: 'word' },
  { en: 'board', he: 'לוח', kind: 'word' },
  { en: 'eraser', he: 'מחק', kind: 'word' },
  { en: 'need', he: 'צריך / צריכה', kind: 'word' },
  { en: 'chair', he: 'כיסא', kind: 'word' },
  { en: 'notebook', he: 'מחברת', kind: 'word' },
  { en: 'thanks', he: 'תודה', kind: 'word' },
  { en: 'homework', he: 'שיעורי בית', kind: 'word' },
  { en: 'lunch', he: 'ארוחת צהריים', kind: 'word' },
  { en: 'brother', he: 'אח', kind: 'word' },
  { en: 'sister', he: 'אחות', kind: 'word' },
];

export const slug = (en) => en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const ITEMS = RAW.map((r) => ({ id: slug(r.en), ...r }));
