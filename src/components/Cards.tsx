import React from 'react';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../timeline';

const futura = 'Futura, "Century Gothic", sans-serif';

// Kandinsky's own words — impeccable, kerned, his register. Fades in/out.
export const QuoteCard: React.FC<{text: string; attribution: string; durS: number}> = ({text, attribution, durS}) => {
  const f = useCurrentFrame();
  const dur = durS * FPS;
  const o = interpolate(f, [0, 20, dur - 20, dur], [0, 1, 1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'}}>
      {/* the scrim (EP note: type must POP over moving imagery) — soft radial dark behind the
          text region + a whisper of backdrop blur; art-house, no panel borders */}
      <AbsoluteFill style={{opacity: o * 0.8,
        background: 'radial-gradient(ellipse 62% 42% at 50% 50%, rgba(0,0,0,0.62) 30%, rgba(0,0,0,0.28) 62%, transparent 78%)'}} />
      <div style={{maxWidth: 1180, textAlign: 'center', opacity: o, padding: '34px 44px',
        backdropFilter: 'blur(7px)', WebkitBackdropFilter: 'blur(7px)', borderRadius: 18}}>
        <div style={{fontFamily: futura, fontWeight: 600, fontSize: 48, lineHeight: 1.5,
          letterSpacing: '0.06em', color: '#f4f1ea',
          textShadow: '0 2px 14px rgba(0,0,0,0.95), 0 0 60px rgba(0,0,0,0.8)'}}>
          “{text}”
        </div>
        <div style={{fontFamily: futura, fontSize: 24, letterSpacing: '0.28em', marginTop: 34,
          textTransform: 'uppercase', color: '#cfccc4', textShadow: '0 1px 10px rgba(0,0,0,0.95)'}}>— {attribution}</div>
      </div>
    </AbsoluteFill>
  );
};

export const TitleCard: React.FC<{durS: number}> = ({durS}) => {
  const f = useCurrentFrame();
  const dur = durS * FPS;
  const o = interpolate(f, [0, 25, dur - 15, dur], [0, 1, 1, 0]);
  const track = interpolate(f, [0, dur], [0.5, 0.62]);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 120, pointerEvents: 'none'}}>
      <div style={{fontFamily: futura, fontWeight: 700, fontSize: 92, color: '#ece9e2',
        letterSpacing: `${track}em`, opacity: o, textShadow: '0 2px 40px rgba(0,0,0,0.9)'}}>
        KLÄNGE
      </div>
    </AbsoluteFill>
  );
};

// S14 — the film ends on the man. Art-house, no CTA. Three quiet stages:
// his own words (0–4s) → his name and dates (4–9s) → black (9–10s).
export const TributeCard: React.FC<{durS: number}> = ({durS}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const quoteO = interpolate(t, [0.4, 1.4, 3.2, 4.0], [0, 1, 1, 0]);
  const nameO = interpolate(t, [4.4, 5.4, durS - 1.6, durS - 0.6], [0, 1, 1, 0]);
  return (
    <AbsoluteFill style={{backgroundColor: '#050505', alignItems: 'center', justifyContent: 'center'}}>
      {/* stage 1 — his words, small, alone */}
      <div style={{position: 'absolute', maxWidth: 1100, textAlign: 'center', opacity: quoteO, fontFamily: futura}}>
        <div style={{fontSize: 36, fontStyle: 'italic', lineHeight: 1.7, letterSpacing: '0.05em', color: '#cfccc4'}}>
          “That is beautiful which is produced by the inner need,<br />which springs from the soul.”
        </div>
      </div>
      {/* stage 2 — the man, museum-format: his most famous work above the name,
          and the rule is his own doctrine — yellow triangle, red square, blue circle */}
      <div style={{position: 'absolute', textAlign: 'center', opacity: nameO, fontFamily: futura}}>
        <img src={staticFile('plates/work-370-color-study.jpg')}
          style={{width: 400, display: 'block', margin: '0 auto 30px',
            border: '1px solid rgba(236,233,226,0.22)', boxShadow: '0 8px 60px rgba(0,0,0,0.85)'}} />
        <div style={{fontSize: 50, fontWeight: 700, letterSpacing: '0.42em', color: '#ece9e2'}}>
          WASSILY&nbsp;KANDINSKY
        </div>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, margin: '26px auto 24px'}}>
          <svg width={26} height={24}><polygon points="13,1 25,23 1,23" fill="#f2c300" /></svg>
          <svg width={22} height={22}><rect x={1} y={1} width={20} height={20} fill="#d6202b" /></svg>
          <svg width={24} height={24}><circle cx={12} cy={12} r={11} fill="#1e4fa3" /></svg>
        </div>
        <div style={{fontSize: 26, letterSpacing: '0.12em', lineHeight: 1.9, color: '#a8a59d'}}>
          December 4, 1866 · Moscow, Russia<br />
          December 13, 1944 (age 78) · Neuilly-sur-Seine, France
        </div>
        {/* the wall label — the film signs its sources on his stone */}
        <div style={{fontSize: 13.5, letterSpacing: '0.09em', lineHeight: 1.75, color: '#6f6c66', marginTop: 44, maxWidth: 980}}>
          Seeded by public-domain works: Kandinsky — <i>Klänge</i>, R. Piper &amp; Co., Munich 1912 (Art Institute of Chicago, CC0) ·{' '}
          <i>Color Study: Squares with Concentric Circles</i>, 1913 (Städtische Galerie im Lenbachhaus) · <i>Last Watercolour</i>, 1944<br />
          Monet — <i>Stack of Wheat (Thaw, Sunset)</i>, 1890–91 (AIC, CC0) · after Wagner — <i>Lohengrin</i> Prelude (1850), original generated performance
        </div>
      </div>
    </AbsoluteFill>
  );
};

// S14 — the thirteenth record: CTA. (Real QR lands here later; ring-disc placeholder now.)
export const TagCard: React.FC<{durS: number}> = ({durS}) => {
  const f = useCurrentFrame();
  const spin = (f / FPS) * 24; // slow 24°/s
  const o = interpolate(f, [10, 40], [0, 1], {extrapolateRight: 'clamp'});
  const rings = ['#d6202b', '#f2c300', '#1e4fa3', '#ece9e2'];
  return (
    <AbsoluteFill style={{backgroundColor: '#0b0b0c', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 90, opacity: o}}>
        <svg width={420} height={420} viewBox="0 0 420 420" style={{transform: `rotate(${spin}deg)`}}>
          {rings.map((c, i) => (
            <circle key={i} cx={210} cy={210} r={190 * (1 - i / 4.6)} fill="none" stroke={c} strokeWidth={30 - i * 5} />
          ))}
          <circle cx={210} cy={210} r={16} fill="#ece9e2" />
        </svg>
        <div style={{fontFamily: 'Futura, "Century Gothic", sans-serif', color: '#ece9e2'}}>
          <div style={{fontSize: 84, fontWeight: 700, letterSpacing: '0.5em'}}>KLÄNGE</div>
          <div style={{fontSize: 30, marginTop: 26, lineHeight: 1.6, color: '#cfccc4'}}>
            Wassily Kandinsky heard color.<br />Now you can too.
          </div>
          <div style={{fontSize: 34, marginTop: 30, letterSpacing: '0.14em', color: '#f2c300'}}>
            synesthesia.dart.art
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
