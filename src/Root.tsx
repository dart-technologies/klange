import React from 'react';
import {Composition, Sequence} from 'remotion';
import {DURATION_S, FPS, HEIGHT, WIDTH, sec} from './timeline';
import {Film} from './Film';

// The hinge in isolation (v5): the Brown closing → trough → phoenix (92s → 140s).
const HINGE_START = 113;
const HINGE_END = 138;

const Hinge: React.FC = () => (
  <Sequence from={-sec(HINGE_START)}>
    <Film />
  </Sequence>
);

export const Root: React.FC = () => (
  <>
    <Composition id="Animatic" component={Film} durationInFrames={sec(DURATION_S)}
      fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Hinge" component={Hinge} durationInFrames={sec(HINGE_END - HINGE_START)}
      fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
