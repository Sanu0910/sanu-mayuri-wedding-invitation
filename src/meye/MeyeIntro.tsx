import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PaperBg} from '../art/motifs';
import {fonts} from '../theme';

// Bride-side ("আমাদের বড় মেয়ের বিয়ে") intro, ~12s.
// Beats follow the reference reel: title -> curtains open -> banana plants -> bride rises -> date
// -> cut to couple (gatchhora) -> names one by one -> English line.

export const MEYE_INTRO_FRAMES = 360;

const red = '#c4161c';
const green = '#2f7d32';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.out(Easing.cubic);

const usePop = (delay: number, damping = 14) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, stiffness: 120}});
};

// Small gold vine used on both sides of headings (like the reference's leaf flourish).
const Flourish: React.FC<{flip?: boolean; width?: number}> = ({flip, width = 150}) => (
  <svg width={width} height={width * 0.32} viewBox="0 0 150 48" style={{transform: flip ? 'scaleX(-1)' : undefined}}>
    <path d="M148 24 C110 24 80 24 4 24" stroke="#e0a526" strokeWidth="3" fill="none" strokeLinecap="round" />
    {[20, 46, 72, 98, 124].map((x, i) => (
      <g key={x} fill={i % 2 ? '#f2b632' : '#d9931a'}>
        <path d={`M${x} 24 q8 -16 20 -14 q-6 12 -20 14z`} />
        <path d={`M${x} 24 q8 16 20 14 q-6 -12 -20 -14z`} />
      </g>
    ))}
    <circle cx="146" cy="24" r="5" fill="#e0a526" />
  </svg>
);

