import React from 'react';
import {AbsoluteFill, Audio, getStaticFiles, interpolate, staticFile, useVideoConfig} from 'remotion';
import {TransitionSeries, linearTiming, type TransitionPresentation} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import {invite} from './data';
import {FPS} from './theme';
import {
  AlponaScene,
  CoupleScene,
  EndScene,
  EnglishScene,
  FamiliesScene,
  FootprintsScene,
  LetterScene,
  NamesScene,
  StageScene,
  TitleScene,
} from './scenes/Scenes';

const T = 15; // transition length in frames

// Scene order and length (frames at 30fps). Adjust to match the music beats.
const scenes = [
  {C: TitleScene, d: 240},
  {C: NamesScene, d: 165},
  {C: CoupleScene, d: 180},
  {C: AlponaScene, d: 120},
  {C: FootprintsScene, d: 180},
  {C: StageScene, d: 150},
  {C: FamiliesScene, d: 180},
  {C: LetterScene, d: 300},
  {C: EnglishScene, d: 210},
  {C: EndScene, d: 150},
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const transitions: TransitionPresentation<any>[] = [fade(), wipe({direction: 'from-bottom'}), fade(), fade(), slide({direction: 'from-right'}), fade(), fade(), slide({direction: 'from-bottom'}), fade()];

export const TOTAL_FRAMES = scenes.reduce((a, s) => a + s.d, 0) - T * (scenes.length - 1);

export const Invitation: React.FC = () => {
  const {durationInFrames} = useVideoConfig();
  const hasMusic = getStaticFiles().some((f) => f.name === invite.musicFile);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <TransitionSeries>
        {scenes.map(({C, d}, i) => (
          <React.Fragment key={i}>
            <TransitionSeries.Sequence durationInFrames={d}>
              <C />
            </TransitionSeries.Sequence>
            {i < scenes.length - 1 ? (
              <TransitionSeries.Transition presentation={transitions[i]} timing={linearTiming({durationInFrames: T})} />
            ) : null}
          </React.Fragment>
        ))}
      </TransitionSeries>
      {hasMusic ? (
        <Audio
          src={staticFile(invite.musicFile)}
          trimBefore={Math.round(invite.musicStartSeconds * FPS)}
          volume={(f) => interpolate(f, [0, 20, durationInFrames - 45, durationInFrames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      ) : null}
    </AbsoluteFill>
  );
};
