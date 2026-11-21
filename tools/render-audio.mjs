#!/usr/bin/env node
// Render the English side of every item in js/data.js to assets/sound/<id>.mp3
// using AWS Polly (Frankfurt). Run locally, then commit the MP3s — the site never
// calls Polly at runtime.
//
//   node tools/render-audio.mjs            # only items without an MP3 yet
//   node tools/render-audio.mjs --force    # re-render everything
//
// Needs the AWS CLI v2. Uses AWS_PROFILE (default: valence-devai).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ITEMS } from '../js/data.js';

const REGION = 'eu-central-1';
const ENGINE = 'generative'; // highest-quality Polly engine
const VOICE = 'Ruth';        // US English, female, available as generative in Frankfurt

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'assets', 'sound');
const force = process.argv.includes('--force');
const env = { ...process.env, AWS_PROFILE: process.env.AWS_PROFILE || 'valence-devai' };

// Trailing blanks are dropped ("I live in..." -> "I live in"); a blank in the
// middle becomes an ellipsis so the voice pauses ("I'm … years old.").
export const speakText = (en) =>
  en.replace(/\s*\.\.\.\s*(\?)?$/, '$1').replace(/\s*\.\.\.\s*/g, ' … ').trim();

mkdirSync(outDir, { recursive: true });
let made = 0, skipped = 0;
for (const item of ITEMS) {
  const out = join(outDir, `${item.id}.mp3`);
  if (!force && existsSync(out)) { skipped++; continue; }
  const text = speakText(item.en);
  execFileSync('aws', [
    'polly', 'synthesize-speech',
    '--region', REGION, '--engine', ENGINE, '--voice-id', VOICE,
    '--output-format', 'mp3', '--sample-rate', '24000',
    '--text', text, out,
  ], { env, stdio: ['ignore', 'ignore', 'inherit'] });
  console.log(`  ✓ ${item.id}.mp3  "${text}"`);
  made++;
}
console.log(`done: ${made} rendered, ${skipped} already existed (${outDir})`);
