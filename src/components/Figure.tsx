import Svg, { Circle, G, Path } from 'react-native-svg';

import type { Surface } from '@/theme';
import { useElapsed } from '@/useElapsed';

type Point = [number, number];
type Pose = Record<'shoulder' | 'hip' | 'knee' | 'heel' | 'elbow' | 'hand' | 'head', Point>;

const UP: Pose = {
  shoulder: [92, 58],
  hip: [168, 78],
  knee: [218, 94],
  heel: [268, 112],
  elbow: [94, 92],
  hand: [88, 126],
  head: [62, 40],
};

const DOWN: Pose = {
  shoulder: [92, 100],
  hip: [168, 105],
  knee: [218, 109],
  heel: [268, 114],
  elbow: [126, 82],
  hand: [92, 126],
  head: [60, 92],
};

const LOOP_MS = 2400;

function poseAt(elapsed: number): Pose {
  const depth = (1 - Math.cos((elapsed / LOOP_MS) * 2 * Math.PI)) / 2;
  const mix = (joint: keyof Pose): Point => [
    UP[joint][0] + (DOWN[joint][0] - UP[joint][0]) * depth,
    UP[joint][1] + (DOWN[joint][1] - UP[joint][1]) * depth,
  ];
  return {
    shoulder: mix('shoulder'),
    hip: mix('hip'),
    knee: mix('knee'),
    heel: mix('heel'),
    elbow: mix('elbow'),
    hand: mix('hand'),
    head: mix('head'),
  };
}

const line = (...points: Point[]) => `M${points.map(([x, y]) => `${x} ${y}`).join('L')}`;

type Props = { surface: Surface; height: number };

export function Figure({ surface, height }: Props) {
  const pose = poseAt(useElapsed());
  const { shoulder, hip, knee, heel, elbow, hand, head } = pose;
  return (
    <Svg width="100%" height={height} viewBox="30 18 270 122" fill="none">
      <G stroke={surface.ink} strokeLinecap="round" strokeLinejoin="round">
        <Path d={line(shoulder, hip)} strokeWidth={30} />
        <Path d={line(hip, knee)} strokeWidth={23} />
        <Path d={line(knee, heel)} strokeWidth={16} />
        <Path d={line(heel, [heel[0] + 5, 127])} strokeWidth={11} />
        <Path d="M32 136H298" strokeWidth={4} />
      </G>
      <Circle cx={head[0]} cy={head[1]} r={17} fill={surface.ink} />
      <G stroke={surface.shade} strokeLinecap="round" strokeLinejoin="round">
        <Path d={line(shoulder, elbow)} strokeWidth={15} />
        <Path d={line(elbow, hand)} strokeWidth={12} />
        <Path d={line(hand, [hand[0] - 13, 127])} strokeWidth={9} />
      </G>
    </Svg>
  );
}
