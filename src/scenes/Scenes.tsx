import React from 'react';
import {AbsoluteFill, Img, getStaticFiles, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {invite} from '../data';
import {colors, fonts} from '../theme';
import {
  Alpona,
  BananaLeaf,
  ClothKnot,
  Curtains,
  FallingPetals,
  Festoon,
  Footprint,
  Garland,
  HolyFire,
  Kalash,
  Marigold,
  Mukut,
  PaperBg,
  RedBokeh,
  Topor,
  Watercolor,
} from '../art/motifs';

// ---------- helpers ----------

const useRise = (delay: number, distance = 60) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - delay, fps, config: {damping: 200}, durationInFrames: 30});
  return {opacity: s, transform: `translateY(${(1 - s) * distance}px)`};
};

const Rise: React.FC<{delay: number; style?: React.CSSProperties; children: React.ReactNode}> = ({delay, style, children}) => {
  const anim = useRise(delay);
  return <div style={{...style, ...anim}}>{children}</div>;
};

// Reel-style lettering: gold fill with a darker outline drawn behind it.
const goldText: React.CSSProperties = {
  color: '#f7c948',
  fontWeight: 700,
  WebkitTextStroke: '6px #a86200',
  paintOrder: 'stroke fill',
  textShadow: '0 6px 18px rgba(0,0,0,0.45)',
};

const hasFile = (name: string) => getStaticFiles().some((f) => f.name === name);

const Center: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', ...style}}>{children}</AbsoluteFill>
);

// ---------- 1. Title: "আমাদের ছেলের বিয়ে" ----------

