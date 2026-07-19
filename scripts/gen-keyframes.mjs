// Generate A/B keyframes on fal nano-banana-2 (+/edit for B-from-A object consistency).
// $0.08/img · 2K · 16:9 · seeded. Usage:
//   node scripts/gen-keyframes.mjs             # all missing frames
//   node scripts/gen-keyframes.mjs --only S7,S9,S10,S13
//   node scripts/gen-keyframes.mjs --force S10 # re-roll
import {readFileSync, writeFileSync, existsSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const framesDir = join(root, 'public', 'frames');
mkdirSync(framesDir, {recursive: true});

// .env loader (FAL_KEY)
const env = Object.fromEntries(
  (existsSync(join(root, '.env')) ? readFileSync(join(root, '.env'), 'utf8') : '')
    .split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
);
const KEY = process.env.FAL_KEY || env.FAL_KEY;
if (!KEY) { console.error('FAL_KEY missing (env or .env)'); process.exit(1); }

const {visualBible, editPrefix, frames} = JSON.parse(readFileSync(join(root, 'src', 'keyframes.json'), 'utf8'));

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
const force = args.includes('--force') ? (args[args.indexOf('--force') + 1] || '').split(',') : [];

// queue + poll — robust for 2K/edit generations that outlive sync header timeouts.
const HEADERS = {Authorization: `Key ${KEY}`, 'Content-Type': 'application/json'};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const call = async (endpoint, input, maxWaitS = 240) => {
  const sub = await fetch(`https://queue.fal.run/${endpoint}`, {
    method: 'POST', headers: HEADERS, body: JSON.stringify(input),
  });
  if (!sub.ok) throw new Error(`${endpoint} submit ${sub.status}: ${await sub.text()}`);
  const {status_url, response_url} = await sub.json();
  const t0 = Date.now();
  for (;;) {
    await sleep(2000);
    const s = await (await fetch(status_url, {headers: HEADERS})).json();
    if (s.status === 'COMPLETED') break;
    if (s.status === 'FAILED') throw new Error(`${endpoint} FAILED: ${JSON.stringify(s).slice(0, 300)}`);
    if ((Date.now() - t0) / 1000 > maxWaitS) throw new Error(`${endpoint} timeout after ${maxWaitS}s`);
  }
  return (await fetch(response_url, {headers: HEADERS})).json();
};

const toDataUri = (file) => `data:image/png;base64,${readFileSync(join(framesDir, file)).toString('base64')}`;

let spent = 0;
const log = [];
for (const f of frames) {
  const out = join(framesDir, f.file);
  const wanted = (!only || only.includes(f.shot)) && (force.includes(f.shot) || force.includes(f.file) || !existsSync(out));
  if (!wanted) continue;
  if (f.kind === 'edit' && !existsSync(join(framesDir, f.from))) {
    console.log(`skip ${f.file} — missing base ${f.from} (run its shot first)`);
    continue;
  }
  const prompt = (f.kind === 'edit' ? editPrefix + f.prompt + '. ' : f.prompt + '. ') + visualBible;
  const endpoint = f.kind === 'edit' ? 'fal-ai/nano-banana-2/edit' : 'fal-ai/nano-banana-2';
  const input = {
    prompt, seed: f.seed, aspect_ratio: '16:9', resolution: '2K', output_format: 'png',
    ...(f.kind === 'edit' ? {image_urls: [toDataUri(f.from)]} : {}),
  };
  process.stdout.write(`${f.kind === 'edit' ? 'edit' : 'gen '} ${f.file} … `);
  try {
    const res = await call(endpoint, input);
    const url = res.images?.[0]?.url;
    if (!url) throw new Error('no image url in response');
    const img = await fetch(url);
    writeFileSync(out, Buffer.from(await img.arrayBuffer()));
    spent += 0.08;
    log.push({file: f.file, endpoint, seed: f.seed, prompt, url});
    console.log(`ok  ($${spent.toFixed(2)} total)`);
  } catch (e) {
    console.log(`FAIL ${e.message?.slice(0, 200)}`);
  }
}
// provenance: prompts + seeds + urls into the repo (fal urls expire; this is the artifact story)
const provPath = join(root, 'public', 'frames', 'provenance.json');
const prev = existsSync(provPath) ? JSON.parse(readFileSync(provPath, 'utf8')) : [];
writeFileSync(provPath, JSON.stringify([...prev, ...log], null, 2));
console.log(`done. this run ≈ $${spent.toFixed(2)} · provenance appended (${log.length} entries)`);
