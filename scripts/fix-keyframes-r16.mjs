// r16 root-repair: S3A2 (brush over the YELLOW pool) + S3M2 (palette matched to S3A2).
// Same queue+poll pattern as gen-keyframes.mjs. ~$0.16 total.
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
const save = async (res, out) => {
  const u = res.images?.[0]?.url;
  const b = await fetch(u);
  writeFileSync(join(framesDir, out), Buffer.from(await b.arrayBuffer()));
  console.log(out, 'saved');
};

const EP = 'fal-ai/nano-banana-2/edit';
const r1 = await call(EP, {
  prompt: 'Move the paintbrush so it hovers directly ABOVE the yellow paint pool. Keep the palette, all three paint pools (red, blue, yellow), the lighting, the hand and everything else exactly identical.',
  image_urls: [uri('S3A.png')], num_images: 1, output_format: 'png', aspect_ratio: '16:9',
});
await save(r1, 'S3A2.png');
const r2 = await call(EP, {
  prompt: 'In the first image, change the paint pools on the wooden palette so they exactly match the palette in the second image — the same red, blue and yellow pools in the same positions on the same wood. Keep the rising golden paint ribbons, the brush and everything else in the first image exactly identical.',
  image_urls: [uri('S3M.png'), uri('S3A2.png')], num_images: 1, output_format: 'png', aspect_ratio: '16:9',
});
await save(r2, 'S3M2.png');
console.log('keyframe repairs done (~$0.16)');
