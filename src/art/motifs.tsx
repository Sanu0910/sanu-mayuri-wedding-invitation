import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors} from '../theme';

// ---------- Backgrounds ----------

export const RedBokeh: React.FC<{seed?: string}> = ({seed = 'bokeh'}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const dots = new Array(34).fill(0).map((_, i) => {
    const x = random(`${seed}x${i}`) * width;
    const y = random(`${seed}y${i}`) * height;
    const r = 30 + random(`${seed}r${i}`) * 110;
    const drift = Math.sin(frame / 40 + i) * 18;
    const glow = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(frame / 25 + i * 1.7));
    const hue = random(`${seed}h${i}`) > 0.7 ? '#ffb347' : '#ff4d4d';
    return {x: x + drift, y: y - frame * 0.4 * random(`${seed}s${i}`), r, glow, hue};
  });
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #c4161c 0%, #8e0c12 55%, #4d0509 100%)`}}>
      <svg width={width} height={height} style={{filter: 'blur(14px)'}}>
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={((d.y % height) + height) % height} r={d.r} fill={d.hue} opacity={d.glow} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const PaperBg: React.FC<{tint?: string}> = ({tint = colors.paper}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 50% 45%, #fffaf0 0%, ${tint} 60%, #d9bf8c 100%)`,
    }}
  >
    <svg width="100%" height="100%" style={{position: 'absolute', opacity: 0.18, mixBlendMode: 'multiply'}}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.15  0 0 0 0.6 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  </AbsoluteFill>
);

export const Watercolor: React.FC = () => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, 40], [0.6, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <PaperBg tint="#fbecc4" />
      <svg width="1080" height="1920" style={{filter: 'blur(38px)', transform: `scale(${s})`}}>
        <ellipse cx="540" cy="900" rx="430" ry="380" fill="#ffd23f" opacity="0.75" />
        <ellipse cx="380" cy="1060" rx="260" ry="220" fill="#ffc21a" opacity="0.6" />
        <ellipse cx="720" cy="760" rx="240" ry="200" fill="#ffe27a" opacity="0.7" />
        <ellipse cx="560" cy="1150" rx="200" ry="150" fill="#f7a823" opacity="0.35" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Banana leaf ----------

export const BananaLeaf: React.FC<{length?: number; width?: number; style?: React.CSSProperties}> = ({
  length = 1100,
  width = 300,
  style,
}) => {
  const L = length;
  const W = width;
  const stripes = new Array(22).fill(0).map((_, i) => {
    const t = (i + 1) / 23;
    const y = -L * t;
    const half = W * 0.85 * Math.sin(Math.PI * Math.min(t * 1.05, 1)) * 0.9;
    return {y, half};
  });
  return (
    <svg width={W * 2} height={L + 20} viewBox={`${-W} ${-L - 10} ${W * 2} ${L + 20}`} style={style}>
      <defs>
        <linearGradient id="leafG" x1="0" x2="1">
          <stop offset="0" stopColor="#7cc65a" />
          <stop offset="0.5" stopColor={colors.leaf} />
          <stop offset="1" stopColor={colors.leafDark} />
        </linearGradient>
      </defs>
      <path
        d={`M0,0 C${W * 0.95},${-L * 0.22} ${W * 0.85},${-L * 0.78} 0,${-L} C${-W * 0.85},${-L * 0.78} ${-W * 0.95},${-L * 0.22} 0,0 Z`}
        fill="url(#leafG)"
      />
      {stripes.map((s, i) => (
        <g key={i} stroke="#bfe6a3" strokeOpacity={0.35} strokeWidth={3} fill="none">
          <path d={`M0,${s.y} Q${s.half * 0.5},${s.y + 18} ${s.half},${s.y + 40}`} />
          <path d={`M0,${s.y} Q${-s.half * 0.5},${s.y + 18} ${-s.half},${s.y + 40}`} />
        </g>
      ))}
      <path d={`M0,0 L0,${-L}`} stroke="#d9f2b8" strokeWidth={7} opacity={0.8} />
    </svg>
  );
};

// ---------- Marigold ----------

export const Marigold: React.FC<{size?: number; seed?: number}> = ({size = 80, seed = 0}) => {
  const rings = [
    {r: 0.46, n: 16, c: colors.marigoldDeep},
    {r: 0.34, n: 14, c: colors.marigold},
    {r: 0.22, n: 12, c: '#fbbf24'},
  ];
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{overflow: 'visible'}}>
      {rings.map((ring, ri) =>
        new Array(ring.n).fill(0).map((_, i) => {
          const a = (360 / ring.n) * i + seed * 13 + ri * 9;
          return (
            <ellipse
              key={`${ri}-${i}`}
              cx={0}
              cy={-ring.r * 100 * 0.55}
              rx={9 - ri * 1.5}
              ry={ring.r * 100 * 0.5}
              fill={ring.c}
              stroke="#c2410c"
              strokeOpacity={0.35}
              strokeWidth={1}
              transform={`rotate(${a})`}
            />
          );
        }),
      )}
      <circle r={7} fill="#b45309" />
    </svg>
  );
};

