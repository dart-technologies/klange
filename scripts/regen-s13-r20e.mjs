// r20e — S13 line fix (EP): "his echoes" → fronted-object construction ending on "of".
// Regenerated with eleven_v3 (the model the shipping S13 used), Daniel.
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const env = Object.fromEntries(readFileSync(join(root, '.env'), 'utf8').split('\n')
  .filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
const KEY = process.env.ELEVEN_LABS_KEY || env.ELEVEN_LABS_KEY;
const DANIEL = 'onwK4e9ZLuTAKqWW03F9';
const TEXT = 'Everything he heard alone — the world still hears echoes of.';

const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${DANIEL}?output_format=mp3_44100_128`, {
  method: 'POST', headers: {'xi-api-key': KEY, 'Content-Type': 'application/json'},
  body: JSON.stringify({text: TEXT, model_id: 'eleven_v3', voice_settings: {stability: 0.42, similarity_boost: 0.8}}),
});
if (!r.ok) { console.log(`FAIL ${r.status}: ${(await r.text()).slice(0, 200)}`); process.exit(1); }
writeFileSync(join(root, 'public/audio/vo/S13.mp3'), Buffer.from(await r.arrayBuffer()));
console.log('S13.mp3 regenerated (eleven_v3)');