export const TitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const leafOut = interpolate(frame, [0, 40], [0, 1], {extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  const knot = interpolate(frame, [110, 150], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const bow = spring({frame: frame - 148, fps, config: {damping: 9, stiffness: 120}});
  const leaves = [
    {x: -120, y: 1500, rot: 25, dx: -900},
    {x: 520, y: 1700, rot: -30, dx: 900},
    {x: 80, y: 2000, rot: 8, dx: -700},
    {x: 420, y: 1300, rot: -10, dx: 800},
  ];
  return (
    <AbsoluteFill>
      <RedBokeh />
      <Rise delay={8} style={{position: 'absolute', top: 150, width: '100%', textAlign: 'center'}}>
        <div style={{fontFamily: fonts.body, fontSize: 40, color: '#ffe4b0', letterSpacing: 2}}>{invite.blessing}</div>
      </Rise>
      <Center style={{top: -150}}>
        {invite.titleLines.map((line, i) => {
          const s = spring({frame: frame - 22 - i * 12, fps, config: {damping: 12}});
          return (
            <div
              key={line}
              style={{
                fontFamily: fonts.title,
                fontSize: invite.titleLines.length > 3 ? 170 : 210,
                lineHeight: 1.12,
                ...goldText,
                opacity: s,
                transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * (i % 2 ? 6 : -6)}deg)`,
              }}
            >
              {line}
            </div>
          );
        })}
      </Center>
      <div style={{position: 'absolute', top: 1230, left: 0}}>
        <ClothKnot progress={knot} bow={bow} />
      </div>
      {leaves.map((l, i) => (
        <Img
          key={i}
          src={staticFile('stickers/leaf-single.png')}
          style={{
            position: 'absolute',
            width: 1400,
            left: l.x - 500 + leafOut * l.dx,
            top: l.y - 1600,
            transform: `rotate(${l.rot + leafOut * (l.dx > 0 ? 30 : -30)}deg) scaleX(${l.dx > 0 ? -1 : 1})`,
            transformOrigin: '50% 100%',
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ---------- 2. Names ----------

export const NamesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const amp = spring({frame: frame - 40, fps, config: {damping: 10}});
  // Reel-style names: bold red script with a cream outline.
  const nameStyle: React.CSSProperties = {
    fontFamily: fonts.names,
    fontSize: 170,
    color: colors.sindoor,
    WebkitTextStroke: '10px #fff3d6',
    paintOrder: 'stroke fill',
    textShadow: '0 8px 20px rgba(122,11,20,0.35)',
    lineHeight: 1.1,
  };
  const bnSub: React.CSSProperties = {fontFamily: fonts.title, fontSize: 64, color: colors.deepRed, marginTop: -6};
  return (
    <AbsoluteFill>
      <Watercolor />
      <Festoon y={-30} />
      <Center>
        <Rise delay={6}>
          <div style={{fontFamily: fonts.label, fontWeight: 600, fontSize: 46, color: colors.green, letterSpacing: 6}}>শুভ বিবাহ</div>
        </Rise>
        <Rise delay={16}>
          <div style={nameStyle}>{invite.groom.en}</div>
          <div style={bnSub}>{invite.groom.bn}</div>
        </Rise>
        <div style={{...nameStyle, fontSize: 90, transform: `scale(${amp})`, margin: '10px 0'}}>weds</div>
        <Rise delay={34}>
          <div style={nameStyle}>{invite.bride.en}</div>
          <div style={bnSub}>{invite.bride.bn}</div>
        </Rise>
      </Center>
      <Rise delay={50} style={{position: 'absolute', bottom: 40, left: 20}}>
        <Kalash size={230} />
      </Rise>
      <Rise delay={56} style={{position: 'absolute', bottom: 40, right: 20}}>
        <Kalash size={230} />
      </Rise>
      <FallingPetals count={22} seed="names" />
    </AbsoluteFill>
  );
};

// ---------- 3. Couple (photo if provided, else topor & mukut) ----------

export const CoupleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const photo = hasFile('couple.jpg') ? 'couple.jpg' : hasFile('couple.png') ? 'couple.png' : null;
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.12]);
  const pop = (d: number) => spring({frame: frame - d, fps, config: {damping: 14}});
  return (
    <AbsoluteFill>
      <RedBokeh seed="couple" />
      <Center style={{top: -120}}>
        {photo ? (
          <div
            style={{
              width: 820,
              height: 1080,
              borderRadius: '410px 410px 30px 30px',
              overflow: 'hidden',
              border: `14px solid ${colors.gold}`,
              boxShadow: '0 0 0 6px #7a0b14, 0 30px 80px rgba(0,0,0,0.5)',
              opacity: pop(5),
            }}
          >
            <Img src={staticFile(photo)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}} />
          </div>
        ) : hasFile('stickers/bride-sitting.png') ? (
          <Img
            src={staticFile('stickers/bride-sitting.png')}
            style={{
              height: 1450,
              marginTop: 140,
              opacity: pop(5),
              transform: `scale(${zoom * (0.9 + 0.1 * pop(5))})`,
              filter: 'drop-shadow(0 0 60px rgba(255,200,120,0.45))',
            }}
          />
        ) : (
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 70}}>
            <div style={{transform: `translateY(${(1 - pop(8)) * 300}px)`, opacity: pop(8), filter: 'drop-shadow(0 0 40px rgba(255,220,150,0.6))'}}>
              <Topor size={330} />
            </div>
            <div style={{transform: `translateY(${(1 - pop(22)) * 300}px)`, opacity: pop(22), filter: 'drop-shadow(0 0 40px rgba(255,220,150,0.6))'}}>
              <Mukut size={340} />
            </div>
          </div>
        )}
      </Center>
      {photo || !hasFile('stickers/bride-sitting.png') ? (
        <Rise delay={40} style={{position: 'absolute', bottom: 230, width: '100%', textAlign: 'center'}}>
          <div style={{fontFamily: fonts.title, fontSize: 110, ...goldText}}>
            {invite.groom.bn} <span style={{fontSize: 80}}>❤</span> {invite.bride.bn}
          </div>
          <div style={{fontFamily: fonts.body, fontSize: 44, color: '#ffe4b0', marginTop: 10}}>দুটি মন, একটি বন্ধন</div>
        </Rise>
      ) : null}
      <FallingPetals count={14} seed="couple" />
    </AbsoluteFill>
  );
};

// ---------- 3b. Stage: couple with bou-bhat thali ----------

export const StageScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rise = spring({frame: frame - 12, fps, config: {damping: 15}});
  return (
    <AbsoluteFill>
      <PaperBg />
      <Center style={{top: -120}}>
        <div style={{opacity: 0.5}}>
          <Alpona size={1000} draw={1} color="#e9b949" spin={frame * 0.08} />
        </div>
      </Center>
      <Img src={staticFile('stickers/banana-plant.png')} style={{position: 'absolute', left: -120, bottom: 180, width: 560}} />
      <Img src={staticFile('stickers/banana-plant.png')} style={{position: 'absolute', right: -120, bottom: 180, width: 560, transform: 'scaleX(-1)'}} />
      <Curtains />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end'}}>
        <Img
          src={staticFile('stickers/couple-thali.png')}
          style={{
            height: 1500,
            marginBottom: -20,
            opacity: rise,
            transform: `translateY(${(1 - rise) * 200}px)`,
            filter: 'drop-shadow(0 20px 30px rgba(90,26,15,0.35))',
          }}
        />
      </AbsoluteFill>
      <Rise delay={30} style={{position: 'absolute', bottom: 40, left: 10}}>
        <Kalash size={190} />
      </Rise>
      <Rise delay={36} style={{position: 'absolute', bottom: 40, right: 10}}>
        <Kalash size={190} />
      </Rise>
    </AbsoluteFill>
  );
};

// ---------- 4. Alpona transition ----------

export const AlponaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [0, 80], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle, #8a3a1a 0%, #5a1a0f 70%, #3a0f08 100%)'}}>
      <Center>
        <Alpona size={1000} draw={draw} spin={frame * 0.25} />
      </Center>
      <Center>
        <div style={{transform: `scale(${draw}) rotate(${frame}deg)`}}>
          <Marigold size={150} />
        </div>
      </Center>
    </AbsoluteFill>
  );
};

// ---------- 5. Alta footprints (bodhu boron) ----------

export const FootprintsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const steps = new Array(8).fill(0).map((_, i) => {
    const t = i / 7;
    return {
      x: 700 - t * 420 + (i % 2 ? -70 : 70),
      y: 1650 - t * 1350,
      left: i % 2 === 1,
      at: 10 + i * 13,
    };
  });
  return (
    <AbsoluteFill>
      <PaperBg />
      <Center>
        <div style={{opacity: 0.55}}>
          <Alpona size={1000} draw={1} color="#e9b949" spin={frame * 0.1} />
        </div>
      </Center>
      <Img src={staticFile('stickers/leaf-curved.png')} style={{position: 'absolute', right: -140, top: -60, width: 520, transform: 'scaleX(-1)'}} />
      {steps.map((s, i) => {
        const p = interpolate(frame, [s.at, s.at + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: s.x,
              top: s.y,
              opacity: p,
              transform: `rotate(-18deg) scale(${1.25 - 0.25 * p})`,
            }}
          >
            <Footprint left={s.left} size={105} />
          </div>
        );
      })}
      <Rise delay={115} style={{position: 'absolute', bottom: 120, width: '100%', textAlign: 'center'}}>
        <div style={{fontFamily: fonts.title, fontSize: 100, color: colors.sindoor}}>বধূবরণ</div>
        <div style={{fontFamily: fonts.body, fontSize: 44, color: colors.ink}}>লক্ষ্মীর পদচিহ্নে নতুন ঘরে</div>
      </Rise>
    </AbsoluteFill>
  );
};

// ---------- 6. Families ----------

const FamilyCard: React.FC<{fam: typeof invite.groomFamily; delay: number; align: 'left' | 'right'}> = ({fam, delay, align}) => {
  const anim = useRise(delay, 80);
  return (
    <div
      style={{
        ...anim,
        alignSelf: align === 'left' ? 'flex-start' : 'flex-end',
        textAlign: 'center',
        width: 720,
        margin: '0 70px',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          background: colors.sindoor,
          color: '#fff4d6',
          fontFamily: fonts.label,
          fontWeight: 600,
          fontSize: 48,
          padding: '6px 54px',
          borderRadius: 60,
          border: `4px solid ${colors.gold}`,
        }}
      >
        {fam.heading}
      </div>
      <div style={{fontFamily: fonts.body, fontSize: 50, color: colors.green, marginTop: 18}}>{fam.person}</div>
      <div style={{fontFamily: fonts.body, fontSize: 42, color: colors.sindoor, marginTop: 6}}>{fam.father}</div>
      <div style={{fontFamily: fonts.body, fontSize: 42, color: colors.sindoor}}>{fam.mother}</div>
      <div style={{fontFamily: fonts.body, fontSize: 36, color: colors.ink, marginTop: 6}}>{fam.place}</div>
    </div>
  );
};

export const FamiliesScene: React.FC = () => (
  <AbsoluteFill>
    <PaperBg />
    <Curtains />
    <AbsoluteFill style={{flexDirection: 'column', justifyContent: 'center', gap: 120, paddingTop: 120}}>
      <FamilyCard fam={invite.groomFamily} delay={10} align="right" />
      <div style={{alignSelf: 'center', opacity: 0.9}}>
        <Marigold size={70} />
      </div>
      <FamilyCard fam={invite.brideFamily} delay={40} align="left" />
    </AbsoluteFill>
    <Rise delay={60} style={{position: 'absolute', bottom: 20, left: -10}}>
      <Kalash size={200} />
    </Rise>
    <Rise delay={66} style={{position: 'absolute', bottom: 20, right: -10}}>
      <Kalash size={200} />
    </Rise>
  </AbsoluteFill>
);

// ---------- 7. Bengali letter + নির্ঘণ্ট ----------

export const LetterScene: React.FC = () => {
  const frame = useCurrentFrame();
  const scroll = interpolate(frame, [150, 270], [0, -330], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  return (
    <AbsoluteFill>
      <PaperBg />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 260, transform: `translateY(${scroll}px)`}}>
        <div style={{width: 900, textAlign: 'center', fontFamily: fonts.body, color: colors.ink}}>
          <Rise delay={4}>
            <div style={{fontSize: 40, color: colors.sindoor, marginBottom: 20}}>{invite.blessing}</div>
          </Rise>
          {invite.letterBn.map((p, i) => (
            <Rise key={i} delay={14 + i * 16}>
              <p style={{fontSize: 40, lineHeight: 1.6, margin: '0 0 18px', color: i === 1 ? colors.sindoor : colors.ink}}>{p}</p>
            </Rise>
          ))}
          <Rise delay={80}>
            <div style={{fontSize: 40, lineHeight: 1.5, marginTop: 10, color: colors.green}}>
              {invite.hostsBn.map((h) => (
                <div key={h}>{h}</div>
              ))}
            </div>
          </Rise>
          <Rise delay={110}>
            <div
              style={{
                marginTop: 50,
                border: `4px solid ${colors.goldDeep}`,
                borderRadius: 24,
                padding: '24px 30px 30px',
                background: 'rgba(255,248,230,0.7)',
              }}
            >
              <div
                style={{
                  display: 'inline-block',
                  background: colors.sindoor,
                  color: '#fff4d6',
                  fontFamily: fonts.title,
                  fontSize: 58,
                  padding: '0 50px',
                  borderRadius: 14,
                  marginTop: -60,
                }}
              >
                নির্ঘণ্ট
              </div>
              {invite.events.map((e) => (
                <div key={e.nameBn} style={{marginTop: 22}}>
                  <div style={{fontSize: 46, color: colors.sindoor, fontFamily: fonts.label, fontWeight: 600}}>{e.nameBn}</div>
                  <div style={{fontSize: 40}}>{e.dateBn}</div>
                  <div style={{fontSize: 38, color: colors.green}}>{e.detailBn}</div>
                </div>
              ))}
              <div style={{marginTop: 26, fontSize: 40, color: colors.deepRed}}>
                {invite.venueBn.map((v) => (
                  <div key={v}>{v}</div>
                ))}
                <div style={{marginTop: 14}}>
                  {invite.receptionVenueBn.map((v) => (
                    <div key={v}>{v}</div>
                  ))}
                </div>
              </div>
            </div>
          </Rise>
        </div>
      </AbsoluteFill>
      <Curtains drapes={false} />
    </AbsoluteFill>
  );
};

// ---------- 8. English reception card ----------

export const EnglishScene: React.FC = () => {
  const e = invite.english;
  const line: React.CSSProperties = {borderTop: `2px solid ${colors.goldDeep}`, borderBottom: `2px solid ${colors.goldDeep}`, padding: '8px 26px'};
  return (
    <AbsoluteFill>
      <PaperBg />
      <Curtains drapes={false} />
      <Center style={{paddingTop: 140, fontFamily: fonts.serif, color: colors.sindoor}}>
        <Rise delay={6}>
          <div style={{fontSize: 50, fontWeight: 600}}>{e.hosts}</div>
        </Rise>
        <Rise delay={16}>
          <div style={{fontSize: 44, lineHeight: 1.45, color: colors.ink, whiteSpace: 'pre-line', marginTop: 16}}>{e.request}</div>
        </Rise>
        <Rise delay={28}>
          <div style={{fontFamily: fonts.script, fontSize: 120, color: colors.green, margin: '10px 0'}}>{e.event}</div>
        </Rise>
        <Rise delay={38}>
          <div style={{fontSize: 44, color: colors.ink}}>{e.ofOur}</div>
          <div style={{fontFamily: fonts.script, fontSize: 96, color: colors.sindoor}}>
            {invite.groom.en} <span style={{fontSize: 64, color: colors.goldDeep}}>with</span> {invite.bride.en}
          </div>
          <div style={{fontSize: 40, color: colors.ink}}>{e.brideParents}</div>
        </Rise>
        <Rise delay={54} style={{marginTop: 40}}>
          <div style={{fontSize: 52, fontWeight: 600, color: colors.goldDeep}}>{e.month}</div>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, color: colors.ink}}>
            <div style={{...line, fontSize: 42}}>{e.day}</div>
            <div style={{fontSize: 130, fontWeight: 600, color: colors.sindoor, lineHeight: 1}}>{e.date}</div>
            <div style={{...line, fontSize: 42}}>{e.time}</div>
          </div>
          <div style={{fontSize: 46, color: colors.goldDeep}}>{e.year}</div>
        </Rise>
        <Rise delay={68} style={{marginTop: 30}}>
          {e.venue.map((v, i) => (
            <div key={v} style={{fontSize: i === 0 ? 54 : 42, fontWeight: i === 0 ? 600 : 500, color: i === 0 ? colors.deepRed : colors.ink}}>
              {v}
            </div>
          ))}
        </Rise>
      </Center>
    </AbsoluteFill>
  );
};

// ---------- 9. Ending ----------

export const EndScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const badge = spring({frame: frame - 8, fps, config: {damping: 11}});
  return (
    <AbsoluteFill>
      <RedBokeh seed="end" />
      <Festoon y={-30} />
      <Garland x={60} count={14} sway={2} />
      <Garland x={1020} count={14} sway={2} />
      <Center style={{top: -120}}>
        <div
          style={{
            transform: `scale(${badge})`,
            background: colors.cream,
            borderRadius: '46% 54% 50% 50% / 52% 46% 54% 48%',
            padding: '80px 110px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
          }}
        >
          <div style={{fontFamily: fonts.title, fontSize: 170, color: colors.sindoor, lineHeight: 1}}>{invite.endingBn}</div>
          <div style={{fontFamily: fonts.script, fontSize: 64, color: colors.green, marginTop: 10}}>
            {invite.groom.en} & {invite.bride.en}
          </div>
        </div>
      </Center>
      <Rise delay={30} style={{position: 'absolute', top: 1250, width: '100%', textAlign: 'center'}}>
        <div style={{fontFamily: fonts.body, fontSize: 50, ...goldText}}>{invite.contact}</div>
      </Rise>
      <div style={{position: 'absolute', bottom: 40, left: 430}}>
        <HolyFire size={220} />
      </div>
      <FallingPetals count={20} seed="end" />
    </AbsoluteFill>
  );
};
