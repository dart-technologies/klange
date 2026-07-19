import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, Video, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import {CLOSE, FPS, HOOK, PICTURE, SFX, STEMS, TITLE, VO, duck, sec, wagnerVolume} from './timeline';
import type {Clip, Exhibit} from './timeline';
import manifest from './manifest.json';

const has = (f: string) => (manifest as {files: string[]}).files.includes(f);
const futura = 'Futura, "Century Gothic", sans-serif';
const VIGNETTE = 'radial-gradient(ellipse 72% 62% at 50% 46%, transparent 58%, rgba(0,0,0,0.55) 100%)';
const ease = Easing.bezier(0.33, 0, 0.2, 1);

const ClipView: React.FC<{c: Clip}> = ({c}) => {
  const f = useCurrentFrame();
  const slot = c.to - c.from;
  const srcDur = c.srcDur ?? 10;
  // xfIn + an overlapping `from` = true crossfade: this clip fades in OVER the still-playing previous layer
  const xf = c.xfIn ? interpolate(f, [0, sec(c.xfIn)], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  const uz = c.unzoom ? interpolate(f, [0, sec(slot)], [1, c.unzoom], {extrapolateRight: 'clamp'}) : 1;
  const style = {width: '100%', height: '100%', objectFit: 'cover' as const,
    transform: `scale(${(c.flip ? -1 : 1) * (c.zoom ?? 1) * uz}, ${(c.zoom ?? 1) * uz}) translateX(${(c.flip ? -1 : 1) * (c.shiftX ?? 0)}px)`};
  // museum caption on a clip — appears once the motion has settled (or at labelAt).
  // Ramp is FORCED monotonic (the draft-5 interpolate-crash class).
  const l1 = sec(c.labelAt ?? (c.glide ? c.glide.to + 0.15 : slot * 0.55));
  const l2 = l1 + 15;
  const l3 = Math.max(l2 + 1, sec(slot) - 27);
  const l4 = Math.max(l3 + 1, sec(slot) - 6);
  const labelEl = c.label ? (
    <div style={{position: 'absolute', left: 64, bottom: 46, fontFamily: futura, fontSize: 21,
      letterSpacing: '0.18em', color: '#cfccc4', textTransform: 'uppercase' as const,
      opacity: interpolate(f, [l1, l2, l3, l4], [0, 0.85, 0.85, 0]),
      background: 'rgba(10,8,6,0.45)', padding: '7px 14px 8px', borderRadius: 3,
      textShadow: '0 1px 12px rgba(0,0,0,0.95)'}}>
      {c.label}
    </div>
  ) : null;
  if (c.build || c.glide || c.easeIn) {
    // Freeze-based time-remap — THE WAKE SYSTEM (crawl → walk → run):
    // easeIn: 0.12× → full rate over e seconds (C1 cubic) — every clip that begins from a still
    // wakes through this curve. glide: rate → 0 (motion settles). Composable: wake + cruise + settle.
    // build: legacy dwell→acceleration (S2's melt).
    const u = f / FPS;
    let t = 0;
    if (c.build) {
      const {dwell, rate0} = c.build;
      const b = (srcDur - rate0 * slot) / ((slot - dwell) ** 2);
      t = u <= dwell ? rate0 * u : rate0 * u + b * (u - dwell) ** 2;
    } else {
      const r = c.rate ?? 1;
      const e = c.easeIn ?? 0;
      const easeEnd = r * 0.4133 * e;
      const gf = c.glide ? c.glide.from : Infinity;
      const gt = c.glide ? c.glide.to : Infinity;
      if (e > 0 && u <= e) t = r * (0.12 * u + (0.88 * u ** 3) / (3 * e * e));
      else if (u <= gf) t = easeEnd + r * (u - e);
      else if (u <= gt) { const w = u - gf; t = easeEnd + r * (gf - e) + r * w - (r * w * w) / (2 * (gt - gf)); }
      else t = easeEnd + r * (gf - e) + (r * (gt - gf)) / 2;
    }
    return (
      <AbsoluteFill style={{backgroundColor: '#050505', opacity: xf}}>
        <Freeze frame={Math.round(((c.srcIn ?? 0) + Math.min(t, srcDur)) * 30)}>
          <Video src={staticFile(c.src)} muted playbackRate={1} style={style} />
        </Freeze>
        <AbsoluteFill style={{background: VIGNETTE}} />
        {labelEl}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{backgroundColor: '#050505', opacity: xf}}>
      <Video src={staticFile(c.src)} muted playbackRate={c.rate ?? srcDur / slot}
        startFrom={Math.round((c.srcIn ?? 0) * 30)}
        style={style} />
      <AbsoluteFill style={{background: VIGNETTE}} />
      {labelEl}
    </AbsoluteFill>
  );
};

const ExhibitView: React.FC<{e: Exhibit}> = ({e}) => {
  const f = useCurrentFrame();
  const dur = sec(e.to - e.from);
  const t = interpolate(f, [0, dur], [0, 1], {easing: ease});
  const xf = e.xfIn ? interpolate(f, [0, sec(e.xfIn)], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  const xo = e.xfOut ? interpolate(f, [dur - sec(e.xfOut), dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const la = Math.min(12, Math.floor(dur * 0.2));
  const lb = Math.max(la + 1, Math.min(30, Math.floor(dur * 0.45)));
  // labelOut: seconds (local) at which the caption must be fully gone — e.g. before an
  // overlay Sequence (BrownDoors) starts sliding planes that would slice it mid-word.
  const ld = e.labelOut ? Math.max(lb + 16, sec(e.labelOut)) : Math.max(Math.max(lb + 1, dur - 18) + 1, dur - 4);
  const lc = Math.max(lb + 1, ld - 15);
  // zoomFrom: the ONE-SHOT reveal — start scaled into a detail, ease out to the whole work
  const zf = e.zoomFrom
    ? interpolate(f, [0, sec(e.zoomFrom.dur)], [e.zoomFrom.scale, 1],
        {easing: Easing.bezier(0.6, 0, 0.22, 1), extrapolateRight: 'clamp'})  // slow-start — wakes, then reveals
    : null;
  if (e.boxZoom) {
    const bz = e.boxZoom;
    const tt = interpolate(f, [0, sec(bz.dur)], [0, 1],
      {easing: Easing.bezier(0.55, 0, 0.22, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const cs = Math.max(1920 / bz.sw, 1080 / bz.sh);
    const cw = 1920 / cs, ch = 1080 / cs;
    const cov = {x: (bz.sw - cw) / 2, y: (bz.sh - ch) / 2, w: cw, h: ch};
    const box = {x: bz.x0, y: bz.y0, w: bz.x1 - bz.x0, h: bz.y1 - bz.y0};
    const rx = box.x + (cov.x - box.x) * tt, ry = box.y + (cov.y - box.y) * tt;
    const rw = box.w + (cov.w - box.w) * tt;
    const sc = 1920 / rw;
    return (
      <AbsoluteFill style={{backgroundColor: '#050505', opacity: xf * xo, overflow: 'hidden'}}>
        <Img src={staticFile(e.src)}
          style={{position: 'absolute', left: -rx * sc, top: -ry * sc, width: bz.sw * sc, height: 'auto'}} />
        <AbsoluteFill style={{background: VIGNETTE}} />
        {e.label && (
          <div style={{position: 'absolute', left: 64, bottom: 46, fontFamily: futura, fontSize: 21,
            letterSpacing: '0.18em', color: '#cfccc4', textTransform: 'uppercase',
            opacity: interpolate(f, [la, lb, lc, ld], [0, 0.85, 0.85, 0]),
            background: 'rgba(10,8,6,0.45)', padding: '7px 14px 8px', borderRadius: 3,
            textShadow: '0 1px 12px rgba(0,0,0,0.95)'}}>
            {e.label}
          </div>
        )}
      </AbsoluteFill>
    );
  }
  const push = zf ?? (1 + ((e.move?.push ?? 0) / 100) * t);
  const drift = zf !== null ? 0 : ((e.move?.driftX ?? 0) / 100) * t * 1920;
  if (e.flat) {
    // a BAKED composite frame: pixel-1:1, no overscan, no second vignette — the swap
    // under a crossfade must be geometrically invisible (the 1:55 page-jump class)
    return (
      <AbsoluteFill style={{backgroundColor: '#050505', opacity: xf * xo}}>
        <Img src={staticFile(e.src)} style={{width: '100%', height: '100%'}} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{backgroundColor: '#050505', opacity: xf * xo}}>
      <Img src={staticFile(e.src)}
        style={{width: '105%', height: '105%', objectFit: 'cover', marginLeft: '-2.5%', marginTop: '-2.5%',
          transform: `scale(${push}) translateX(${drift}px)`,
          transformOrigin: e.zoomFrom ? `${e.zoomFrom.x} ${e.zoomFrom.y}` : 'center center',
          filter: e.desat ? `grayscale(${t * e.desat})` : undefined}} />
      <AbsoluteFill style={{background: VIGNETTE}} />
      {e.label && (
        <div style={{position: 'absolute', left: 64, bottom: 46, fontFamily: futura, fontSize: 21,
          letterSpacing: '0.18em', color: '#cfccc4', textTransform: 'uppercase',
          opacity: interpolate(f, [la, lb, lc, ld], [0, 0.85, 0.85, 0]),
          background: 'rgba(10,8,6,0.45)', padding: '7px 14px 8px', borderRadius: 3,
          textShadow: '0 1px 12px rgba(0,0,0,0.95)'}}>
          {e.label}
        </div>
      )}
    </AbsoluteFill>
  );
};

// PRELUDE (D1, EP-verified) — a MUSEUM WALL: Composition 8 large + immersive, float frame,
// spotlight pool, traditional wall label — with the artist line deliberately absent.
// The viewer instantly knows a painter's story is coming; the name waits for the tribute.
const HookCard: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [sec(HOOK.start), sec(HOOK.start) + 30, sec(HOOK.end) - 22, sec(HOOK.end)], [0, 1, 1, 0]);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{opacity: o, backgroundColor: '#141216'}}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 46% 44% at 50% 42%, rgba(236,229,214,0.10), transparent 70%)'}} />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div style={{width: 'fit-content'}}>
              <Img src={staticFile('plates/library/w050.jpg')}
                style={{height: 700, display: 'block',
                  border: '16px solid #0c0b0d', outline: '1px solid rgba(236,233,226,0.22)',
                  boxShadow: '0 24px 95px rgba(0,0,0,0.95), 0 4px 24px rgba(0,0,0,0.8)'}} />
            </div>
            <div style={{fontFamily: futura, fontSize: 45, fontWeight: 500, letterSpacing: '0.14em', color: '#ece9e2', marginTop: 56}}>
              The man who heard color.
            </div>
          </div>
        </AbsoluteFill>
        <AbsoluteFill style={{background: VIGNETTE}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// CLOSE v4 (EP r12) — THE CREDITS ARE A VINYL RECORD: his portrait is the label, the credits
// ride the grooves on circular tracks, and the disc decelerates through three revolutions,
// stopping upright exactly as the credits end. Painting → hearing, closed.
// PRIMARY (title) ring vs SECONDARY credit rings — secondary leads with the tools (EP r13)
const RING1 = 'WASSILY KANDINSKY · DECEMBER 4 1866 · MOSCOW — DECEMBER 13 1944 · NEUILLY-SUR-SEINE';
const RING2 = 'MADE WITH FAL · KLING · REMOTION · ELEVENLABS — SYNESCINEMA 2026';
const RING3 = 'SEEDED BY PUBLIC-DOMAIN WORKS — KLÄNGE 1912 · COLOR STUDY 1913 · COMPOSITIONS I–X · YELLOW-RED-BLUE 1925 · SEVERAL CIRCLES 1926 · SKY BLUE 1940 · TEMPERED ÉLAN 1944 · AFTER WAGNER · AFTER SCHOENBERG · MONET 1891';
const CloseWall: React.FC = () => {
  const f = useCurrentFrame();
  const dur = sec(CLOSE.to - CLOSE.from); // 22s
  // r20b (EP 2:38) — the close ENTERS ON A HARD CUT at the mvt4b chord attack (158.00, L4:
  // accent-motivated): one record on screen at a time — never the inner+outer band blend.
  const o = 1;
  // r20c (EP: "veri if Kling able vs wasting credits") — VERDICT: Kling repaints ring text
  // every frame with no glyph persistence (pseudo-glyphs even at near-rest in BOTH credited
  // takes; only the FLF anchor frames are clean). So the disc is Kling (LABELSPIN-a — no baked
  // ring text, nothing to garble) and the credits ring is REMOTION, CAROUSELING: the exact
  // ering geometry of the rest still, its startOffset traveling with the spin — blurred and
  // dimmed at speed (honest slow-shutter smear), resolving to readable as the rotation dies,
  // parking at EXACT CREDFRAME3 registration at rest. Vector-crisp at every speed.
  // r20d (EP: "credits are currently 1 line at bottom vs on disk") — ALL credits live ON
  // THE DISC: RING1+RING2 on the outer band, RING3 as a second INNER printed ring (never a
  // screen-bottom line, never split across the thin label stripes). Both rings carousel
  // with the same angular travel (one rigid printed object), park at rest registration,
  // and the hold still (CREDFRAME4) bakes both. No footer, no scrim.
  // r20d render-hardening: the 4K <Video> stalled on browser seeks near its EOF (two
  // delayRender timeouts at frame ~5139, seek-to-frame.js). Fixes: 1080p working copy
  // (the comp is 1080p — 4K was pure decode burden), OffthreadVideo (server-side FFmpeg
  // frame extraction, no browser seeking), and full unmount once the still owns the frame.
  const SPIN = 'renders/LSA1080.mp4';      // 1080p re-encode of LABELSPIN-a (the clean-disc take)
  const STILL = 'frames/CREDFRAME4.png';   // LS-a rest + BOTH rings parked — rendered from this very composition
  const SPIN_RATE = 0.56;                  // 8.04s src @0.56 → video covers local 0→~13.9; disc visually rests ~12.9
  const oStill = interpolate(f, [sec(13.0), sec(13.5)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // ring carousel: ω0 spin (matches the disc's implied speed as smear), quadratic decel t1→T, ω=0 at T
  const T = 12.9, T1 = 8.5, W0 = 480;                     // deg/s
  const t = f / FPS;
  const tc = Math.min(t, T);
  const k = tc <= T1 ? 1 : ((T - tc) / (T - T1)) ** 2;    // ω/ω0: 1 at speed → 0 at rest
  const travel = W0 * Math.min(tc, T1) + (tc > T1 ? (W0 * (T - T1) / 3) * (1 - ((T - tc) / (T - T1)) ** 3) : 0);
  const travelTotal = W0 * (T1 + (T - T1) / 3);
  const off = ((25 + (travel - travelTotal) / 3.6) % 100 + 100) % 100;  // % along the ring paths; ends at 25 = rest registration
  // r20i (EP): the label is a TIGHT PORTRAIT FRAME sitting INSIDE the blue band (blue
  // visible all around). One compromise center between the photo (960,535) and the band
  // system (~962,560); both ink rings hug the portrait:
  const R1 = {cx: 961, cy: 550, rx: 382, ry: 313};   // outer ink ring — name/dates + made-with
  const R3 = {cx: 961, cy: 550, rx: 332, ry: 272};   // inner ink ring — the seeded-by line
  const ringOpacity = 0.62 + 0.38 * (1 - k) ** 2;         // the print asserts itself even at speed → full at rest
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: o}}>
        {oStill < 1 && <OffthreadVideo src={staticFile(SPIN)} muted startFrom={6} playbackRate={SPIN_RATE}
          style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
        {/* r20j (EP): THE PORTRAIT SPINS IN LOCKSTEP with the ink rings — the photo is
            re-rendered as our own layer rotating in DISC SPACE (unsquash → rotate →
            resquash about the label center, ratio 230/283), same θ(t) as the carousel,
            decelerating together and parking upright at exactly the baked orientation. */}
        <AbsoluteFill style={{opacity: 1 - oStill,
          transform: `scaleY(0.813) rotate(${(travel - travelTotal).toFixed(2)}deg) scaleY(1.23)`,
          transformOrigin: '960px 535px', filter: `blur(${(6 * k).toFixed(2)}px)`}}>
          <Img src={staticFile('frames/PORTRAIT.png')}
            style={{position: 'absolute', left: 674, top: 302, width: 572, height: 466}} />
        </AbsoluteFill>
        {/* r20h (EP): A PAPER RECORD LABEL — stop printing on colored grooves entirely.
            Matte warm-black paper from the portrait's measured photo edge (960,535,283x230)
            out over the thin rings and blue band; both credit rings print on clean paper
            (classic label anatomy: cream ink on dark paper, colored vinyl outside). The
            paper is rotationally uniform, so it sits statically over the SPINNING disc;
            the portrait shows through the hole. Beds/sheen-tamer/gap-fill: all obsolete. */}
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: 1 - oStill}}>
          <defs>
            <radialGradient id="paperGrad" gradientUnits="userSpaceOnUse" cx="960" cy="520" r="430">
              <stop offset="0%" stopColor="#1c1712" />
              <stop offset="70%" stopColor="#171310" />
              <stop offset="100%" stopColor="#100d0b" />
            </radialGradient>
            <radialGradient id="holeShadow">
              <stop offset="0%" stopColor="rgba(0,0,0,0.40)" />
              <stop offset="70%" stopColor="rgba(0,0,0,0.30)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          {/* label edge shadow — the paper reads PRESSED onto the vinyl */}
          <ellipse cx={961} cy={550} rx={428} ry={351} fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth={7} />
          <path fillRule="evenodd" fill="url(#paperGrad)" d={
            `M ${961 - 425} 550 A 425 348 0 1 1 ${961 + 425} 550 A 425 348 0 1 1 ${961 - 425.01} 550 Z ` +
            `M ${960 - 280} 535 A 280 229 0 1 1 ${960 + 280} 535 A 280 229 0 1 1 ${960 - 280.01} 535 Z`} />
          <ellipse cx={960} cy={535} rx={283} ry={232} fill="none" stroke="rgba(232,223,204,0.45)" strokeWidth={1.5} />
          <ellipse cx={961} cy={550} rx={413} ry={338} fill="none" stroke="rgba(232,223,204,0.28)" strokeWidth={2} />
          {/* r20k (both crews): the SPINDLE HOLE — the baked mottled void (read as a wound on
              the hero freeze) is inpainted out of the portrait; this clean MECHANICAL punched
              hole sits at the true disc axis, outside the rotating layer (the axis never turns). */}
          <ellipse cx={960} cy={535} rx={34} ry={28} fill="url(#holeShadow)" />
          <ellipse cx={960} cy={535} rx={25.5} ry={21} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={2} />
          <ellipse cx={960} cy={535} rx={24} ry={19.5} fill="#070606" />
          <path d={`M ${960 - 21} 538 A 21 16.5 0 0 0 ${960 + 21} 538`} fill="none" stroke="rgba(255,248,235,0.20)" strokeWidth={1.5} />
        </svg>
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: (1 - oStill) * ringOpacity,
          filter: `blur(${(6 * k).toFixed(2)}px)`}}>
          <defs>
            <path id="cring" fill="none"
              d={`M ${R1.cx - R1.rx} ${R1.cy} A ${R1.rx} ${R1.ry} 0 1 1 ${R1.cx + R1.rx} ${R1.cy} A ${R1.rx} ${R1.ry} 0 1 1 ${R1.cx - R1.rx - 0.01} ${R1.cy}`} />
            <path id="cring3" fill="none"
              d={`M ${R3.cx - R3.rx} ${R3.cy} A ${R3.rx} ${R3.ry} 0 1 1 ${R3.cx + R3.rx} ${R3.cy} A ${R3.rx} ${R3.ry} 0 1 1 ${R3.cx - R3.rx - 0.01} ${R3.cy}`} />
          </defs>
          {/* r20i ring swap: the LONG seeded-by line rides the OUTER ring (it fits there);
              name/dates + made-with hug the portrait on the inner ring */}
          <text fontFamily="Futura, Century Gothic, sans-serif" fontSize={12.5} fill="#cfc6b2" fontWeight={600} letterSpacing="0.1em">
            <textPath href="#cring" startOffset={`${off.toFixed(3)}%`}>{RING3}</textPath>
            <textPath href="#cring" startOffset={`${(off - 100).toFixed(3)}%`}>{RING3}</textPath>
          </text>
          <text fontFamily="Futura, Century Gothic, sans-serif" fontSize={14} fill="#eadfc5" fontWeight={600} letterSpacing="0.12em">
            <textPath href="#cring3" startOffset={`${off.toFixed(3)}%`}>{RING1 + ' · ' + RING2}</textPath>
            <textPath href="#cring3" startOffset={`${(off - 100).toFixed(3)}%`}>{RING1 + ' · ' + RING2}</textPath>
          </text>
        </svg>
        <Img src={staticFile(STILL)}
          style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: oStill}} />
      </AbsoluteFill>
      <AbsoluteFill style={{backgroundColor: '#000',
        opacity: interpolate(f, [dur - 54, dur - 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
    </AbsoluteFill>
  );
};

// r19 — THE DOORS ARE DETERMINISTIC (EP 1:34): two slices of w381's own brown planes slide
// shut over the static exhibit. Pure Remotion: no morph, no zoom, nothing to fight.
const DOORS = {start: 92.0, end: 97.5};  // r20f: ends AT the shut instant — EX-SHUT (the baked composite) carries the frame from 97.5
const BrownDoors: React.FC = () => {
  // r20 (EP 1:35): the painting's OWN flanking planes converge to close its central gap —
  // the doors already exist; nothing flies in. Slices start at their true positions (seamless).
  const f = useCurrentFrame();
  const p = interpolate(f, [sec(0.5), sec(5.5)], [0, 1],
    {easing: Easing.bezier(0.42, 0, 0.22, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // r20e (EP 1:37): THE PAINTING STAYS IN PLACE. Nothing of the artwork moves or vacates —
  // no backdrop reveals, no displaced flanks. Two DOOR LEAVES (mirrored slices of the very
  // planes flanking the gap — each leaf is its plane FOLDING over the light, content
  // continuous at the fold line) emerge french-door style from the gap's edges inside a
  // clipped window [772..998] and meet at its center. The painting beneath is untouched;
  // the only visible event is the bright spine being swallowed from both sides.
  // r20f: the leaves unmount at 97.5 under the pixel-identical BAKED shut still (EX-SHUT),
  // and EX-C1 dissolves over THAT single flat layer — painting and doors fade as ONE
  // surface (EP: "should be fade out together"). No separate leaf fade exists anymore.
  const sh = Math.min(1, p * 4);  // leading-edge shadows fade IN with motion
  // r20g VFX: micro motion-blur follows leaf velocity (softens pixel-stepping), and the
  // LIGHT DIES in the narrowing gap (a deepening shade over the still-open sliver) so the
  // final meeting is a fade of light, not a hard pixel event.
  const pPrev = interpolate(f - 1, [sec(0.5), sec(5.5)], [0, 1],
    {easing: Easing.bezier(0.42, 0, 0.22, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const velBlur = Math.min(1.1, (p - pPrev) * 235 * 0.7);
  const leaf = (src: string, left: number, dir: 1 | -1) => (
    <div style={{position: 'absolute', top: 0, left, width: 235, height: 1080, filter: `blur(${velBlur.toFixed(2)}px)`}}>
      <Img src={staticFile(src)}
        style={{position: 'absolute', inset: 0, width: 235, height: 1080,
          boxSizing: 'border-box', borderLeft: '2px solid rgba(22,15,10,0.8)', borderRight: '2px solid rgba(22,15,10,0.8)',
          boxShadow: `${8 * dir}px 0 22px rgba(10,6,4,${(0.5 * sh).toFixed(3)})`}} />
      {/* the painting's red line, printed STRAIGHT across each leaf at its rendered height
          (join delta 0.0px) — the sloped original is dilated-infilled OUT of the slices */}
      <div style={{position: 'absolute', top: 613, left: 0, width: 235, height: 12, background: 'rgb(98,47,53)'}} />
    </div>
  );
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{transform: 'scale(1.05)'}}>
        {/* window = the spine's true MAX extent across all heights [620..1090] — the skirt
            fans wide at the bottom; column-AVERAGE profiling under-read it twice. The leaves
            are BOOKMATCHED deep-brown plane slices (one mirrored) with thin stiles — a
            symmetric french-door pair of the painting's own dominant material. */}
        <div style={{position: 'absolute', left: 620, top: 0, width: 470, height: 1080, overflow: 'hidden'}}>
          <div style={{position: 'absolute', top: 0, left: 235 * p, width: Math.max(0, 470 - 470 * p), height: 1080,
            background: `rgba(8,5,3,${(0.55 * p * p).toFixed(3)})`}} />
          {leaf('frames/DOORL3.png', (p - 1) * 235, 1)}
          {leaf('frames/DOORR3.png', 470 - 235 * p, -1)}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const DeathDrown: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, sec(2.6)], [0, 0.92],
    {easing: Easing.bezier(0.5, 0, 0.8, 1), extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{backgroundColor: '#000', opacity: o, pointerEvents: 'none'}} />;
};

// PLANETARY ORBS — whole translucent circles on forward-only motion lines, continuous act-time,
// size breathing gently with 5-tap-smoothed bass (the score's shape, never flicker).
const SoundHalo: React.FC<{absFrom: number; tint: string}> = ({absFrom, tint}) => {
  const f = useCurrentFrame();
  const audioData = useAudioData(staticFile(STEMS.mvt4a.file));
  if (!audioData) return null;
  const abs = absFrom + f / FPS;
  const fileT = abs < STEMS.mvt4b.from ? abs - STEMS.mvt4a.from + (STEMS.mvt4a.srcIn ?? 0)
    : abs - STEMS.mvt4b.from + (STEMS.mvt4b.srcIn ?? 0);
  const bassAt = (fr: number) => {
    const b = visualizeAudio({audioData, frame: Math.max(0, fr), fps: FPS, numberOfSamples: 16});
    return (b[1] + b[2] + b[3]) / 3;
  };
  const f0 = Math.round(fileT * FPS);
  const bass = (bassAt(f0 - 6) + bassAt(f0 - 3) + bassAt(f0) + bassAt(f0 + 3) + bassAt(f0 + 6)) / 5;
  const t = abs - 138.4;
  const orbs = [
    {x0: 500, y0: 400, v: 24, amp: 30, ph: 0.6, r: 120, c: tint},
    {x0: 720, y0: 660, v: 30, amp: 22, ph: 2.9, r: 88, c: '#f2ead9'},
    {x0: 380, y0: 560, v: 19, amp: 26, ph: 4.4, r: 64, c: tint},
  ];
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'}}>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {orbs.map((o, i) => {
          const cx = o.x0 + o.v * t;
          const cy = o.y0 + o.amp * Math.sin(t * 0.35 + o.ph);
          const r = o.r * (1 + bass * 0.07);
          return (
            <circle key={i} cx={cx} cy={cy} r={r} fill={o.c} opacity={0.15 + bass * 0.4}
              style={{filter: 'blur(1.5px)'}} />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// The title breathes in and out over the book — nothing pops (L4)
const TitleCard: React.FC = () => {
  const f = useCurrentFrame();
  const dur = sec(TITLE.end - TITLE.start);
  const o = interpolate(f, [0, 14, dur - 14, dur], [0, 1, 1, 0]);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'}}>
      <div style={{fontFamily: futura, fontSize: 92, fontWeight: 700, letterSpacing: '0.5em', color: '#ece9e2',
        opacity: o, textShadow: '0 2px 40px rgba(0,0,0,0.95)', marginLeft: '0.5em'}}>
        KLÄNGE
      </div>
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#050505'}}>
      {PICTURE.map((p) => (
        <Sequence key={p.id} from={sec(p.from)} durationInFrames={sec(p.to - p.from)} name={p.id}>
          {p.kind === 'clip' ? <ClipView c={p} /> :
           p.kind === 'exhibit' ? <ExhibitView e={p} /> :
           <AbsoluteFill style={{backgroundColor: '#000'}} />}
          {(p.id === 'LIVE49' || p.id === 'LIVE55') && (
            <SoundHalo absFrom={p.from} tint={p.id === 'LIVE49' ? '#e8b13e' : '#9fc0e8'} />
          )}
        </Sequence>
      ))}
      <Sequence from={sec(DOORS.start)} durationInFrames={sec(DOORS.end - DOORS.start)} name="doors"><BrownDoors /></Sequence>
      {/* r20k (DP): DETH's source plate carries a faint interior seam + a bright chip that
          float in the near-black death fade (interior content — no punch-in can crop them).
          A gentle global darkening across the final 3s drowns them; black still completes
          exactly at 124.000 (the composer lock), just smoother. */}
      <Sequence from={sec(121.0)} durationInFrames={sec(3.0)} name="death-drown"><DeathDrown /></Sequence>
      <Sequence from={sec(CLOSE.from)} durationInFrames={sec(CLOSE.to - CLOSE.from)} name="close"><CloseWall /></Sequence>

      <Sequence from={0} durationInFrames={sec(9)} name="hook"><HookCard /></Sequence>
      <Sequence from={sec(TITLE.start)} durationInFrames={sec(TITLE.end - TITLE.start)} name="title">
        <TitleCard />
      </Sequence>

      {/* stems — all ducked under VO (the 1:15 fix) */}
      {has(STEMS.wagner.file) && (
        <Sequence from={sec(STEMS.wagner.from)} durationInFrames={sec(STEMS.wagner.dur)} name="wagner">
          <Audio src={staticFile(STEMS.wagner.file)}
            volume={(f) => wagnerVolume(f / FPS) * duck(STEMS.wagner.from + f / FPS)} />
        </Sequence>
      )}
      {has(STEMS.mvt2.file) && (
        <Sequence from={sec(STEMS.mvt2.from)} durationInFrames={sec(STEMS.mvt2.dur)} name="mvt2">
          <Audio src={staticFile(STEMS.mvt2.file)}
            volume={(f) => Math.min(1, f / (1.5 * FPS)) * 0.8 * duck(STEMS.mvt2.from + f / FPS)} />
        </Sequence>
      )}
      {has(STEMS.mvt3.file) && (
        <Sequence from={sec(STEMS.mvt3.from)} durationInFrames={sec(STEMS.mvt3.dur)} name="mvt3">
          <Audio src={staticFile(STEMS.mvt3.file)}
            volume={(f) => Math.min(1, f / (1.2 * FPS)) * 0.9 * duck(STEMS.mvt3.from + f / FPS)} />
        </Sequence>
      )}
      {has(STEMS.mvt4a.file) && (
        <Sequence from={sec(STEMS.mvt4a.from)} durationInFrames={sec(STEMS.mvt4a.dur)} name="mvt4a">
          <Audio src={staticFile(STEMS.mvt4a.file)} startFrom={Math.round((STEMS.mvt4a.srcIn ?? 0) * 30)}
            volume={(f) => {
              const t = f / FPS;
              const base = t < 10 ? 0.55 : t < 16 ? 0.55 + ((t - 10) / 6) * 0.35 : 0.9;
              const out = interpolate(t, [STEMS.mvt4a.fadeOutAt!, STEMS.mvt4a.fadeOutAt! + STEMS.mvt4a.fadeOutDur!], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
              return base * out * duck(STEMS.mvt4a.from + t);
            }} />
        </Sequence>
      )}
      {has(STEMS.mvt4b.file) && (
        <Sequence from={sec(STEMS.mvt4b.from)} durationInFrames={sec(STEMS.mvt4b.dur)} name="mvt4b">
          <Audio src={staticFile(STEMS.mvt4b.file)} startFrom={Math.round((STEMS.mvt4b.srcIn ?? 0) * 30)}
            volume={(f) => Math.min(1, f / ((STEMS.mvt4b.fadeInDur ?? 0.75) * FPS)) * 0.9} />
        </Sequence>
      )}

      {SFX.filter((e) => has(`audio/${e.file}`)).map((e, i) => (
        <Sequence key={`sfx-${i}`} from={sec(e.at)} name={`sfx:${e.file}@${e.at}`}>
          <Audio src={staticFile(`audio/${e.file}`)} volume={e.volume} />
        </Sequence>
      ))}
      {VO.filter((v) => has(`audio/${v.file}`)).map((v) => (
        <Sequence key={v.file} from={sec(v.at)} name={`vo:${v.file}`}>
          <Audio src={staticFile(`audio/${v.file}`)} volume={1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
