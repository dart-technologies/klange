// r20d root-repair: S3M2 (the r16 repair) contains TWO brushes crossed in an X — the
// end-keyframe itself seeded the "second brush ghost" into every S3-1 re-roll (EP was
// right: an artifact of the updated static frame). Remove the foreign flat brush;
// exactly ONE brush (the hand-held one) remains. → S3M3.png
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const framesDir = join(root, 'public', 'frames');
const env = Object.fromEntries(readFileSync(join(root, '.env'), 'utf8').split('\n')
  .filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
const KEY = process.env.FAL_KEY || env.FAL_KEY;
const HEADERS = {Authorization: `Key ${KEY}`, 'Content-Type': 'application/json'};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const call = async (endpoint, input, maxWaitS = 240) => {
  const sub = await fetch(`https://queue.fal.run/${endpoint}`, {method: 'POST', headers: HEADERS, body: JSON.stringify(input)});
  if (!sub.ok) throw new Error(`${endpoint} submit ${sub.status}: ${await sub.text()}`);
  const {status_url, response_url} = await sub.json();
  const t0 = Date.now();
  for (;;) {
    await sleep(2000);
    const s = await (await fetch(status_url, {headers: HEADERS})).json();
    if (s.status === 'COMPLETED') break;
    if (s.status === 'FAILED') throw new Error(`${endpoint} FAILED`);
    if ((Date.now() - t0) / 1000 > maxWaitS) throw new Error(`${endpoint} timeout`);
  }
  return (await fetch(response_url, {headers: HEADERS})).json();
};
const uri = (f) => `data:image/png;base64,${readFileSync(join(framesDir, f)).toString('base64')}`;

const EP = 'fal-ai/nano-banana-2/edit';
const r = await call(EP, {
  prompt: 'Remove the flat paintbrush that enters from the upper left corner (the one with yellow paint loaded on wide flat bristles) COMPLETELY. Keep everything else exactly identical: the hand at the upper right holding its single round brush with the yellow-dipped tip, the rising translucent watercolor wisp (which now rises directly from the palette), the wooden palette with its red, blue and yellow paint pools, the textured paper background, the warm lighting. Exactly ONE paintbrush remains in the image.',
  image_urls: [uri('S3M2.png')], num_images: 1, output_format: 'png', aspect_ratio: '16:9',
});
const u = r.images?.[0]?.url;
const b = await fetch(u);
writeFileSync(join(framesDir, 'S3M3.png'), Buffer.from(await b.arrayBuffer()));
console.log('S3M3.png saved (~$0.08)');
