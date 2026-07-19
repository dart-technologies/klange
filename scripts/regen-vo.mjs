// Regenerate VO lines: node scripts/regen-vo.mjs [S1 S3 ...]  (no args = ALL)
// Voice decision (EP, 2026-07-17 night): DANIEL — max elegiac. Keep LINES in sync with src/timeline.ts.
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const env = Object.fromEntries(readFileSync(join(root, '.env'), 'utf8').split('\n')
  .filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
const H = {Authorization: `Key ${env.FAL_KEY}`, 'Content-Type': 'application/json'};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const call = async (ep, input) => {
  const s = await fetch(`https://queue.fal.run/${ep}`, {method: 'POST', headers: H, body: JSON.stringify(input)});
  const {status_url, response_url} = await s.json();
  for (;;) { await sleep(2500);
    const st = await (await fetch(status_url, {headers: H})).json();
    if (st.status === 'COMPLETED') break;
    if (st.status === 'FAILED') throw new Error('failed');
  }
  return (await fetch(response_url, {headers: H})).json();
};

const LINES = {
  S1: 'Moscow, 1896. A lawyer hears an opera.',
  S3: 'He saw the music. He left the law — and painted what he heard.',
  S4: 'He painted a book you could hear. Then built a school — to teach the world.',
  S5: 'The Bauhaus. Could the senses be woven, like thread?',
  S6: 'In one small study he asked, twelve times: what does a color feel like?',
  S7: 'Then they closed the school. He reached for a way to make it sound. There was none.',
  S8: 'He died in exile. The dream unfinished.',
  S9: 'A century later—',
  S10: '—every square he painted, a record you can play.',
  S11: 'Color. Sound. Taste. Scent. Feeling. All at once.',
  S13: 'Everything he heard alone — a century later, the world can finally hear.',
};
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(LINES);
const VOICE = process.env.VOICE || 'Daniel';
for (const id of ids) {
  if (!LINES[id]) { console.log(`no line for ${id}`); continue; }
  process.stdout.write(`vo ${id} (${VOICE}) … `);
  const r = await call('fal-ai/elevenlabs/tts/eleven-v3', {text: LINES[id], voice: VOICE, stability: 0.42, timestamps: true});
  const b = await fetch(r.audio.url);
  writeFileSync(join(root, 'public/audio/vo', `${id}.mp3`), Buffer.from(await b.arrayBuffer()));
  if (r.timestamps) writeFileSync(join(root, 'public/audio/vo', `${id}.timestamps.json`), JSON.stringify(r.timestamps));
  console.log('ok');
}
