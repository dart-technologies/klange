// KLÄNGE v7 — act-by-act verified cut. Act 1 locked per EP calls (D1–D4):
// D1 museum-wall prelude (Comp 8 immersive, trad caption, NO artist name until the tribute) ·
// D2(b) the unbroken chain: music → forms → HIS CANVAS (S3c composes into Impression III;
//   Act 1 morphs INTO stillness = how he experienced it; Acts 2–5 morph OUT of stillness =
//   the posthumous interpretation Kling brings to life) ·
// D3 Monet dwell 17.5–23 (slow-mo head), the refusal rides the climb 23–26.5 ·
// D4 two VO lines only — every word symbolic, tied to picture + score.
// THE TROUGH: 124.000–126.500. Attack of gold: 9.000.

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const DURATION_S = 180;
export const sec = (s: number) => Math.round(s * FPS);

export type Clip = {kind: 'clip'; id: string; src: string; from: number; to: number;
  srcIn?: number; srcDur?: number; zoom?: number; shiftX?: number; xfIn?: number;
  rate?: number;                               // fixed playbackRate override — source may exhaust early and FREEZE on its last frame
  build?: {dwell: number; rate0: number};      // C1 time-remap: rate0 through the dwell, then smooth quadratic acceleration
  glide?: {from: number; to: number};          // rate decays linearly to ZERO between these slot-times — motion GLIDES into stillness
  label?: string; labelAt?: number;            // museum caption on a clip; labelAt = slot-sec it appears (default: after glide / 55% in)
  flip?: boolean;                              // mirror horizontally (motion-direction consistency)
  unzoom?: number;                             // counter-scale 1 -> unzoom across the slot (cancels baked FLF scale drift)
  easeIn?: number};                            // seconds of C1 ease-in from ~0.3× to full rate (subtle bezier start from a still)
export type Exhibit = {kind: 'exhibit'; id: string; src: string; from: number; to: number;
  flat?: boolean;                              // draw the src 1:1 full-frame (a BAKED composite frame) — no 105% overscan, no extra vignette
  move?: {push?: number; driftX?: number}; label?: string; labelOut?: number; xfIn?: number;  // labelOut = local sec by which the caption is fully gone
  desat?: number;                              // grayscale ramp 0 → desat across the slot
  xfOut?: number;                              // slow fade to black over the slot's final seconds (the abyss)
  zoomFrom?: {scale: number; x: string; y: string; dur: number};  // one-shot reveal (legacy)
  boxZoom?: {x0: number; y0: number; x1: number; y1: number; sw: number; sh: number; dur: number}}; // EXACT-RECT reveal: from a source-pixel box to full cover
export type Black = {kind: 'black'; id: string; from: number; to: number};

