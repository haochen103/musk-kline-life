import React from 'react';
import {Composition} from 'remotion';
import {MuskKlineLife} from './Main';
import {L} from './theme';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="MuskKlineLife"
      component={MuskKlineLife}
      durationInFrames={4260}
      fps={30}
      width={L.W}
      height={L.H}
    />
  </>
);