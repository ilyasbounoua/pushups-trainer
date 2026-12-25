import Svg, { Circle, G, Path } from 'react-native-svg';

import type { Surface } from '@/theme';
import { useElapsed } from '@/useElapsed';

const LOOP_MS = 2400;
const ARMS_DOWN = 0.3;
const ARMS_UP = 2.7;
const UPPER_ARM = 31;
const FOREARM = 29;

function arm(side: 1 | -1, angle: number) {
  const x = 100 + side * 21;
  const y = 72;
  const reach = (length: number) =>
    `${x + side * Math.sin(angle) * length} ${y + Math.cos(angle) * length}`;
  return {
    upper: `M${x} ${y}L${reach(UPPER_ARM)}`,
    fore: `M${reach(UPPER_ARM)}L${reach(UPPER_ARM + FOREARM)}`,
  };
}

type Props = { surface: Surface; height: number };

export function WarmupFigure({ surface, height }: Props) {
  const lift = (1 - Math.cos((useElapsed() / LOOP_MS) * 2 * Math.PI)) / 2;
  const angle = ARMS_DOWN + (ARMS_UP - ARMS_DOWN) * lift;
  const arms = [arm(-1, angle), arm(1, angle)];
  return (
    <Svg width="100%" height={height} viewBox="0 4 200 192" fill="none">
      <G stroke={surface.ink} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M87 74H113L109 112H91Z" strokeWidth={22} fill={surface.ink} />
        <Path d="M92 116L84 152M108 116L116 152" strokeWidth={20} />
        <Path d="M84 152L80 182M116 152L120 182" strokeWidth={14} />
        <Path d="M20 192H180" strokeWidth={4} />
      </G>
      <Circle cx={100} cy={36} r={17} fill={surface.ink} />
      <G stroke={surface.shade} strokeLinecap="round">
        {arms.map(({ upper, fore }, i) => (
          <G key={i}>
            <Path d={upper} strokeWidth={15} />
            <Path d={fore} strokeWidth={12} />
          </G>
        ))}
      </G>
    </Svg>
  );
}