export const PICTURE: (Clip | Exhibit | Black)[] = [
  // PRELUDE 0–9 — Comp 8 as the altar above the hook line (Film.tsx HookCard)
  {kind: 'black', id: 'P0', from: 0, to: 9},
  // ACT 1 · THE LEAP
  {kind: 'clip', id: 'S1', src: 'renders/S1.mp4', from: 9, to: 17.5, srcIn: 1.5, srcDur: 8.5, xfIn: 1.5}, // bell FADES from black with the string shimmer (L4)
  // D3+r12 — ONE continuous speed curve to the FULL melt (source 10 = S2B = the bridge's seed),
  // then the gold RUNS OFF onto the palette (S2X, Kling v3) landing keyframe-true on S3a's head
  {kind: 'clip', id: 'S2', src: 'renders/S2.mp4', from: 17.5, to: 26.6, srcIn: 0, srcDur: 10,
    build: {dwell: 3.5, rate0: 0.22}},
  {kind: 'clip', id: 'S2X', src: 'renders/S2X3.mp4', from: 25.8, to: 29.55, srcIn: 0, srcDur: 5.9, rate: 1.686, xfIn: 0.8}, // TRUE start (S2B); blend full exactly at S2.to; exhausts 29.3 near its S3A end
  {kind: 'clip', id: 'S3a', src: 'renders/S3-1v7.mp4', from: 28.7, to: 35.4, srcIn: 0, srcDur: 5.3, rate: 0.791, xfIn: 0.8}, // r20d ROOT FIX (EP-diagnosed): S3M2 end-keyframe held TWO crossed brushes — every roll toward it doubled. v7 targets repaired S3M3; full-res gated ONE brush at 3.6/4.2/4.75/5.2
  {kind: 'clip', id: 'S3b', src: 'renders/S3-2v3.mp4', from: 34.0, to: 40.8, srcIn: 5.4, srcDur: 4.68, xfIn: 1.4}, // r19 COMPOSITE ONE-BRUSH LAW: v4 doubled from src~1.6 (sheet); v3 entered at 4.6 = zero brushes; 0.806x void arc, apex inside
  // D2(b)+r12 — S3c composes INTO Impression III and GLIDES to stillness. NO second image:
  // the composed arrival IS the exhibit (the scan dissolve could never be invisible — EP ×4).
  // The label lands on the settled paint.
  {kind: 'clip', id: 'S3c', src: 'renders/S3c.mp4', from: 39.65, to: 46.8, srcIn: 2.5, srcDur: 7.58,
    xfIn: 0.8, rate: 1.896, glide: {from: 3.0, to: 5.0}, label: 'Impression III (Concert) · 1911', labelAt: 4.95}, // enters ON the collapse (39.653); settles 44.56; label 44.6→46.6
  // ACT 2 · THE STRUGGLE (D5–D7 verified) — the book almost nobody bought, then the study, then it LIVES
  {kind: 'clip', id: 'S6', src: 'renders/S6v3.mp4', from: 45.9, to: 54.2, srcIn: 0, srcDur: 10.0, xfIn: 0.9, rate: 1.408}, // r15: v3 bloom fills the ENTIRE page (no strip), arrives ON the real cell crop; frozen 53.0+ (nib law obsolete — no pen in this render)
  // r13 — the KLING MORPH does the reveal: the book's bloomed circle multiplies into the twelve
  // (S6X, keyframe-true from S6's frozen end, arriving on the real study scan). Take TBD (a/b).
  // r17 DEFINITIVE (0:53): no generated pull-back — the REAL SCAN zooms out deterministically
  // from exactly the crop S6 arrived on (same pixels, slow-start bezier, ends full-frame)
  {kind: 'exhibit', id: 'EX-w370', src: 'plates/work-370-color-study.jpg', from: 53.3, to: 58.6, xfIn: 0.7,
    boxZoom: {x0: 419, y0: 916, x1: 838, y1: 1152, sw: 1700, sh: 1262, dur: 3.8}}, // r18: EXACT-RECT zoom — starts pixel-true on the crop the bloom arrived on (PSNR-gated)
  // D6+r10 — THE KEY EFFECT gets its airtime: the lift slowed to 0.919 (clap 67.03 still lands
  // exactly on the settled hover at source 9.03), then LIFT2 — the cells BOB to the ostinato
  {kind: 'clip', id: 'LIFT370', src: 'renders/LIFT370.mp4', from: 57.2, to: 68.8, srcIn: 0, srcDur: 10.08, xfIn: 0.8, rate: 0.9186,
    label: 'Color Study: Squares with Concentric Circles · 1913', labelAt: 0.9}, // r15: source-0 entry = the scan EXACTLY (no zoom jump); the stillness is scored — first paint-note 60.46 as the first cell stirs; clap 67.03 = source 9.03
  {kind: 'clip', id: 'LIFT2', src: 'renders/LIFT2.mp4', from: 68.0, to: 74.07, srcIn: 0.3, srcDur: 6.07, xfIn: 0.8}, // hover-bob continuation, keyframe-true from the settle
  // ACT 3 · THE BAUHAUS — the loom GLIDES still, then S5X (Kling v3): the weave itself MORPHS
  // into the real Yellow-Red-Blue — anchored into the work naturally, not crossfaded (EP 1:18)
  // r19 (EP 1:17): the loom phase is CUT — Act 3 opens on the beat with the threads ALREADY
  // vertical (Y|R|B), pouring straight down into their own shapes at natural speed
  {kind: 'clip', id: 'S5Xb', src: 'renders/S5Xb.mp4', from: 74.07, to: 81.5, srcIn: 0, srcDur: 6.04,
    rate: 1.079, glide: {from: 4.8, to: 6.4}, label: 'Yellow-Red-Blue · 1925', labelAt: 5.2}, // settle 80.5, frozen -> WINTR
  // r14 WINTER (EP 1:28): frost creeps over the scan as the color drains — crystalline sizzle,
  // no camera motion, keyframe-true (scan → its own greyscale)
  {kind: 'clip', id: 'WINTR', src: 'renders/WINTR2.mp4', from: 81.2, to: 90.3, srcIn: 0, srcDur: 8, rate: 1.063, easeIn: 2.0}, // r16: frost FERNS (no snowfall), wakes from the scan
  {kind: 'exhibit', id: 'EX-w381', src: 'plates/library/w381.jpg', from: 89.0, to: 98.2, xfIn: 1.2,
    label: 'Development in Brown · 1933', labelOut: 3.0}, // caption gone by abs 92.0 — BrownDoors covers the FULL frame from its mount; EX-C1 dissolves over the shut doors
  // r19 — THE DOORS ARE DETERMINISTIC: slices of w381's own brown planes slide shut in
  // Remotion (BrownDoors, 92.5–97.5). No morph, no zoom, no geometry to fight.
  // ACT 4 · EXILE — EP r10 resequence: brown → the BURNED EVIDENCE in grey (Compositions I–III,
  // surviving photographs, under "the war burned…") → color WAITS for "Exiled to Paris" →
  // the relentless recolored montage → the last watercolour evaporates → the black-ground
  // Composition X slowly fades into the abyss silence
  // The one photograph good enough to survive shows for all three — its solitude IS the evidence.
  // (Comp I, destroyed in the Oct 1944 Brunswick raid; 1912 exhibition-catalog photo, PD-verified.)
  // r20f — the SHUT composite is BAKED (painting + closed doors as ONE flat layer, L9):
  // the live leaves unmount at 97.5 under this identical still, and EX-C1 dissolves over
  // it — sides and doors fade TOGETHER (EP note).
  {kind: 'exhibit', id: 'EX-SHUT', src: 'frames/SHUTDOORS.png', from: 97.5, to: 98.45},
  {kind: 'exhibit', id: 'EX-C1', src: 'plates/library/comp1-1910.jpg', from: 97.5, to: 105.8, xfIn: 0.9,
    move: {push: 1.5}, label: 'Composition I · 1910 — destroyed'}, // "Exiled to Paris" lands HERE; underlaps M1's blend (Composer #17a)
  // …then the RELENTLESS triptych enters ON "he did not stop" (~105.3)
  {kind: 'clip', id: 'M1', src: 'renders/M1B.mp4', from: 105.3, to: 107.5, srcIn: 1.6, srcDur: 2.2, xfIn: 0.4,
    rate: 1.316, easeIn: 0.9, label: 'Composition IX · 1936', labelAt: 0.3}, // WAKE — the triptych breathes awake
  {kind: 'clip', id: 'M2', src: 'renders/M2B.mp4', from: 107.0, to: 109.2, srcIn: 1.6, srcDur: 2.2, xfIn: 0.4,
    rate: 1.316, easeIn: 0.9, label: 'Dominant Curve · 1936', labelAt: 0.3},
  {kind: 'clip', id: 'M3', src: 'renders/M3B.mp4', from: 108.7, to: 111.8, srcIn: 1.4, srcDur: 2.6, xfIn: 0.4,
    rate: 1.255, easeIn: 0.9, label: 'Tempered Élan · 1944', labelAt: 0.3}, // r17: one extra breath before the page empties (review P1)
  // the page whitens, settles, and the BAKED still carries it under the death dissolve (L9)
  {kind: 'clip', id: 'S8', src: 'renders/S8.mp4', from: 110.9, to: 115.4, srcIn: 0, srcDur: 4.6, xfIn: 0.8,
    rate: 1.608, easeIn: 1.6, glide: {from: 3.2, to: 4.4}, zoom: 1.16, shiftX: -80,
    label: 'Last Watercolour · 1944', labelAt: 0.8}, // wake → cruise → settle 115.3
  {kind: 'exhibit', id: 'EX-PAGE', src: 'frames/S8END2.png', flat: true, from: 115.2, to: 117.4, xfIn: 0.2}, // r20k: BAKED FROM the exact composition (frame 3455) drawn 1:1 — the 1:55 overscan jump killed
  // r13 — the DEATH is a KLING morph (EP 2:03): the actual shapes sink into the black ground,
  // smallest first, ending on true black exactly at 124.000. Take TBD (a/b).
  {kind: 'clip', id: 'DETH', src: 'renders/DETH-a.mp4', from: 115.6, to: 124, srcIn: 0, srcDur: 8, xfIn: 1.5, rate: 1.107, easeIn: 2.0, zoom: 1.05}, // dissolves over the FROZEN white page; black exactly at 124 · r20k: 5% punch-in crops the source plate's top/UL margins out of the death void (DP find)
  // THE TROUGH
  {kind: 'black', id: 'TROUGH', from: 124, to: 126.5},
  // ACT 5 · THE PHOENIX (r11 — MILK THE COMEBACK) — slow emergence from pitch black (2.2s fade
  // with the returning trumpet), the color flood at natural speed; then the works LIVE with the
  // score drawing itself over them (SoundHalo — amplitude → Kandinsky circles)
  // r13 — the REBIRTH is a KLING morph too (EP 2:07): grey pieces assemble from black, slowly at
  // first (REBIR, ending keyframe-true on PHXA = PHX's head), then the color floods. Take TBD.
  {kind: 'clip', id: 'REBIR', src: 'renders/REBIR-b.mp4', from: 126.8, to: 131.1, srcIn: 0, srcDur: 6, rate: 1.395}, // r17: +0.3s of pure black after the trumpet — SOUND FIRST, his lived order; moving under PHX's blend
  {kind: 'clip', id: 'PHX', src: 'renders/PHX.mp4', from: 130.4, to: 137.6, srcIn: 0.3, srcDur: 9.78, rate: 1.455, easeIn: 0.8, xfIn: 0.6,
    label: 'Composition VII · 1913', labelAt: 4.6}, // the flood; exhausts 137.59
  {kind: 'exhibit', id: 'EX-w049', src: 'plates/library/w049.jpg', from: 136.6, to: 139.6, xfIn: 1.0,
    label: 'Several Circles · 1926'},                                     // original first; label plateau 1.4s (DP #16)
  {kind: 'clip', id: 'LIVE49', src: 'renders/LIVE49.mp4', from: 138.4, to: 147.2, srcIn: 0, srcDur: 10.08, xfIn: 0.9, rate: 1.623, easeIn: 2.2}, // r16: subtler crawl (0.12x start); exhausts 145.9, frozen
  {kind: 'exhibit', id: 'EX-w055', src: 'plates/library/w055.jpg', from: 146.2, to: 149.2, xfIn: 0.9,
    label: 'Sky Blue, 1940 · occupied France'},
  {kind: 'clip', id: 'LIVE55', src: 'renders/LIVE55v3.mp4', from: 148.2, to: 156.6, srcIn: 0, srcDur: 10.08, xfIn: 0.9, rate: 1.650, easeIn: 2.2}, // r16: subtler crawl; exhausts 155.6, frozen
  // the ARC CLOSES: the study-cell becomes a slowly spinning record (the retired hinge render,
  // finally home) — the film opened on a painting; it closes on painting-becoming-sound
  {kind: 'clip', id: 'S10V', src: 'renders/S10.mp4', from: 155.6, to: 158.0, srcIn: 5.2, srcDur: 3.58, xfIn: 1.0, rate: 1.081, easeIn: 1.0}, // r20b: ends ON the chord attack (158.00) — HARD CUT to the credited record; never two band-sets blended (EP 2:38)
  // CLOSE 158–180 — Film.tsx CloseWall v3 (portrait · name · spinning disc · credit roll · black)
];
// DEATH and REBIRTH are now Kling renders in PICTURE (DETH / REBIR) — no Remotion overlays.

