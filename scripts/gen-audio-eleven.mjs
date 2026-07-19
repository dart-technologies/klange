// ElevenLabs DIRECT (preserves fal budget for Kling). Needs ELEVEN_LABS_KEY in klange/.env.
// Usage: node scripts/gen-audio-eleven.mjs --sfx        (the 4 Composer-locked SFX)
//        node scripts/gen-audio-eleven.mjs --vo S1 S3   (v5 lines, Daniel, w/ timestamps)
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
mkdirSync(join(root, 'public/audio/sfx'), {recursive: true});
const env = Object.fromEntries(readFileSync(join(root, '.env'), 'utf8').split('\n')
  .filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
const KEY = process.env.ELEVEN_LABS_KEY || env.ELEVEN_LABS_KEY;
if (!KEY) { console.error('ELEVEN_LABS_KEY missing — add to klange/.env'); process.exit(1); }
const H = {'xi-api-key': KEY, 'Content-Type': 'application/json'};

// Composer-locked SFX prompts (docs/crew/draft5-sync-map.md)
const SFX = {
  'loom-clack': {text: 'single dry wooden loom shuttle clack, tight mechanical knock, dead room, isolated one-shot, no tail', dur: 0.5},
  'ink-strike': {text: 'one heavy ink drop striking wet paper, soft wet thump with low woody knock, intimate, dead room, single hit', dur: 0.7},
  'cell-tick': {text: 'small painted wooden block set down gently on a wooden table, soft dry tick, single, close', dur: 0.5},
  'smoke-hiss': {text: 'thin hiss of a candle just extinguished, faint airy sizzle fading to nothing, no music', dur: 8.0},
  // The 0:42 sync (EP): Impression III was painted after Schoenberg's Op. 11 concert, Jan 2 1911 —
  // the yellow flood IS the piano's sound. An original atonal evocation, not a quotation.
  'piano-op11': {text: 'sparse atonal solo piano, three or four quiet fragmentary dissonant phrases in a distant concert hall, early modernist, gentle and unresolved, notes decaying naturally into silence, no melody, no rhythm, no other instruments', dur: 5.5},
};

// v5 VO (Editor's cut sheet, 73 words) — Daniel voice_id (ElevenLabs default roster)
const DANIEL = 'onwK4e9ZLuTAKqWW03F9';
const VO = {
  P0: 'Moscow, 1896. A lawyer hears an opera — and sees color.',
  L1: 'At thirty, he left the law.',
  L2: 'A book of sounds — Klänge. Barely anyone bought it.',
  L3: 'In one small study: what does a color feel like?',
  L4: 'The Bauhaus called. He taught color itself.',
  L5: 'They closed it — and branded his work degenerate.',
  L6: 'Exiled to Paris, he did not stop.',
  L7: 'He died in 1944.',
  S13: 'Everything he heard alone — the world still hears echoes of.', // r20e (EP): fronted object + stranded 'of' — echoes OF everything he heard alone
};

const args = process.argv.slice(2);
if (args.includes('--sfx')) {
  for (const [name, s] of Object.entries(SFX)) {
    process.stdout.write(`sfx ${name} … `);
    const r = await fetch('https://api.elevenlabs.io/v1/sound-generation', {
      method: 'POST', headers: H,
      body: JSON.stringify({text: s.text, duration_seconds: s.dur, prompt_influence: 0.55}),
    });
    if (!r.ok) { console.log(`FAIL ${r.status}: ${(await r.text()).slice(0, 120)}`); continue; }
    writeFileSync(join(root, 'public/audio/sfx', `${name}.mp3`), Buffer.from(await r.arrayBuffer()));
    console.log('ok');
  }
}
if (args.includes('--vo')) {
  const ids = args.filter((a) => VO[a]);
  for (const id of (ids.length ? ids : Object.keys(VO))) {
    process.stdout.write(`vo ${id} (Daniel) … `);
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${DANIEL}/with-timestamps?output_format=mp3_44100_128`, {
      method: 'POST', headers: H,
      body: JSON.stringify({text: VO[id], model_id: 'eleven_multilingual_v2', voice_settings: {stability: 0.42, similarity_boost: 0.8}}),
    });
    if (!r.ok) { console.log(`FAIL ${r.status}: ${(await r.text()).slice(0, 120)}`); continue; }
    const j = await r.json();
    writeFileSync(join(root, 'public/audio/vo', `${id}.mp3`), Buffer.from(j.audio_base64, 'base64'));
    writeFileSync(join(root, 'public/audio/vo', `${id}.timestamps.json`), JSON.stringify(j.alignment ?? {}));
    console.log('ok');
  }
}
console.log('eleven direct done.');
