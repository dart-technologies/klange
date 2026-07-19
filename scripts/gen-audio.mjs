// Generate the soundtrack: 180s through-composed score (Stable Audio 3, ~$0.04)
// + per-line VO (ElevenLabs v3 via fal, ~$0.06 total) + optional voice auditions.
// Usage: node scripts/gen-audio.mjs [--score] [--vo] [--audition] (no flags = all)
import {readFileSync, writeFileSync, existsSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const audioDir = join(root, 'public', 'audio');
mkdirSync(join(audioDir, 'vo'), {recursive: true});

const env = Object.fromEntries(
  (existsSync(join(root, '.env')) ? readFileSync(join(root, '.env'), 'utf8') : '')
    .split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
);
const KEY = process.env.FAL_KEY || env.FAL_KEY;
if (!KEY) { console.error('FAL_KEY missing'); process.exit(1); }

const args = process.argv.slice(2);
const want = (f) => args.length === 0 || args.includes(f);

// queue + poll — sync endpoints hold the connection for the whole generation and
// trip undici's headers timeout on long jobs (the 180s score). Queue never does.
const HEADERS = {Authorization: `Key ${KEY}`, 'Content-Type': 'application/json'};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const call = async (endpoint, input, maxWaitS = 420) => {
  const sub = await fetch(`https://queue.fal.run/${endpoint}`, {
    method: 'POST', headers: HEADERS, body: JSON.stringify(input),
  });
  if (!sub.ok) throw new Error(`${endpoint} submit ${sub.status}: ${await sub.text()}`);
  const {status_url, response_url} = await sub.json();
  const t0 = Date.now();
  let last = '';
  for (;;) {
    await sleep(3000);
    const s = await (await fetch(`${status_url}?logs=1`, {headers: HEADERS})).json();
    if (s.status !== last) { process.stdout.write(`[${s.status} @${Math.round((Date.now() - t0) / 1000)}s] `); last = s.status; }
    if (s.status === 'COMPLETED') break;
    if (s.status === 'FAILED') throw new Error(`${endpoint} FAILED: ${JSON.stringify(s).slice(0, 300)}`);
    if ((Date.now() - t0) / 1000 > maxWaitS) throw new Error(`${endpoint} timeout after ${maxWaitS}s`);
  }
  return (await fetch(response_url, {headers: HEADERS})).json();
};
const save = async (url, path) => {
  const b = await fetch(url);
  writeFileSync(path, Buffer.from(await b.arrayBuffer()));
};

// ——— the score: four continuous movements; the TROUGH is enforced by Remotion, not the model ———
// Shape-articulation doctrine (Kandinsky, Bauhaus): TRIANGLE=attack/staccato · SQUARE=grounded ostinato · CIRCLE=sustained legato/infinite resolve.
// Note: Act I (0:00–0:47) is carried by the real Wagner recording; this score enters at the handoff — Mvt 1 is brief, transitional.
const SCORE_PROMPT =
  'Through-composed cinematic score in four continuous movements, 1920s-meets-analog-electronic, elegiac then euphoric, no vocals. ' +
  'Movement one (brief): a single distant solo trumpet with bright piercing staccato attacks, luminous and energetic, over a soft warm analog pulse — a sharp triangular call, wonder with an ache. ' +
  'Movement two: a deep cello over a calm grounded steady ostinato like a wooden loom, square and stable, earthly, disciplined and building, one bold electronic thunderclap — rigor and hope. ' +
  'Movement three: the ensemble decays instrument by instrument, articulation dissolving, down to a single sustained low pipe-organ note going flat — grief, evaporation, emptiness. ' +
  'Movement four: one pure synthesizer tone blooms into radiant warm synthwave uniting trumpet, cello, violin and deep organ in long circular legato phrases, orbiting and accelerating with joy, ' +
  'resolving into one sustained radiant major chord — infinite, cosmic, the synthesis of opposites — that finally settles to a single clear held note.';

// VO lines — SUPERSEDED for line text by scripts/regen-vo.mjs (the canonical LINES map,
// kept in sync with src/timeline.ts). This array retained only for --vo full-rebuild parity.
const VO = [
  ['S1', 'Moscow, 1896. A lawyer hears an opera.'],
  ['S3', 'He saw the music. He left the law — and painted what he heard.'],
  ['S4', 'He painted a book you could hear. Then built a school — to teach the world.'],
  ['S5', 'The Bauhaus. Could the senses be woven, like thread?'],
  ['S6', 'In one small study he asked, twelve times: what does a color feel like?'],
  ['S7', 'Then they closed the school. He reached for a way to make it sound. There was none.'],
  ['S8', 'He died in exile. The dream unfinished.'],
  ['S9', 'A century later—'],
  ['S10', '—every square he painted, a record you can play.'],
  ['S11', 'Color. Sound. Taste. Scent. Feeling. All at once.'],
  ['S13', 'Everything he heard alone — a century later, the world can finally hear.'],
];
const VOICE = process.env.VOICE || 'Daniel';

// VO first (fast, proves pipeline) — each section isolated so one failure doesn't kill the rest.
if (want('--vo')) {
  for (const [id, text] of VO) {
    process.stdout.write(`vo ${id} (${VOICE}) … `);
    try {
      const res = await call('fal-ai/elevenlabs/tts/eleven-v3', {
        text, voice: VOICE, stability: 0.45, timestamps: true,
      }, 120);
      await save(res.audio.url, join(audioDir, 'vo', `${id}.mp3`));
      if (res.timestamps) writeFileSync(join(audioDir, 'vo', `${id}.timestamps.json`), JSON.stringify(res.timestamps));
      console.log('ok');
    } catch (e) { console.log(`FAIL ${String(e.message).slice(0, 160)}`); }
  }
}

// audition: the grief line in three voices — pick before hour 35, not at it
if (want('--audition')) {
  for (const v of ['George', 'Daniel', 'Charlotte']) {
    process.stdout.write(`audition S8 (${v}) … `);
    try {
      const res = await call('fal-ai/elevenlabs/tts/eleven-v3', {
        text: 'He died in exile. The dream unfinished — the means did not exist.', voice: v, stability: 0.45,
      }, 120);
      await save(res.audio.url, join(audioDir, 'vo', `S8.audition.${v}.mp3`));
      console.log('ok');
    } catch (e) { console.log(`FAIL ${String(e.message).slice(0, 160)}`); }
  }
}

if (want('--score')) {
  // primary: Stable Audio 3 medium (licensed-commercial). fallback: Stable Audio 2.5
  // ($0.20, seconds_total ≤190) — SA3's queue ran cold (15 min IN_QUEUE) on day one.
  process.stdout.write('score (180s, Stable Audio 3) … ');
  try {
    const res = await call('fal-ai/stable-audio-3/medium/text-to-audio', {
      prompt: SCORE_PROMPT, duration: 180, output_format: 'mp3', seed: 1913,
      negative_prompt: 'vocals, singing, lyrics, drum kit, trap, hip hop',
    }, 240);
    await save(res.audio.url, join(audioDir, 'score.mp3'));
    console.log(`ok (seed ${res.seed})`);
  } catch (e) {
    console.log(`SA3 unavailable (${String(e.message).slice(0, 80)}) → falling back to Stable Audio 2.5`);
    process.stdout.write('score (180s, Stable Audio 2.5) … ');
    try {
      const res = await call('fal-ai/stable-audio-25/text-to-audio', {
        prompt: SCORE_PROMPT, seconds_total: 180, num_inference_steps: 8, seed: 1913,
      }, 300);
      await save(res.audio.url, join(audioDir, 'score.mp3'));
      console.log(`ok (seed ${res.seed})`);
    } catch (e2) { console.log(`FAIL ${String(e2.message).slice(0, 200)}`); }
  }
}
console.log('audio done.');