// String of warm fairy lights hanging under the curtain valance.
const FairyLights: React.FC<{appear: number}> = ({appear}) => {
  const frame = useCurrentFrame();
  const n = 13;
  return (
    <AbsoluteFill style={{opacity: appear}}>
      <svg width="1080" height="1920" style={{position: 'absolute'}}>
        <path d="M60 205 Q540 330 1020 205" stroke="#6b4a2a" strokeWidth="2" fill="none" opacity="0.6" />
      </svg>
      {Array.from({length: n}).map((_, i) => {
        const t = (i + 0.5) / n;
        const x = 60 + t * 960;
        const y = 205 + 4 * t * (1 - t) * 62 + 30 + (i % 3) * 22;
        const tw = 0.65 + 0.35 * Math.sin(frame / 7 + i * 1.7);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - 9,
              top: y,
              width: 18,
              height: 26,
              borderRadius: '50% 50% 45% 45%',
              background: '#fff3c4',
              boxShadow: `0 0 ${18 * tw}px ${8 * tw}px rgba(255,200,90,${0.55 * tw})`,
              opacity: 0.6 + 0.4 * tw,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Drifting gold dust (own touch).
const GoldDust: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: 38}).map((_, i) => {
        const x = random(`x${i}`) * 1080;
        const speed = 0.6 + random(`s${i}`) * 1.4;
        const y = ((random(`y${i}`) * 1920 - frame * speed) % 1920 + 1920) % 1920;
        const r = 2 + random(`r${i}`) * 4;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / 10 + i));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x + Math.sin(frame / 25 + i) * 14,
              top: y,
              width: r,
              height: r,
              borderRadius: '50%',
              background: '#ffd76a',
              boxShadow: '0 0 8px 2px rgba(255,200,80,0.7)',
              opacity: tw,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Canva curtain, split into halves that sweep in from the sides.
const Curtain: React.FC<{open: number}> = ({open}) => {
  const src = staticFile('stickers/canva/trim18.png');
  const h = 1080 * (625 / 864);
  const half = (side: 'l' | 'r') => (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: side === 'l' ? 0 : 540,
        width: 540,
        height: h,
        overflow: 'hidden',
        transform: `translateX(${(side === 'l' ? -1 : 1) * (1 - open) * 560}px)`,
      }}
    >
      <Img src={src} style={{position: 'absolute', top: 0, left: side === 'l' ? 0 : -540, width: 1080}} />
    </div>
  );
  return (
    <AbsoluteFill style={{transform: 'scale(1.18)', transformOrigin: '50% 0%'}}>
      {half('l')}
      {half('r')}
    </AbsoluteFill>
  );
};

const Garland: React.FC<{drop: number}> = ({drop}) => {
  const src = staticFile('stickers/canva/trim15.png');
  const y = interpolate(drop, [0, 1], [-560, -230]);
  return (
    <AbsoluteFill>
      <Img src={src} style={{position: 'absolute', left: -40, top: y, width: 560}} />
      <Img src={src} style={{position: 'absolute', right: -40, top: y, width: 560, transform: 'scaleX(-1)'}} />
    </AbsoluteFill>
  );
};

// Canva glowing lanterns hanging from both top corners, swaying gently.
const Lanterns: React.FC<{drop: number}> = ({drop}) => {
  const frame = useCurrentFrame();
  const src = staticFile('stickers/canva/lanterns.png');
  const style = (side: 'l' | 'r'): React.CSSProperties => ({
    position: 'absolute',
    top: interpolate(drop, [0, 1], [-420, 150]),
    [side === 'l' ? 'left' : 'right']: -70,
    width: 400,
    transformOrigin: '50% 0%',
    transform: `${side === 'r' ? 'scaleX(-1)' : ''} rotate(${Math.sin(frame / 22 + (side === 'l' ? 0 : 1.3)) * 2.2}deg)`,
    filter: 'drop-shadow(0 0 22px rgba(255,190,70,0.55))',
  });
  return (
    <AbsoluteFill>
      <Img src={src} style={style('l')} />
      <Img src={src} style={style('r')} />
    </AbsoluteFill>
  );
};

const Banana: React.FC<{grow: number}> = ({grow}) => {
  const src = staticFile('stickers/banana-plant.png');
  const style = (side: 'l' | 'r'): React.CSSProperties => ({
    position: 'absolute',
    bottom: -40,
    [side === 'l' ? 'left' : 'right']: -110,
    width: 560,
    transformOrigin: '50% 100%',
    transform: `${side === 'l' ? 'scaleX(-1)' : ''} translateY(${(1 - grow) * 600}px) rotate(${(1 - grow) * 12}deg)`,
  });
  return (
    <AbsoluteFill>
      <Img src={src} style={style('l')} />
      <Img src={src} style={style('r')} />
    </AbsoluteFill>
  );
};

const Word: React.FC<{text: string; delay: number; style?: React.CSSProperties}> = ({text, delay, style}) => {
  const p = usePop(delay);
  return (
    <div style={{opacity: Math.min(1, p * 1.5), transform: `scale(${0.6 + 0.4 * p})`, ...style}}>{text}</div>
  );
};

export const MeyeIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const titleIn = interpolate(frame, [6, 44], [0, 1], {...clamp, easing: ease});
  const curtainOpen = interpolate(frame, [34, 84], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const garland = spring({frame: frame - 40, fps, config: {damping: 11, stiffness: 70}});
  const lanternDrop = spring({frame: frame - 58, fps, config: {damping: 12, stiffness: 60}});
  const lights = interpolate(frame, [70, 95], [0, 1], clamp);
  const banana = interpolate(frame, [72, 118], [0, 1], {...clamp, easing: ease});
  const bride = spring({frame: frame - 108, fps, config: {damping: 200}, durationInFrames: 40});
  const dateIn = usePop(150);

  // Bride -> couple swap at ~8s.
  const swap = interpolate(frame, [228, 246], [0, 1], clamp);
  const couple = spring({frame: frame - 230, fps, config: {damping: 200}, durationInFrames: 30});

  const push = interpolate(frame, [0, MEYE_INTRO_FRAMES], [1, 1.06]);

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        <PaperBg tint="#f6ead0" />

        {/* figures sit behind the curtain/garland layer */}
        <AbsoluteFill style={{alignItems: 'center'}}>
          <Img
            src={staticFile('ai/madhubani/bride-cut.png')}
            style={{
              position: 'absolute',
              bottom: -50,
              height: 1100,
              opacity: bride * (1 - swap),
              transform: `translateY(${(1 - bride) * 260}px)`,
            }}
          />
          <Img
            src={staticFile('ai/madhubani/couple2-cut.png')}
            style={{
              position: 'absolute',
              bottom: -50,
              height: 1320,
              opacity: couple * swap,
              transform: `scale(${0.92 + 0.08 * couple})`,
              transformOrigin: '50% 100%',
            }}
          />
        </AbsoluteFill>

        <Banana grow={banana} />
        <Curtain open={curtainOpen} />
        <Lanterns drop={lanternDrop} />
        <Garland drop={garland} />
        <FairyLights appear={lights} />
      </AbsoluteFill>

      {/* text layer (not affected by push-in) */}
      <AbsoluteFill style={{alignItems: 'center', fontFamily: fonts.label, fontWeight: 700, textAlign: 'center'}}>
        {/* Part 1: brush-calligraphy title (painted on left to right) + date */}
        <Img
          src={staticFile('ai/madhubani/title-cut.png')}
          style={{
            position: 'absolute',
            top: 205,
            width: 520,
            opacity: (1 - swap) * Math.min(1, titleIn * 3),
            clipPath: `inset(0 ${(1 - titleIn) * 100}% 0 0)`,
            transform: `scale(${0.94 + 0.06 * titleIn})`,
            filter: 'drop-shadow(0 4px 6px rgba(120,40,0,0.25))',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 788,
            fontSize: 38,
            whiteSpace: 'nowrap',
            color: green,
            opacity: dateIn * (1 - swap),
            transform: `scale(${0.7 + 0.3 * dateIn})`,
          }}
        >
          ২৮ মাঘ ১৪৩৩ · ১১ ফেব্রুয়ারি ২০২৭
        </div>

        {/* Part 2: names one by one, then English line */}
        <div style={{position: 'absolute', top: 340, opacity: swap, display: 'flex', alignItems: 'baseline', gap: 26, color: red}}>
          <Word text="ময়ূরী" delay={250} style={{fontSize: 112}} />
          <Word text="ও" delay={268} style={{fontSize: 64, color: green}} />
          <Word text="সানু" delay={284} style={{fontSize: 112}} />
        </div>
        <Word
          text="They are getting married on"
          delay={304}
          style={{position: 'absolute', top: 495, fontSize: 46, color: green}}
        />
        <Word
          text="11th February 2027"
          delay={316}
          style={{position: 'absolute', top: 560, fontSize: 54, color: red}}
        />
      </AbsoluteFill>

      <GoldDust />
    </AbsoluteFill>
  );
};
