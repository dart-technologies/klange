// KLÄNGE — Kling render pipeline + fal session log.
// Usage: node scripts/render.mjs S3-1 S3-2   (job ids from JOBS below)
// Every call appends to logs/fal-session.jsonl: {ts, shot, endpoint, request_id, params,
// input frames + sha, output url, local file, est_cost} — the provenance trail for the
// submission's "fal Session Logs" field (fal dashboard request history is the canonical mirror).
import {readFileSync, writeFileSync, appendFileSync, mkdirSync, createWriteStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execSync} from 'node:child_process';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
mkdirSync(join(root, 'public/renders'), {recursive: true});
mkdirSync(join(root, 'logs'), {recursive: true});
mkdirSync('/tmp/kling-stage', {recursive: true});

const env = Object.fromEntries(readFileSync(join(root, '.env'), 'utf8').split('\n')
  .filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
const H = {Authorization: `Key ${env.FAL_KEY}`, 'Content-Type': 'application/json'};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const NEG = 'blur, distort, low quality, text, watermark, subtitles, extra objects, sudden cuts, hands, fingers, knot';
// EP 2026-07-18: Kling v3 Pro is the DEFAULT for all generation going forward — the frontier.
const ENDPOINT = 'fal-ai/kling-video/v3/pro/image-to-video';
const USD_PER_S = 0.14;

// The shot list — FLF pairs from public/frames/, motion prompts obeying the act's
// direction law (Acts I–III lose substance; Act IV condenses it).
const JOBS = {
  'S3-1': {start: 'S3A.png', end: 'S3M.png', dur: '10', shot: 'S3 (LIFT part 1)',
    prompt: 'The hand slowly lifts the loaded paintbrush upward from the wooden palette; the thick golden paint begins to rise weightlessly off the bristles as soft translucent ribbons, defying gravity, one gentle continuous upward motion, warm tungsten light, subtle film grain, no camera movement.'},
  'S3-2': {start: 'S3M.png', end: 'S3B.png', dur: '10', shot: 'S3 (LIFT part 2)',
    prompt: 'The rising ribbons of wet watercolor unfurl and bloom into loose translucent floating forms — soft-edged washes of cadmium yellow, vermilion and cobalt drifting upward and apart in the dark void, weightless pigment dispersing in air, slow dreamlike continuous motion, no camera movement.'},
  'S2': {start: 'plates/monet-thaw-sunset.jpg', end: 'S2B.png', dur: '10', shot: 'S2 (Haystack inflection)',
    prompt: 'The impressionist painting begins to melt — its brushstrokes softening and flowing downward as streams of molten golden light, the haystack dissolving into pure color, canvas texture yielding to liquid warmth, slow continuous dissolve, no camera movement.'},
  'S8': {start: 'plates/library/w235.jpg', end: 'S8B.png', dur: '10', shot: 'S8b (the document)',
    prompt: 'The delicate watercolour marks on the paper slowly fade and evaporate, the thin painted forms dissolving into the cream paper one by one, the page gradually returning to near-blankness, edges darkening softly into shadow, very slow, solemn, no camera movement.'},
  'S9': {start: 'S9A.png', end: 'S9B.png', dur: '10', shot: 'S9 (needle drops)',
    prompt: 'From a single point of white light in darkness, a phonograph tonearm and needle descend gently onto a spinning black vinyl record, the contact point beginning to glow warm, quiet precise mechanical motion, no other objects, no camera movement.'},
  'S10': {start: 'plates/work-370-color-study.jpg', end: 'S10B.png', dur: '10', shot: 'S10 (the hinge)',
    prompt: 'The painted squares of concentric circles begin to turn — the rings deepening into record grooves, the matte gouache surface taking on a soft vinyl sheen, the circles starting to spin in place, gathering light, continuous transformation, no camera movement.'},
  'S13': {start: 'S13A.png', end: 'S13B.png', dur: '10', shot: 'S13 (convergence)',
    prompt: 'Twelve glowing colored records drift inward and settle into a four-by-three grid formation, each disc slowing and locking into place as a painted square, the grid resolving, motion trails fading, stately convergent motion, no camera movement.'},
  'S1': {start: 'S1A.png', end: 'S1B.png', dur: '10', shot: 'S1 (the call)',
    prompt: 'The brass trumpet bell slowly fills with luminous liquid gold light from within, the glow building until molten golden light overflows the rim and pours toward the camera in one continuous stream, warm and radiant, slow reverent motion, no camera movement.'},
  'S4': {start: 'plates/library/w170.jpg', end: 'S4B.png', dur: '10', shot: 'S4 (evidence → cello)',
    prompt: 'The painting’s yellow flood slowly cools and condenses, its forms darkening and gathering into the carved wooden scroll of a cello, warm yellows deepening into cobalt blue light on lacquered wood, one string catching the light, gradual condensation of color into object, no camera movement.'},
  'S5': {start: 'S5A.png', end: 'S5B.png', dur: '10', shot: 'S5 (the weave, topology-safe)',
    prompt: 'The three tensioned threads interlace progressively from left to right — over, under, over — drawing together into one woven band, mechanical loom precision, NO hands, NO knots, the weave advancing like a wave across the frame, steady patient motion, no camera movement.'},
  'S6': {start: 'plates/aic-klange-book.jpg', end: 'S6B.png', dur: '10', shot: 'S6 (the book blooms)',
    prompt: 'On the open page of the antique book, a drop of ink touches the paper and blooms outward into concentric rings of vermilion red, saffron yellow and royal blue — the colored rings spreading like ripples until they form one painted square, wet paint sheen, the book and printed text staying still beneath, no camera movement.'},
  'S7': {start: 'S7A.png', end: 'S7B.png', dur: '10', shot: 'S7 (the drain, de-needled)',
    prompt: 'The painted squares slowly drain of color from the edges inward — greys spreading, fine ash settling on the gouache, paint cracking and drying, one square holding a last warm gold ember, a thin wisp of smoke rising, very slow solemn decay, no objects, no tools, no camera movement.'},
  'BROWN': {start: 'plates/library/w381.jpg', end: 'BROWNB2.png', dur: '10', shot: 'BROWN v3 (occlusion, not tint)',
    prompt: 'The flat wooden brown panels physically SLIDE horizontally across the painting, passing IN FRONT OF the bright colored center and hiding it behind them like closing wooden doors — the colors do NOT change or fade, they stay fully vivid until the moving panels cover them, hard panel edges advancing steadily until the doors meet and only brown wood remains, deliberate mechanical sliding motion, no color change, no camera movement.'},
  'S3c': {start: 'S3B.png', end: 'plates/library/w170.jpg', dur: '10', shot: 'S3c (abstraction BECOMES Impression III)',
    prompt: 'The loose floating watercolor forms drift together and settle onto a canvas — organizing themselves into the composition of the painting: the black wedge forming, the yellow flood spreading, every form finding its place until the finished painting holds still, continuous gentle convergence, no camera movement.'},
  'LIFT370': {start: 'plates/work-370-color-study.jpg', end: 'LIFT370B.png', dur: '10', shot: 'LIFT370 (the cells rise off the page)',
    prompt: 'The twelve painted squares gently LIFT off the paper one after another — each cell rising a few centimeters and hovering above its own position, thin painted tiles floating with soft shadows cast down onto the page, gentle sequential levitation, the page still beneath, no camera movement.'},
  // r20 — EVERYTHING printed spins together: the CREDITED keyframe rotates as one object (4K)
  'LABELSPIN2': {start: 'CREDFRAME.png', end: 'CREDFRAME.png', dur: '8', ep: 'fal-ai/kling-video/v3/4k/image-to-video', usd: 3.36,
    shot: 'LABELSPIN2 (4K — portrait, rings AND credits rotate with the record)',
    prompt: 'The vinyl record rotates slowly through one gentle revolution — the printed center label, the portrait and ALL the printed text turning together with the record as one solid object — gradually easing down until the record comes to a complete rest in the final two seconds, ending exactly as it began, locked camera, no zoom, no drift.'},
  // r20b — footer-free seed (screen credits stay Remotion-crisp); the FACE must turn too
  'LABELSPIN3': {start: 'CREDFRAME3.png', end: 'CREDFRAME3.png', dur: '8', ep: 'fal-ai/kling-video/v3/4k/image-to-video', usd: 3.36,
    shot: 'LABELSPIN3 (4K — the label including the FACE rotates with the disc)',
    prompt: 'The vinyl record spins as ONE RIGID OBJECT: the printed center label — the grey portrait photograph and every printed word — turns WITH the disc, the face tipping sideways and upside down through each revolution, motion-blurred like a real spinning record label photographed at slow shutter, the fixed studio light and the camera never moving; the disc decelerates and comes to a complete rest in the final two seconds, the face upright and the text sharp, ending exactly as it began.'},
  // r19 — the labeled record spins as ONE texture (Kling v3 NATIVE 4K, the film's final image)
  'LABELSPIN-a': {start: 'NANOLABEL.png', end: 'NANOLABEL.png', dur: '8', ep: 'fal-ai/kling-video/v3/4k/image-to-video', usd: 3.36,
    shot: 'LABELSPIN take A (4K — the printed record turns and rests)',
    prompt: 'The vinyl record turns slowly with its printed center label rotating together with it as one object — the portrait and colored rings spinning with the record — gradually decelerating until the record comes to a complete stop in the final two seconds, perfectly still at the end, the camera locked, no zoom, no drift.'},
  'LABELSPIN-b': {start: 'NANOLABEL.png', end: 'NANOLABEL.png', dur: '8', ep: 'fal-ai/kling-video/v3/4k/image-to-video', usd: 3.36,
    shot: 'LABELSPIN take B (4K — gentle final revolutions)',
    prompt: 'The record and its printed label rotate together as one solid object through two slow gentle revolutions, the motion easing down smoothly until everything rests completely still in the last two seconds, soft light gliding across the vinyl grooves as it turns, locked camera, no zoom.'},
  // r17 — transpose two-stage threads, anti-duplicate lift, locked-frame Sky Blue, no-push BROWN
  'S5Xa': {start: 'S5XA2.png', end: 'TRANSPOSE.png', dur: '6', usd: 0.84,
    shot: 'S5Xa (threads transpose to vertical Y|R|B)',
    prompt: 'The three woven threads gently lift and turn to hang as three neat VERTICAL thread bands side by side, ordered yellow on the left, red in the center, blue on the right — an orderly rearrangement, thread texture preserved, the loom frame still, no crossing, no camera movement.'},
  'S5Xb': {start: 'TRANSPOSE.png', end: 'plates/library/w052.jpg', dur: '6', usd: 0.84,
    shot: 'S5Xb (each vertical band merges into its own shape)',
    prompt: 'Each vertical thread band dissolves straight into its own color\'s region of the painting directly beneath it — the yellow band becomes the yellow square on the left, the red band becomes the warm red forms at the center, the blue band becomes the deep blue circle on the right — no band crosses another, threads becoming brushwork, arriving at the finished painting perfectly still, no camera movement.'},
  'S3-1v6': {start: 'S3A2.png', end: 'S3M2.png', dur: '10', usd: 1.40,
    shot: 'S3-1 v6 (ONE brush only)',
    prompt: 'There is exactly ONE paintbrush in this scene and it stays the only one. The palette and its pools of paint stay perfectly still; the hand slowly lifts the single loaded brush straight upward from above the yellow pool as thick golden paint rises weightlessly off the bristles in soft translucent ribbons — the ribbons remain pure flowing paint and never form any object, no second brush, no tools, warm tungsten light, no camera movement.'},
  'LIVE55v3': {start: 'plates/library/w055.jpg', end: 'LIVE55B.png', dur: '10', usd: 1.40,
    shot: 'LIVE55 v3 (locked framing)',
    prompt: 'LOCKED STATIC camera and framing from first frame to last — no zoom, no crop change, no reframing. The small whimsical forms float gently upward on the serene blue field, each rising and drifting weightlessly as if breathing, calm buoyant motion, nothing else changes, no camera movement.'},
  'BROWN4': {start: 'plates/library/w381.jpg', end: 'BROWNB2.png', dur: '10', usd: 1.40,
    shot: 'BROWN v4 (no push — doors only)',
    prompt: 'LOCKED STATIC camera — absolutely no zoom, no push-in, no drift. The flat wooden brown panels physically SLIDE horizontally across the painting, passing IN FRONT OF the bright colored center and hiding it like closing doors — the colors stay vivid until covered, hard panel edges advancing steadily until the doors meet and only brown wood remains, the frame itself perfectly still, no camera movement.'},
  // r16 — the repaired-keyframe chain (S3A2/S3M2) + frost-ferns winter
  'S2X3': {start: 'S2B.png', end: 'S3A2.png', dur: '6', usd: 0.84,
    shot: 'S2X v3 (gravity pour onto the REPAIRED palette)',
    prompt: 'The molten golden streams fall DOWNWARD and pool onto the wooden palette below — the paintbrush stays ABOVE the yellow pool at all times, liquid flowing only down with gravity, the gold gathering and settling into a calm wet pool of yellow paint beneath the hovering brush, nothing rises upward, warm tungsten light, no camera movement.'},
  // r20d — S3M2 itself held TWO crossed brushes (the r16 repair's artifact, EP-diagnosed);
  // v7 targets the repaired S3M3: one brush in start AND end = nothing to double.
  'S3-1v7': {start: 'S3A2.png', end: 'S3M3.png', dur: '10', usd: 1.40,
    shot: 'S3-1 v7 (repaired end keyframe — ONE brush at both ends)',
    prompt: 'The palette and its pools of paint stay perfectly still and unchanged; the hand slowly lifts its single loaded brush straight upward from above the yellow pool as the thick golden paint rises weightlessly off the bristles in soft translucent ribbons, only that one brush and the rising paint move, exactly one paintbrush in every frame, warm tungsten light, no camera movement.'},
  'S3-1v5': {start: 'S3A2.png', end: 'S3M2.png', dur: '10', usd: 1.40,
    shot: 'S3-1 v5 (palette-stable lift, matched keyframes)',
    prompt: 'The palette and its pools of paint stay perfectly still and unchanged; the hand slowly lifts the loaded brush straight upward from above the yellow pool as the thick golden paint rises weightlessly off the bristles in soft translucent ribbons, only the brush and the rising paint move, warm tungsten light, no camera movement.'},
  'S3-2v4': {start: 'S3M2.png', end: 'S3B.png', dur: '10', usd: 1.40,
    shot: 'S3-2 v4 (the unfurl from the matched mid-keyframe)',
    prompt: 'The rising ribbons of wet watercolor unfurl and bloom into loose translucent floating forms — soft-edged washes of cadmium yellow, vermilion and cobalt drifting upward and apart in the dark void, weightless pigment dispersing in air, slow dreamlike continuous motion, no camera movement.'},
  'WINTR2': {start: 'plates/library/w052.jpg', end: 'W052GREY.png', dur: '8', usd: 1.12,
    shot: 'WINTER v2 (frost FERNS spread — no snowfall)',
    prompt: 'NO falling snow, NO particles in the air — thin sheets of ice crystal FREEZE across the painting\'s surface: frost ferns growing outward from the edges like window frost, crystalline patterns spreading and interlocking over the paint as the colors gradually drain to winter grey, the composition unchanged beneath the ice, very slow, no camera movement.'},
  // r15 — the keyframe-perfect book chain, palette-stable lift, mirrored threads, breathing exile works
  'S6v3': {start: 'plates/aic-klange-book.jpg', end: 'CELLCROP.png', dur: '10', usd: 1.40,
    shot: 'S6 v3 (ink blooms FULL-BLEED into the real cell)',
    prompt: 'On the open page of the antique book, a drop of ink touches the paper and blooms outward into concentric rings of vermilion red, saffron yellow and royal blue — the rings expanding steadily until the painted circle-in-square fills the ENTIRE frame edge to edge, perfectly centered, no page visible at the end, wet paint sheen, no camera movement.'},
  'S6X2': {start: 'CELLCROP.png', end: 'plates/work-370-color-study.jpg', dur: '6', usd: 0.84,
    shot: 'S6X v2 (the real cell multiplies into the real study)',
    prompt: 'The painted concentric-circle square divides and multiplies — spreading outward into a four-by-three grid of twelve painted concentric-circle squares, the wet rings settling flat into the finished study, colors staying warm red yellow and blue, one continuous gentle transformation, no camera movement.'},
  'S3-1v4': {start: 'S3A.png', end: 'S3M.png', dur: '10', usd: 1.40,
    shot: 'S3-1 v4 (palette-stable, brush over the YELLOW)',
    prompt: 'The palette and its pools of paint stay perfectly still and unchanged; the hand drifts the loaded brush slightly to hover directly above the YELLOW pool, then slowly lifts it upward as the thick golden paint rises weightlessly off the bristles in soft translucent ribbons, only the brush and the rising paint move, warm tungsten light, no camera movement.'},
  'S5X4': {start: 'S5XA2.png', end: 'plates/library/w052.jpg', dur: '6', usd: 0.84,
    shot: 'S5X v4 (mirrored seed — consistent thread direction)',
    prompt: 'Each thread flows to its own color\'s home: the YELLOW thread streams left and spreads into the yellow square, the RED thread flows to the center and becomes the warm red forms, the BLUE thread arcs right and pools into the deep blue circle — each color feeding only its matching shape, no mixing, orderly continuous transformation into the finished painting which holds still, no camera movement.'},
  'M1B': {start: 'plates/library/w057.jpg', end: 'plates/library/w057.jpg', dur: '6', usd: 0.84,
    shot: 'M1 breathe (Composition IX alive, barely)',
    prompt: 'The painted forms breathe almost imperceptibly — a two percent swell and settle, as if the painting inhales once, nothing changes position, no color shift, extremely subtle, no camera movement.'},
  'M2B': {start: 'plates/library/w059.jpg', end: 'plates/library/w059.jpg', dur: '6', usd: 0.84,
    shot: 'M2 breathe (Dominant Curve alive, barely)',
    prompt: 'The painted forms breathe almost imperceptibly — a two percent swell and settle, as if the painting inhales once, nothing changes position, no color shift, extremely subtle, no camera movement.'},
  'M3B': {start: 'plates/library/w064.jpg', end: 'plates/library/w064.jpg', dur: '6', usd: 0.84,
    shot: 'M3 breathe (Tempered Élan alive, barely)',
    prompt: 'The painted forms breathe almost imperceptibly — a two percent swell and settle, as if the painting inhales once, nothing changes position, no color shift, extremely subtle, no camera movement.'},
  // r14 — gravity-true pour, v3 re-rolls of the S3 pair, color-mapped threads, winter frost
  'S2X2': {start: 'S2B.png', end: 'S3A.png', dur: '6', usd: 0.84,
    shot: 'S2X v2 (gravity-true pour)',
    prompt: 'The molten golden streams fall DOWNWARD and pool onto the wooden palette below — the paintbrush stays ABOVE the yellow pool at all times, liquid flowing only down with gravity, the gold gathering and settling into a calm wet pool of yellow paint beneath the hovering brush, nothing rises upward, warm tungsten light, no camera movement.'},
  'S3-1v3': {start: 'S3A.png', end: 'S3M.png', dur: '10', usd: 1.40,
    shot: 'S3-1 v3 re-roll (the lift, frontier)',
    prompt: 'The hand slowly lifts the loaded paintbrush upward from the wooden palette; the thick golden paint begins to rise weightlessly off the bristles as soft translucent ribbons, defying gravity, one gentle continuous upward motion, warm tungsten light, subtle film grain, no camera movement.'},
  'S3-2v3': {start: 'S3M.png', end: 'S3B.png', dur: '10', usd: 1.40,
    shot: 'S3-2 v3 re-roll (the unfurl, frontier)',
    prompt: 'The rising ribbons of wet watercolor unfurl and bloom into loose translucent floating forms — soft-edged washes of cadmium yellow, vermilion and cobalt drifting upward and apart in the dark void, weightless pigment dispersing in air, slow dreamlike continuous motion, no camera movement.'},
  'S5X3-a': {start: 'S5XA.png', end: 'plates/library/w052.jpg', dur: '6', usd: 0.84,
    shot: 'S5X v3 (color-mapped threads)',
    prompt: 'Each thread flows to its own color\'s home: the YELLOW thread streams left and spreads into the yellow square, the RED thread flows to the center and becomes the warm red forms, the BLUE thread arcs right and pools into the deep blue circle — each color feeding only its matching shape, no mixing, orderly continuous transformation into the finished painting which holds still, no camera movement.'},
  'S5X3-b': {start: 'S5XA.png', end: 'plates/library/w052.jpg', dur: '6', usd: 0.84,
    shot: 'S5X v3 alt (color-mapped, threads dissolve first)',
    prompt: 'The three threads gently part by color — yellow drifting left, red to the center, blue to the right — each thread softening into paint as it arrives over its matching colored shape of the painting, the thread texture dissolving into brushwork, calm and orderly, arriving at the finished painting perfectly still, no camera movement.'},
  'WINTR': {start: 'plates/library/w052.jpg', end: 'W052GREY.png', dur: '8', usd: 1.12,
    shot: 'WINTER (frost creeps, color drains)',
    prompt: 'Delicate ice frost crystals creep slowly across the painting from the edges inward, a thin sparkling crystalline rime spreading over the surface as the colors gradually drain to winter grey, subtle sizzling frost texture, the composition unchanged beneath the ice, very slow, no camera movement.'},
  // r13 MULTI-TAKES — Kling v3 Pro: contested transitions get two treatments each
  'S6X-a': {start: 'S6XA.png', end: 'plates/work-370-color-study.jpg', dur: '6', ep: 'fal-ai/kling-video/v3/pro/image-to-video', usd: 0.84,
    shot: 'S6X take A (the circle multiplies into twelve)',
    prompt: 'The painted concentric rings on the page multiply — the single glossy circle divides and spreads into a four-by-three grid of twelve painted concentric-circle squares, the wet rings settling flat into the finished study, colors staying warm red yellow and blue, one continuous gentle transformation, no camera movement.'},
  'S6X-b': {start: 'S6XA.png', end: 'plates/work-370-color-study.jpg', dur: '6', ep: 'fal-ai/kling-video/v3/pro/image-to-video', usd: 0.84,
    shot: 'S6X take B (pull back to reveal the twelve)',
    prompt: 'The view pulls slowly back from the single wet painted circle to reveal it is one square among twelve — neighboring concentric-circle squares gently coming into view around it as the page widens into the full painted study, seamless continuous reveal, colors matched, no camera shake.'},
  'S5X2-a': {start: 'S5XA.png', end: 'plates/library/w052.jpg', dur: '6', ep: 'fal-ai/kling-video/v3/pro/image-to-video', usd: 0.84,
    shot: 'S5X take A (orderly Bauhaus settle — no spaghetti)',
    prompt: 'The three taut threads settle flat onto the canvas and widen into clean fields of color — yellow spreading at the left, warm red gathering at the center, deep blue pooling at the right — orderly geometric transformation, no tangling, no loose strands, the painting\'s fine black lines drawing themselves last, continuous calm motion into the finished painting, no camera movement.'},
  'S5X2-b': {start: 'S5XA.png', end: 'plates/library/w052.jpg', dur: '6', ep: 'fal-ai/kling-video/v3/pro/image-to-video', usd: 0.84,
    shot: 'S5X take B (watercolor bleed)',
    prompt: 'The woven band softly loses its thread texture and its colors bleed outward like wet watercolor into the canvas, resolving gradually into the painting\'s composition — yellow left, red center, blue right — smooth painterly dissolve with no thread shapes remaining, gentle continuous motion, no camera movement.'},
  'DETH-a': {start: 'plates/library/w062.jpg', end: 'BLACK.png', dur: '8', ep: 'fal-ai/kling-video/v3/pro/image-to-video', usd: 1.12,
    shot: 'DEATH take A (shapes sink, smallest first)',
    prompt: 'One by one the painted shapes sink into the black background and vanish — the smallest dots and thin lines first, then the medium forms, then the great shapes, each fading completely into the black ground, the pace gently accelerating, ending in total pure black, no camera movement.'},
  'DETH-b': {start: 'plates/library/w062.jpg', end: 'BLACK.png', dur: '8', ep: 'fal-ai/kling-video/v3/pro/image-to-video', usd: 1.12,
    shot: 'DEATH take B (swallowed by the ground)',
    prompt: 'The black background slowly rises through the painting and swallows its shapes one by one — smallest forms dimming and dissolving first, larger forms holding out longest, an accelerating quiet extinction until the frame is pure black, no camera movement.'},
  'REBIR-a': {start: 'BLACK.png', end: 'PHXA.png', dur: '6', ep: 'fal-ai/kling-video/v3/pro/image-to-video', usd: 0.84,
    shot: 'REBIRTH take A (grey pieces assemble, slow start)',
    prompt: 'Out of total darkness the painting\'s smallest shapes appear first — faint grey dots and thin lines surfacing very slowly, then larger grey forms gathering one by one, the whole grey composition assembling gently from the black, very slow reverent beginning, no camera movement.'},
  'REBIR-b': {start: 'BLACK.png', end: 'PHXA.png', dur: '6', ep: 'fal-ai/kling-video/v3/pro/image-to-video', usd: 0.84,
    shot: 'REBIRTH take B (stars at dusk)',
    prompt: 'Like stars appearing at dusk, small pale fragments of the painting emerge from the darkness one after another, the grey composition slowly condensing out of the black piece by piece, beginning almost imperceptibly then gathering, no camera movement.'},
  // r12 BRIDGES — Kling v3 Pro ($0.14/s): the two continuity morphs EP asked for
  'S2X': {start: 'S2B.png', end: 'S3A.png', dur: '6', ep: 'fal-ai/kling-video/v3/pro/image-to-video', usd: 0.84,
    shot: 'S2X bridge (the gold runs off onto the palette)',
    prompt: 'The streams of molten golden light pour downward and run off onto the wooden painter\'s palette below, the liquid gold gathering and settling as a swirl of wet yellow oil paint on the palette surface beside the brush, continuous pouring motion resolving to stillness, warm tungsten light, no camera movement.'},
  'S5X': {start: 'S5XA.png', end: 'plates/library/w052.jpg', dur: '6', ep: 'fal-ai/kling-video/v3/pro/image-to-video', usd: 0.84,
    shot: 'S5X bridge (the weave becomes Yellow-Red-Blue)',
    prompt: 'The woven red, yellow and blue threads loosen and spread apart, flowing outward and dissolving into painted brushstrokes — the threads becoming the color fields and lines of the painting: the yellow square gathering at the left, the warm red forms at the center, the deep blue circle at the right, a continuous transformation into the finished painting which then holds perfectly still, no camera movement.'},
  'LIFT2': {start: 'LIFT2A.png', end: 'LIFT370B.png', dur: '10', shot: 'LIFT2 (the hover-bob — key effect airtime)',
    prompt: 'The twelve hovering painted tiles bob gently up and down in place above the page — each drifting a few millimeters on its own slow rhythm as if breathing to an unheard beat, shadows softly pulsing on the paper beneath, calm continuous levitation, nothing lands, no camera movement.'},
  'PHX': {start: 'PHXA.png', end: 'plates/library/w036.jpg', dur: '10', shot: 'PHOENIX (color returns to VII)',
    prompt: 'Color slowly floods back into the grey painting — warm reds, blues and yellows seeping outward from the center through every form until the whole composition burns with full color again, like dawn returning, steady continuous rebirth, no camera movement.'},
  'LIVE49': {start: 'plates/library/w049.jpg', end: 'LIVE49B.png', dur: '10', shot: 'LIVING (Several Circles orbits)',
    prompt: 'The colored circles drift very slowly along gentle orbital paths — each circle gliding softly through the deep space of the painting, calm cosmic motion, nothing else changes, no camera movement.'},
  'LIVE55': {start: 'plates/library/w055.jpg', end: 'LIVE55B.png', dur: '10', shot: 'LIVING (Sky Blue floats)',
    prompt: 'The small whimsical forms float gently upward on the serene blue field — each one rising and drifting weightlessly as if breathing, calm buoyant motion, nothing else changes, no camera movement.'},
  'S11': {start: 'S11A.png', end: 'S11B.png', dur: '10', shot: 'S11 (the overflow)',
    prompt: 'The cut blood orange bursts gently into a slow swirling cascade of sense-objects — flame-red juice becoming drifting white-orange blossom petals becoming a blooming cloud of green matcha powder, all suspended and circling in the dark, continuous flowing transformation, no camera movement.'},
  'S12': {start: 'S12A.png', end: 'S12B.png', dur: '10', shot: 'S12 (the inner sound)',
    prompt: 'Streams of colored light flow gently into the open human eye, and the iris slowly blooms outward into a radiant cosmos of concentric colored rings — red, yellow, blue — expanding to fill the frame with soft colored light, intimate and reverent, no camera movement.'},
};

// stage: downscale to 1920w JPEG so data-URI payloads stay small (Kling renders at its own res)
const stage = (rel) => {
  const src = rel.startsWith('plates/') ? join(root, 'public', rel) : join(root, 'public/frames', rel);
  const out = join('/tmp/kling-stage', rel.replace(/\//g, '_') + '.jpg');
  execSync(`sips -Z 1920 -s format jpeg -s formatOptions 90 "${src}" --out "${out}"`, {stdio: 'ignore'});
  return out;
};
const uri = (p) => `data:image/jpeg;base64,${readFileSync(p).toString('base64')}`;
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex').slice(0, 12);

const log = (entry) => appendFileSync(join(root, 'logs/fal-session.jsonl'), JSON.stringify(entry) + '\n');

const ids = process.argv.slice(2);
if (!ids.length) { console.log('usage: node scripts/render.mjs S3-1 S3-2 ...'); process.exit(1); }

// submit all in parallel, then poll all
const subs = [];
for (const id of ids) {
  const j = JOBS[id];
  if (!j) { console.log(`unknown job ${id}`); continue; }
  const sImg = stage(j.start), eImg = stage(j.end);
  const params = {prompt: j.prompt, negative_prompt: NEG, duration: j.dur, generate_audio: false,
    start_image_url: uri(sImg), end_image_url: uri(eImg)};
  const ep = j.ep ?? ENDPOINT;
  const r = await fetch(`https://queue.fal.run/${ep}`, {method: 'POST', headers: H, body: JSON.stringify(params)});
  if (!r.ok) { console.log(`${id} submit FAILED ${r.status}: ${(await r.text()).slice(0, 200)}`); continue; }
  const q = await r.json();
  console.log(`${id} submitted → ${q.request_id}`);
  subs.push({id, j, q, sImg, eImg, t0: Date.now(),
    logBase: {shot: j.shot, endpoint: ep, request_id: q.request_id,
      params: {prompt: j.prompt, duration: j.dur, generate_audio: false, negative_prompt: NEG},
      inputs: [{file: j.start, sha256_12: sha(sImg)}, {file: j.end, sha256_12: sha(eImg)}],
      est_cost_usd: j.usd ?? Number(j.dur) * USD_PER_S}});
}
for (const s of subs) {
  let last = '';
  for (;;) {
    await sleep(5000);
    const st = await (await fetch(s.q.status_url, {headers: H})).json();
    if (st.status !== last) { process.stdout.write(`[${s.id} ${st.status} @${Math.round((Date.now() - s.t0) / 1000)}s] `); last = st.status; }
    if (st.status === 'COMPLETED') break;
    if (st.status === 'FAILED') { console.log(`\n${s.id} FAILED`); log({ts: new Date().toISOString(), ...s.logBase, status: 'FAILED'}); s.failed = true; break; }
    if ((Date.now() - s.t0) / 1000 > 900) { console.log(`\n${s.id} TIMEOUT`); s.failed = true; break; }
  }
  if (s.failed) continue;
  const res = await (await fetch(s.q.response_url, {headers: H})).json();
  const url = res.video?.url;
  const local = `public/renders/${s.id}.mp4`;
  const b = await fetch(url);
  writeFileSync(join(root, local), Buffer.from(await b.arrayBuffer()));
  log({ts: new Date().toISOString(), ...s.logBase, status: 'OK', output_url: url, local,
    wall_s: Math.round((Date.now() - s.t0) / 1000)});
  console.log(`\n${s.id} → ${local} (${Math.round((Date.now() - s.t0) / 1000)}s wall, ~$${s.logBase.est_cost_usd.toFixed(2)})`);
}
console.log('render batch done.');