export const MangoLeaf: React.FC<{size?: number; rotate?: number}> = ({size = 70, rotate = 0}) => (
  <svg width={size} height={size * 1.8} viewBox="-20 -72 40 76" style={{transform: `rotate(${rotate}deg)`, overflow: 'visible'}}>
    <path d="M0,0 C16,-18 14,-52 0,-70 C-14,-52 -16,-18 0,0Z" fill={colors.leaf} />
    <path d="M0,0 L0,-66" stroke="#a7d98b" strokeWidth={2} />
  </svg>
);

/** Vertical garland of marigolds hanging from the top edge. */
export const Garland: React.FC<{x: number; count: number; sway?: number}> = ({x, count, sway = 0}) => {
  const frame = useCurrentFrame();
  const angle = Math.sin(frame / 30 + x) * sway;
  return (
    <div style={{position: 'absolute', left: x - 36, top: -20, transformOrigin: '36px 0', transform: `rotate(${angle}deg)`}}>
      {new Array(count).fill(0).map((_, i) => (
        <div key={i} style={{marginTop: -18}}>
          <Marigold size={72} seed={i} />
        </div>
      ))}
      <div style={{marginLeft: 14, marginTop: -16}}>
        <MangoLeaf size={44} />
      </div>
    </div>
  );
};