export const CLOSE = {from: 158, to: 180};
export const SILENCE = {start: 124, end: 126.5};
export const HOOK = {text: 'The man who heard color.', start: 1.4, end: 8.2};
export const TITLE = {text: 'KLÄNGE', start: 46.6, end: 50.1}; // lands ON the real book (book now enters 46.5)

// ——— SOUND — Composer's file-times transposed to v6 (attack 3.947 → 9.000) ———
export const STEMS = {
  wagner: {file: 'audio/act1-lohengrin-cue.mp3', from: 5.053, dur: 48.5}, // full envelope fade 46→48.5 (−38dB tail was hard-cut at 44.4)
  mvt2: {file: 'audio/mvt2.mp3', from: 40.86, dur: 38},        // accent 5.54→46.40 ink-strike · clap 26.17→67.03 = S13c settle ✓
  mvt3: {file: 'audio/mvt3.mp3', from: 88.0, dur: 36},          // organ crest→S8; dies INTO the trough at 124.000
  mvt4a: {file: 'audio/mvt4.mp3', from: 126.5, srcIn: 1.0, dur: 27.5, fadeOutAt: 26, fadeOutDur: 1.5},
  mvt4b: {file: 'audio/mvt4.mp3', from: 154.01, srcIn: 53.6, dur: 18.4, fadeInDur: 0.75}, // chord attack → 158.00 (the close cut)
};
export const wagnerVolume = (tFileSec: number): number => {
  if (tFileSec < 2) return (tFileSec / 2) * 0.7;
  if (tFileSec < 24.5) return 0.7 + ((tFileSec - 2) / 22.5) * 0.2;
  if (tFileSec < 25.5) return 0.9 + (tFileSec - 24.5) * 0.1; // ramped — the 0.9→1.0 step was a pop (DP #22)
  if (tFileSec < 34.6) return 1.0;
  if (tFileSec < 36.5) return 1.0 - ((tFileSec - 34.6) / 1.9) * 0.45;
  if (tFileSec < 46) return 0.55;
  if (tFileSec < 48.5) return 0.55 * (1 - (tFileSec - 46) / 2.5);
  return 0;
};

