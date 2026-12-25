import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { PropsWithChildren, ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/Icon';
import { DISPLAY_FONT, type Surface } from '@/theme';

type SurfaceProps = PropsWithChildren<{ surface: Surface }>;

type ScreenProps = SurfaceProps & { statusBar: 'light' | 'dark'; behind?: ReactNode };

export function Screen({ surface, statusBar, behind, children }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { backgroundColor: surface.background }]}>
      <StatusBar style={statusBar} />
      {behind}
      <View style={[styles.screen, { paddingTop: insets.top }]}>{children}</View>
    </View>
  );
}

type DisplayProps = SurfaceProps & { size: number; color?: string; style?: TextStyle };

export function Display({ surface, size, color, style, children }: DisplayProps) {
  return (
    <Text
      maxFontSizeMultiplier={1.2}
      style={[
        styles.display,
        { color: color ?? surface.ink, fontSize: size, lineHeight: Math.round(size * 1.25) },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const DIGIT_WIDTH = 0.51;
const COMMA_WIDTH = 0.25;

export function Huge({ surface, value }: { surface: Surface; value: string }) {
  const { width, height } = useWindowDimensions();
  const commas = value.split(',').length - 1;
  const ratio = commas * COMMA_WIDTH + (value.length - commas) * DIGIT_WIDTH;
  const size = Math.floor(Math.min(height * 0.3, (width - 40) / ratio));
  return (
    <Text
      allowFontScaling={false}
      numberOfLines={1}
      style={[
        styles.display,
        { color: surface.ink, fontSize: size, lineHeight: Math.round(size * 1.2) },
      ]}
    >
      {value}
    </Text>
  );
}

export function Body({ surface, style, children }: SurfaceProps & { style?: TextStyle }) {
  return <Text style={[styles.body, { color: surface.ink }, style]}>{children}</Text>;
}

type ButtonProps = {
  surface: Surface;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  bar?: boolean;
};

export function Button({ surface, label, onPress, disabled, bar }: ButtonProps) {
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        bar ? { paddingBottom: 14 + insets.bottom } : styles.rounded,
        { backgroundColor: surface.accent, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
      ]}
    >
      <Display surface={surface} size={bar ? 32 : 24} color={surface.onAccent}>
        {label}
      </Display>
    </Pressable>
  );
}

type IconButtonProps = {
  surface: Surface;
  name: IconName;
  label: string;
  onPress: () => void;
  filled?: boolean;
  disabled?: boolean;
};

export function IconButton({ surface, name, label, onPress, filled, disabled }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [filled ? styles.square : styles.icon, { opacity: disabled ? 0.3 : pressed ? 0.6 : 1 }]}
    >
      {filled && <Tint surface={surface} amount={0.15} />}
      <Icon name={name} color={surface.ink} size={filled ? 32 : 26} />
    </Pressable>
  );
}

type TintProps = { surface: Surface; amount: number; solid?: boolean };

export function Tint({ surface, amount, solid }: TintProps) {
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.rounded,
        { backgroundColor: solid ? surface.accent : surface.ink, opacity: solid ? 1 : amount },
      ]}
    />
  );
}

export function Card({ surface, style, children }: SurfaceProps & { style?: ViewStyle }) {
  return (
    <View style={[styles.card, style]}>
      <Tint surface={surface} amount={0.12} />
      {children}
    </View>
  );
}

export function Header({ surface, title }: { surface: Surface; title: string }) {
  return (
    <View style={styles.header}>
      <IconButton
        surface={surface}
        name="back"
        label="Back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      />
      <Display surface={surface} size={26}>
        {title}
      </Display>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  display: {
    fontFamily: DISPLAY_FONT,
    textAlign: 'center',
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  body: { fontSize: 16, lineHeight: 23 },
  button: { alignItems: 'center', paddingVertical: 14, paddingHorizontal: 20 },
  rounded: { borderRadius: 12 },
  icon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  square: { width: 68, height: 68, alignItems: 'center', justifyContent: 'center' },
  card: { padding: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, height: 60 },
});
