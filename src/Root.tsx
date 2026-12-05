import React from 'react';
import {Composition} from 'remotion';
import {Invitation, TOTAL_FRAMES} from './Invitation';
import {MeyeIntro, MEYE_INTRO_FRAMES} from './meye/MeyeIntro';
import {MeyeFrame1, MEYE_FRAME1_FRAMES} from './meye/MeyeFrame1';
import {FPS, HEIGHT, WIDTH} from './theme';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Invitation" component={Invitation} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="MeyeIntro" component={MeyeIntro} durationInFrames={MEYE_INTRO_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="MeyeFrame1" component={MeyeFrame1} durationInFrames={MEYE_FRAME1_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