const BEAT = 0.5445, MVT2_T0 = 40.86;
const gridTimes = (t0: number, t1: number) => {
  const out: number[] = [];
  for (let n = 0; n < 200; n++) { const t = MVT2_T0 + n * BEAT; if (t >= t0 && t <= t1) out.push(Number(t.toFixed(3))); }
  return out;
};
export const SFX: {file: string; at: number; volume: number}[] = [
  {file: 'sfx/surface-crackle.mp3', at: 0.1, volume: 0.3},               // pure texture — no duh-dum
  {file: 'sfx/trumpet-return.mp3', at: 17.35, volume: 0.5},              // the MOTIF: first heard at the Monet epiphany — returns at 126.5 as the phoenix
  // Jan 2 1911: Schoenberg's Op. 11 → he went home and painted Impression III — the yellow flood
  // IS the piano's sound. As the forms compose into the painting, its own concert surfaces.
  {file: 'sfx/piano-op11.mp3', at: 40.6, volume: 0.5},
  {file: 'sfx/ink-strike.mp3', at: 46.35, volume: 0.8},
  // SYNESTHESIA (eleven_v3 SFX): the twelve cells are twelve PITCHED paint-notes — a rising
  // four-step arpeggio on the beat grid (C·E·G·C'), each cell a note; last note 0.58s before the clap
  ...gridTimes(60.2, 66.6).map((t, i) => ({file: `sfx/paint-note-${Math.min(4, Math.floor(i / 3) + 1)}.mp3`, at: t, volume: 0.5})),
  ...gridTimes(74.3, 80.9).map((t, i, a) => ({file: 'sfx/loom-clack.mp3', at: t,
    volume: Math.max(0.05, 0.4 - Math.max(0, i - (a.length - 8)) * 0.05)})), // dies 0.10→0.05 as the weave dissolves (Composer #15)
  // THE BEAT THAT NEVER COMES ≈81.16 — the drain begins in its silence
  {file: 'sfx/smoke-hiss.mp3', at: 81.2, volume: 0.26},
  {file: 'sfx/trumpet-return.mp3', at: 126.5, volume: 1.0},
  // the BOOKEND (Composer #20): the runout groove — the opening crackle returns fainter under the
  // music's last beat and dies exactly as the disc stops (pre-faded 4.8s copy, ends 177.0)
  {file: 'sfx/crackle-runout.mp3', at: 170.0, volume: 0.22}, // dies at 174.8 — the record stops at the dissolve (~170)
];

