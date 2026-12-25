import { Pressable, StyleSheet, View } from 'react-native';

import { Display, Tint } from '@/components/ui';
import type { Surface } from '@/theme';

type Props<T extends string> = {
  surface: Surface;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  columns: number;
};

export function Choices<T extends string>({
  surface,
  options,
  value,
  onChange,
  columns,
}: Props<T>) {
  return (
    <View accessibilityRole="radiogroup" style={styles.group}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={[styles.option, { flexBasis: `${100 / columns - 4}%` }]}
          >
            <Tint surface={surface} amount={0.15} solid={selected} />
            <Display surface={surface} size={18} color={selected ? surface.onAccent : surface.ink}>
              {option.label}
            </Display>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { flexGrow: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
});
