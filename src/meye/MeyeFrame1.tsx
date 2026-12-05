import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Frame 1 of the bride-side invite: the Madhubani poster (public/ai/madhubani/first-frame-v1.png)
// split into layers (clean plate, curtains, title) so each part can move on its own.

export const MEYE_FRAME1_FRAMES = 210;

const SRC_W = 1536;
const k = 1080 / SRC_W; // poster pixels -> video pixels
const TITLE = {x: 380, y: 500, w: 780, h: 880}; // title box in poster pixels (see scripts/layers.py)

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const f1 = (name: string) => staticFile(`ai/madhubani/f1/${name}`);

// Curtain halves "breathe" by stretching inward from the outer edge, so the copy underneath stays hidden.
const Curtain: React.FC<{side: 'l' | 'r'}> = ({side}) => {
  const frame = useCurrentFrame();
  const sway = 1 + 0.022 * (0.5 + 0.5 * Math.sin(frame / 18 + (side === 'l' ? 0 : 1.1)));
  const lean = Math.sin(frame / 26 + (side === 'l' ? 0.6 : 2)) * 0.35;
  return (
    <Img
      src={f1(`curtain-${side}.png`)}
      style={{
        position: 'absolute',
        top: 0,
        [side === 'l' ? 'left' : 'right']: 0,
        width: 520 * k,
        transformOrigin: side === 'l' ? '0% 0%' : '100% 0%',
        transform: `scaleX(${sway}) skewY(${side === 'l' ? lean : -lean}deg)`,
      }}
    />
  );
};

// Lotus blooms first, then the three lines paint on left to right and glow once.
const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lotus = spring({frame: frame - 14, fps, config: {damping: 10, stiffness: 110}});
  const paint = interpolate(frame, [26, 86], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const glow = interpolate(frame, [86, 100, 130], [0, 1, 0.35], clamp);
  const box: React.CSSProperties = {position: 'absolute', left: TITLE.x * k, top: TITLE.y * k, width: TITLE.w * k, height: TITLE.h * k};
  return (
    <>
      {/* lotus + top flourish: first ~14% of the title box */}
      <div style={{...box, clipPath: 'inset(0 0 86% 0)', opacity: lotus, transform: `scale(${0.6 + 0.4 * lotus})`, transformOrigin: '50% 8%'}}>
        <Img src={f1('title.png')} style={{width: '100%'}} />
      </div>
      {/* the three lines + underline, painted left to right */}
      <div style={{...box, clipPath: `inset(14% ${(1 - paint) * 100}% 0 0)`}}>
        <Img
          src={f1('title.png')}
          style={{width: '100%', filter: `drop-shadow(0 0 ${10 * glow}px rgba(255,200,90,${0.9 * glow}))`}}
        />
      </div>
    </>
  );
};

// Marigold petals drifting down.
const Petals: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: 26}).map((_, i) => {
        const start = random(`d${i}`) * 140;
        const t = frame - start;
        if (t < 0) return null;
        const speed = 2.2 + random(`v${i}`) * 2.4;
        const x = 120 + random(`x${i}`) * 840 + Math.sin(t / 14 + i) * 30;
        const y = -40 + t * speed;
        const size = 14 + random(`s${i}`) * 14;
        const col = random(`c${i}`) > 0.5 ? '#f59e0b' : '#ea580c';
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size * 0.62,
              borderRadius: '60% 40% 60% 40%',
              background: `radial-gradient(circle at 35% 35%, #ffd27a, ${col})`,
              transform: `rotate(${t * (3 + (i % 4))}deg)`,
              opacity: interpolate(y, [1500, 1900], [1, 0], clamp),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Twinkling gold sparkles around the title and the bride.
const Sparkles: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: 22}).map((_, i) => {
        const x = 180 + random(`sx${i}`) * 720;
        const y = 300 + random(`sy${i}`) * 1300;
        const phase = random(`sp${i}`) * 60;
        const tw = Math.max(0, Math.sin((frame + phase) / 9));
        const s = 10 + random(`ss${i}`) * 16;
        return (
          <svg key={i} width={s} height={s} viewBox="0 0 20 20" style={{position: 'absolute', left: x, top: y, opacity: tw * interpolate(frame, [60, 90], [0, 1], clamp)}}>
            <path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill="#ffe08a" style={{filter: 'drop-shadow(0 0 3px #ffc94a)'}} />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};

export const MeyeFrame1: React.FC = () => {
  const frame = useCurrentFrame();
  const push = interpolate(frame, [0, MEYE_FRAME1_FRAMES], [1.0, 1.06], {easing: Easing.inOut(Easing.sin)});
  const fadeIn = interpolate(frame, [0, 14], [1, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#f6e7c9', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 45%'}}>
        <Img src={f1('plate.png')} style={{position: 'absolute', top: 0, left: 0, width: 1080}} />
        <Curtain side="l" />
        <Curtain side="r" />
        <Title />
      </AbsoluteFill>
      <Sparkles />
      <Petals />
      <AbsoluteFill style={{background: '#f6e7c9', opacity: fadeIn}} />
    </AbsoluteFill>
  );
};