// VO v6 — placed by MEASURED durations, every gap ≥0.8s (the overlap fix)
// P0 6.13 · L1 2.18 · L2 3.76 · L3 3.39 · L4 3.34 · L5 ~4.6 · Lwar 5.67 · L6 2.65 · L7 2.37 · S13 5.88
export const VO: {file: string; at: number}[] = [
  {file: 'vo/P0.mp3', at: 12.5},    // ends 17.61 — "sees color" lands ON the Monet reveal (end-anchored)
  {file: 'vo/L1.mp3', at: 20.5},    // ends 22.68 — IN the dwell's stillness: the decision lands, THEN the world melts; the whole climb runs unducked
  {file: 'vo/L2.mp3', at: 46.6},    // ends 50.36 — "A book of sounds — Klänge" ON the book + title
  {file: 'vo/L3.mp3', at: 54.2},    // ends 57.59 — over the ORIGINAL study exhibit
  {file: 'vo/L4.mp3', at: 74.5},    // ends 77.84 — over the compressed loom (the lift owns 57.2–74.07)
  {file: 'vo/L5.mp3', at: 90.2},    // ends ~94.8 — "Brown uniforms closed the school" AS the browns close
  {file: 'vo/Lwar.mp3', at: 96.8},  // ends 102.47 — no collision (L6 at 103.4)
  {file: 'vo/L6.mp3', at: 104.1},   // ends 106.75 — a breath after the grey evidence; color arrives ON the line
  {file: 'vo/L7.mp3', at: 118.0},   // ends 121.52 — eleven_v3: "He died [pause] in 1944." — the grave pause as the shapes sink
  {file: 'vo/S13.mp3', at: 139.5},  // ends 145.38 — "the world can finally hear" AS the circles visibly dance to the score
];