/** Horizontal festoon of marigolds sagging between two corners. */
export const Festoon: React.FC<{y?: number}> = ({y = 0}) => {
  const n = 13;
  return (
    <div style={{position: 'absolute', left: 0, top: y, width: 1080}}>
      {new Array(n).fill(0).map((_, i) => {
        const t = i / (n - 1);
        const px = 40 + t * 1000;
        const py = Math.sin(Math.PI * t) * 110;
        return (
          <div key={i} style={{position: 'absolute', left: px - 36, top: py}}>
            <Marigold size={72} seed={i * 3} />
            {i % 2 === 1 ? (
              <div style={{position: 'absolute', left: 14, top: 52}}>
                <MangoLeaf size={40} />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

/** Marigold petals drifting down. */
export const FallingPetals: React.FC<{count?: number; seed?: string}> = ({count = 26, seed = 'p'}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(count).fill(0).map((_, i) => {
        const speed = 2 + random(`${seed}v${i}`) * 3;
        const y = ((random(`${seed}y${i}`) * 2200 + frame * speed) % 2200) - 140;
        const x = random(`${seed}x${i}`) * 1080 + Math.sin(frame / 20 + i) * 30;
        const rot = frame * (2 + random(`${seed}r${i}`) * 4) + i * 40;
        const c = random(`${seed}c${i}`) > 0.5 ? colors.marigold : colors.marigoldDeep;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 18,
              height: 30,
              borderRadius: '50% 50% 50% 50% / 70% 70% 30% 30%',
              background: c,
              transform: `rotate(${rot}deg)`,
              opacity: 0.9,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Gathchhora (tied cloth knot) ----------

export const ClothKnot: React.FC<{progress: number; bow: number}> = ({progress, bow}) => {
  const leftX = interpolate(progress, [0, 1], [-640, 0]);
  const rightX = interpolate(progress, [0, 1], [640, 0]);
  return (
    <svg width="1080" height="560" viewBox="0 0 1080 560" style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="redCloth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3343b" />
          <stop offset="0.6" stopColor="#b3121f" />
          <stop offset="1" stopColor="#7a0b14" />
        </linearGradient>
        <linearGradient id="creamCloth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6e2" />
          <stop offset="0.6" stopColor="#f3dcb1" />
          <stop offset="1" stopColor="#d9b47a" />
        </linearGradient>
      </defs>
      <g transform={`translate(${leftX},0)`}>
        <path d="M-80,120 C200,160 380,210 540,250 L540,330 C380,300 200,270 -80,240 Z" fill="url(#redCloth)" />
        <path d="M-80,236 C200,266 380,296 540,326" stroke={colors.gold} strokeWidth={8} fill="none" />
      </g>
      <g transform={`translate(${rightX},0)`}>
        <path d="M1160,120 C880,160 700,210 540,250 L540,330 C700,300 880,270 1160,240 Z" fill="url(#creamCloth)" />
        <path d="M1160,236 C880,266 700,296 540,326" stroke={colors.sindoor} strokeWidth={8} fill="none" />
      </g>
      <g transform={`translate(540,290) scale(${bow})`}>
        <path d="M0,0 C-60,-90 -170,-70 -150,0 C-170,70 -60,80 0,0Z" fill="url(#redCloth)" />
        <path d="M0,0 C60,-90 170,-70 150,0 C170,70 60,80 0,0Z" fill="url(#creamCloth)" />
        <path d="M-10,10 C-40,90 -70,170 -60,240 L-20,230 C-25,160 -5,90 10,15Z" fill="url(#redCloth)" />
        <path d="M10,10 C40,90 70,170 60,240 L20,230 C25,160 5,90 -10,15Z" fill="url(#creamCloth)" />
        <ellipse rx={36} ry={30} fill="#c81e2a" stroke={colors.gold} strokeWidth={5} />
      </g>
    </svg>
  );
};

// ---------- Alpona (procedural mandala, draws itself) ----------

const petal = (l: number, w: number) =>
  `M0,0 C${w},${-l * 0.3} ${w * 0.6},${-l * 0.8} 0,${-l} C${-w * 0.6},${-l * 0.8} ${-w},${-l * 0.3} 0,0Z`;

export const Alpona: React.FC<{size?: number; draw: number; color?: string; spin?: number}> = ({
  size = 900,
  draw,
  color = '#fff7e6',
  spin = 0,
}) => {
  const rings = [
    {n: 8, r: 0, l: 150, w: 70},
    {n: 16, r: 175, l: 70, w: 26},
    {n: 12, r: 250, l: 120, w: 52},
    {n: 32, r: 380, l: 40, w: 14},
  ];
  const stroke = {
    stroke: color,
    strokeWidth: 6,
    fill: 'none',
    strokeLinecap: 'round' as const,
    pathLength: 1,
    strokeDasharray: 1,
  };
  return (
    <svg width={size} height={size} viewBox="-460 -460 920 920" style={{transform: `rotate(${spin}deg)`}}>
      <circle r={40} {...stroke} strokeDashoffset={1 - draw} />
      <circle r={14} fill={color} opacity={draw} />
      {rings.map((ring, ri) => {
        const local = Math.min(1, Math.max(0, draw * 1.6 - ri * 0.2));
        return new Array(ring.n).fill(0).map((_, i) => (
          <g key={`${ri}-${i}`} transform={`rotate(${(360 / ring.n) * i}) translate(0,${-ring.r})`}>
            <path d={petal(ring.l, ring.w)} {...stroke} strokeDashoffset={1 - local} />
            {ri === 0 ? <path d={petal(ring.l * 0.6, ring.w * 0.45)} {...stroke} strokeDashoffset={1 - local} /> : null}
          </g>
        ));
      })}
      {[160, 240, 370, 430].map((r, i) => (
        <circle key={r} r={r} {...stroke} strokeWidth={i % 2 ? 4 : 7} strokeDashoffset={1 - draw} />
      ))}
      {new Array(48).fill(0).map((_, i) => (
        <circle
          key={i}
          r={6}
          fill={color}
          opacity={draw > 0.8 ? 1 : 0}
          transform={`rotate(${7.5 * i}) translate(0,-405)`}
        />
      ))}
    </svg>
  );
};

// ---------- Alta footprint ----------

export const Footprint: React.FC<{left?: boolean; size?: number}> = ({left = false, size = 120}) => (
  <svg width={size} height={size * 2.2} viewBox="0 0 100 220" style={{transform: left ? 'scaleX(-1)' : undefined}}>
    <g fill="#c4121e">
      <path d="M50,214 C22,214 12,186 15,156 C18,126 6,100 10,74 C14,46 34,36 52,38 C74,40 88,56 86,84 C84,112 78,134 82,162 C86,192 76,214 50,214 Z" />
      <ellipse cx="30" cy="20" rx="12" ry="15" />
      <ellipse cx="52" cy="12" rx="9" ry="11" />
      <ellipse cx="68" cy="16" rx="8" ry="10" />
      <ellipse cx="80" cy="26" rx="7" ry="8" />
      <ellipse cx="89" cy="40" rx="6" ry="7" />
    </g>
    <path d="M38,120 C46,112 60,112 66,122" stroke="#fbf1dc" strokeOpacity={0.25} strokeWidth={4} fill="none" />
  </svg>
);

// ---------- Stage: curtains + fairy lights ----------

export const Curtains: React.FC<{open?: number; drapes?: boolean}> = ({open = 1, drapes = true}) => {
  const frame = useCurrentFrame();
  const shift = interpolate(open, [0, 1], [180, 0]);
  const drape = (mirror: boolean) => (
    <svg
      width="460"
      height="1150"
      viewBox="0 0 460 1150"
      style={{position: 'absolute', top: 0, [mirror ? 'right' : 'left']: -shift, transform: mirror ? 'scaleX(-1)' : undefined}}
    >
      <defs>
        <linearGradient id="drapeG" x1="0" x2="1">
          <stop offset="0" stopColor="#6e0a11" />
          <stop offset="0.25" stopColor="#c0141f" />
          <stop offset="0.5" stopColor="#8a0d16" />
          <stop offset="0.75" stopColor="#d31f2a" />
          <stop offset="1" stopColor="#9a1019" />
        </linearGradient>
      </defs>
      <path d="M0,0 L430,0 C390,160 260,330 150,380 C110,640 80,900 0,1150 Z" fill="url(#drapeG)" />
      <path d="M150,380 C110,640 80,900 0,1150" stroke="#4d0509" strokeWidth={6} fill="none" opacity={0.4} />
      <circle cx="160" cy="385" r="22" fill={colors.gold} />
      <path d="M160,405 L148,470 L172,470 Z" fill={colors.goldDeep} />
    </svg>
  );
  const bulbs = new Array(26).fill(0).map((_, i) => {
    const t = i / 25;
    const x = 30 + t * 1020;
    const y = 70 + Math.sin(Math.PI * t) * 120;
    const tw = 0.55 + 0.45 * Math.sin(frame / 6 + i * 2.1);
    return {x, y, tw};
  });
  return (
    <AbsoluteFill>
      {drapes ? drape(false) : null}
      {drapes ? drape(true) : null}
      <svg width="1080" height="320" style={{position: 'absolute', top: 0}}>
        <path d="M0,0 L1080,0 L1080,60 Q1010,120 945,60 Q875,120 810,60 Q740,120 675,60 Q605,120 540,60 Q470,120 405,60 Q335,120 270,60 Q200,120 135,60 Q65,120 0,60 Z" fill="#a50f1a" />
        <path d="M0,60 Q65,120 135,60 Q200,120 270,60 Q335,120 405,60 Q470,120 540,60 Q605,120 675,60 Q740,120 810,60 Q875,120 945,60 Q1010,120 1080,60" stroke={colors.gold} strokeWidth={6} fill="none" />
        <path d={`M30,70 ${bulbs.map((b) => `L${b.x},${b.y}`).join(' ')}`} stroke="#5b3a1a" strokeWidth={2} fill="none" />
        {bulbs.map((b, i) => (
          <g key={i}>
            <circle cx={b.x} cy={b.y + 8} r={16} fill="#ffd77a" opacity={b.tw * 0.35} />
            <circle cx={b.x} cy={b.y + 8} r={6} fill="#fff3c4" opacity={0.6 + b.tw * 0.4} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Mangal kalash ----------

export const Kalash: React.FC<{size?: number}> = ({size = 260}) => (
  <svg width={size} height={size * 1.35} viewBox="-130 -200 260 350">
    {[-60, -30, 0, 30, 60].map((a) => (
      <path key={a} d="M0,-95 C18,-125 16,-170 0,-195 C-16,-170 -18,-125 0,-95Z" fill={colors.leaf} transform={`rotate(${a} 0 -95)`} />
    ))}
    <ellipse cx="0" cy="-110" rx="46" ry="42" fill="#8b5a2b" />
    <path d="M-30,-130 Q0,-150 30,-130" stroke="#a87442" strokeWidth={4} fill="none" />
    <rect x="-62" y="-85" width="124" height="24" rx="10" fill={colors.goldDeep} />
    <path d="M-50,-62 C-140,-20 -140,120 -60,140 L60,140 C140,120 140,-20 50,-62 Z" fill="#e8a33a" />
    <path d="M-112,10 Q0,40 112,10" stroke={colors.sindoor} strokeWidth={14} fill="none" />
    <path d="M-118,40 Q0,70 118,40" stroke="#fff3d6" strokeWidth={5} fill="none" strokeDasharray="10 10" />
    <circle cx="0" cy="85" r="18" fill={colors.sindoor} />
    <circle cx="0" cy="85" r="7" fill={colors.gold} />
  </svg>
);

// ---------- Shola topor & mukut ----------

export const Topor: React.FC<{size?: number}> = ({size = 300}) => (
  <svg width={size} height={size * 1.5} viewBox="-150 -440 300 460">
    <path d="M-135,0 Q-70,-210 0,-430 Q70,-210 135,0 Z" fill="#fffdf6" stroke="#e8d9b8" strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${-100 + i * 18},${-30 - i * 90} Q0,${-80 - i * 90} ${100 - i * 18},${-30 - i * 90}`} stroke={colors.goldDeep} strokeWidth={4} fill="none" />
    ))}
    {[-70, 0, 70].map((x) => (
      <path key={x} d={`M${x},-20 q-24,-50 0,-90 q24,40 0,90Z`} fill="none" stroke="#d8c39a" strokeWidth={3} />
    ))}
    <path d="M-135,0 Q-112,26 -90,0 Q-67,26 -45,0 Q-22,26 0,0 Q22,26 45,0 Q67,26 90,0 Q112,26 135,0" fill="#fffdf6" stroke="#e8d9b8" strokeWidth={4} />
    <circle cx="0" cy="-430" r="12" fill={colors.gold} />
    {new Array(9).fill(0).map((_, i) => (
      <circle key={i} cx={-120 + i * 30} cy={-6} r={4} fill={colors.sindoor} />
    ))}
  </svg>
);

export const Mukut: React.FC<{size?: number}> = ({size = 300}) => (
  <svg width={size} height={size * 0.95} viewBox="-160 -260 320 290">
    <path d="M-150,0 L-150,-60 Q-120,-170 -75,-110 Q-45,-230 0,-250 Q45,-230 75,-110 Q120,-170 150,-60 L150,0 Z" fill="#fffdf6" stroke="#e8d9b8" strokeWidth={4} />
    <path d="M-150,-40 L150,-40" stroke={colors.goldDeep} strokeWidth={5} />
    <path d="M-150,-10 L150,-10" stroke={colors.goldDeep} strokeWidth={3} />
    {[-110, -55, 0, 55, 110].map((x, i) => (
      <circle key={x} cx={x} cy={-25} r={9} fill={i % 2 ? colors.sindoor : colors.leaf} />
    ))}
    <path d="M0,-215 q-30,40 0,90 q30,-50 0,-90Z" fill="none" stroke="#d8c39a" strokeWidth={3} />
    <path d="M-75,-95 q-20,25 0,50 q20,-25 0,-50Z M75,-95 q-20,25 0,50 q20,-25 0,-50Z" fill="none" stroke="#d8c39a" strokeWidth={3} />
    <circle cx="0" cy="-250" r="10" fill={colors.gold} />
  </svg>
);

// ---------- Holy fire ----------

export const HolyFire: React.FC<{size?: number}> = ({size = 220}) => {
  const frame = useCurrentFrame();
  const f = (o: number) => 1 + 0.08 * Math.sin(frame / 3 + o) + 0.05 * Math.sin(frame / 1.7 + o * 2);
  return (
    <svg width={size} height={size} viewBox="-110 -200 220 220">
      <g transform={`scale(1,${f(0)})`}>
        <path d="M0,0 C-90,-20 -70,-110 -20,-150 C-30,-100 10,-90 0,-190 C60,-140 90,-60 60,-10 C50,-5 30,0 0,0Z" fill="#f97316" />
      </g>
      <g transform={`scale(1,${f(2)})`}>
        <path d="M0,0 C-55,-12 -45,-80 -10,-110 C-12,-70 20,-70 15,-130 C55,-90 60,-30 35,-6 C25,-2 15,0 0,0Z" fill="#fbbf24" />
      </g>
      <g transform={`scale(1,${f(4)})`}>
        <path d="M0,0 C-25,-8 -22,-45 0,-70 C20,-45 25,-8 0,0Z" fill="#fff3c4" />
      </g>
      <rect x="-100" y="-4" width="200" height="24" rx="6" fill="#7c4a1e" />
      <rect x="-80" y="-16" width="160" height="16" rx="6" fill="#9a5f2b" />
    </svg>
  );
};
