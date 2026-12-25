import { useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path, Text } from 'react-native-svg';

import { Body } from '@/components/ui';
import { axisTicks, daysInMonth, type ChartPoint } from '@/logic/chart';
import { formatDay } from '@/logic/format';
import { useStore } from '@/store';
import type { Surface } from '@/theme';

const HEIGHT = 300;
const LEFT = 40;
const RIGHT = 14;
const TOP = 14;
const BOTTOM = 28;

type Props = { surface: Surface; month: number; points: ChartPoint[] };

export function Chart({ surface, month, points }: Props) {
  const { settings } = useStore();
  const [width, setWidth] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const days = daysInMonth(month);
  const ticks = axisTicks(Math.max(0, ...points.map((point) => point.total)));
  const top = ticks[ticks.length - 1];
  const x = (day: number) => LEFT + ((day - 1) / (days - 1)) * (width - LEFT - RIGHT);
  const y = (total: number) => TOP + (1 - total / top) * (HEIGHT - TOP - BOTTOM);

  const workouts = points.filter(({ entry }) => entry.kind === 'workout');
  const line = workouts.map(({ day, total }) => `${x(day)} ${y(total)}`).join('L');
  const selected = points.find(({ entry }) => entry.id === selectedId) ?? points.at(-1);

  const select = (touchX: number, touchY: number) => {
    const distance = ({ day, total }: ChartPoint) =>
      Math.abs(x(day) - touchX) * 4 + Math.abs(y(total) - touchY);
    const nearest = points.toSorted((a, b) => distance(a) - distance(b))[0];
    if (nearest) setSelectedId(nearest.entry.id);
  };

  const describe = ({ entry, total }: ChartPoint) => {
    const what = entry.kind === 'test' ? 'Test' : `Level ${entry.level}, day ${entry.day}`;
    return `${formatDay(entry.at, settings.dateFormat)}: ${total} push-ups (${what})`;
  };

  return (
    <View>
      <Body surface={surface} style={styles.selected}>
        {selected ? describe(selected) : 'Nothing this month.'}
      </Body>
      <Pressable
        accessibilityLabel={points.map(describe).join('. ')}
        onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
        onPress={({ nativeEvent }) => select(nativeEvent.locationX, nativeEvent.locationY)}
        style={styles.plot}
      >
        {width > 0 && (
          <Svg width={width} height={HEIGHT} pointerEvents="none">
            {ticks.map((tick) => (
              <Line
                key={tick}
                x1={LEFT}
                x2={width - RIGHT}
                y1={y(tick)}
                y2={y(tick)}
                stroke={surface.ink}
                strokeOpacity={tick === 0 ? 0.6 : 0.2}
                strokeWidth={1}
              />
            ))}
            {ticks.map((tick) => (
              <Text
                key={tick}
                x={LEFT - 8}
                y={y(tick) + 4}
                fill={surface.ink}
                fontSize={13}
                fontFamily="sans-serif"
                textAnchor="end"
              >
                {tick}
              </Text>
            ))}
            {[1, 8, 15, 22, 29]
              .filter((day) => day <= days)
              .map((day) => (
                <Text
                  key={day}
                  x={x(day)}
                  y={HEIGHT - 8}
                  fill={surface.ink}
                  fontSize={13}
                  fontFamily="sans-serif"
                  textAnchor="middle"
                >
                  {day}
                </Text>
              ))}
            {selected && (
              <Line
                x1={x(selected.day)}
                x2={x(selected.day)}
                y1={TOP}
                y2={y(0)}
                stroke={surface.ink}
                strokeOpacity={0.5}
                strokeWidth={1}
              />
            )}
            {workouts.length > 1 && (
              <Path d={`M${line}`} stroke={surface.accent} strokeWidth={3} fill="none" />
            )}
            {points.map((point) => {
              const test = point.entry.kind === 'test';
              return (
                <Circle
                  key={point.entry.id}
                  cx={x(point.day)}
                  cy={y(point.total)}
                  r={point === selected ? 8 : 5.5}
                  fill={test ? surface.background : surface.accent}
                  stroke={test ? surface.ink : surface.background}
                  strokeWidth={test ? 2.5 : 2}
                />
              );
            })}
          </Svg>
        )}
      </Pressable>
      <View style={styles.legend}>
        <Legend surface={surface} label="Workout" />
        <Legend surface={surface} label="Test" hollow />
      </View>
    </View>
  );
}

type LegendProps = { surface: Surface; label: string; hollow?: boolean };

function Legend({ surface, label, hollow }: LegendProps) {
  return (
    <View style={styles.legendItem}>
      <Svg width={16} height={16}>
        <Circle
          cx={8}
          cy={8}
          r={5.5}
          fill={hollow ? surface.background : surface.accent}
          stroke={hollow ? surface.ink : surface.accent}
          strokeWidth={2.5}
        />
      </Svg>
      <Body surface={surface}>{label}</Body>
    </View>
  );
}

const styles = StyleSheet.create({
  selected: { textAlign: 'center', fontWeight: '700', minHeight: 24 },
  plot: { height: HEIGHT, marginTop: 8 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