// Stem ducking under VO — RAMPED (the 0:30/1:12 fix: the old switch stepped volume instantly).
// Attack 0.3s down to 0.45, release 0.7s back to 1.0 — broadcast-style sidechain feel.
const VO_DURS: Record<string, number> = {P0: 5.11, L1: 2.18, L2: 3.76, L3: 3.39, L4: 3.34, L5: 4.6, Lwar: 5.67, L6: 2.65, L7: 3.52, S13: 4.80}; // P0 regen · L7/S13 on eleven_v3 · S13 r20e line ("…echoes of.", 4.80s)
const ATTACK = 0.3, RELEASE = 0.7, FLOOR = 0.45;
export const duck = (absSec: number): number => {
  let g = 1;
  for (const v of VO) {
    const d = VO_DURS[v.file.replace('vo/', '').replace('.mp3', '')] ?? 4;
    const start = v.at - 0.15, end = v.at + d + 0.2;
    let gv = 1;
    if (absSec >= start && absSec <= end) {
      gv = absSec < start + ATTACK ? 1 - ((absSec - start) / ATTACK) * (1 - FLOOR) : FLOOR;
    } else if (absSec > end && absSec < end + RELEASE) {
      gv = FLOOR + ((absSec - end) / RELEASE) * (1 - FLOOR);
    }
    g = Math.min(g, gv);
  }
  return g;
};
