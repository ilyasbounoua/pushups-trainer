import type { ThemeName } from '@/logic/settings';
import { useStore } from '@/store';

export type Surface = {
  background: string;
  ink: string;
  shade: string;
  accent: string;
  onAccent: string;
};

export type Theme = {
  label: string;
  home: Surface;
  work: Surface;
  rest: Surface;
  restLeft: string;
  statusBar: { home: 'light' | 'dark'; work: 'light' | 'dark'; rest: 'light' | 'dark' };
};

const blue: Surface = {
  background: '#1565C0',
  ink: '#FFFFFF',
  shade: '#B5D2F1',
  accent: '#FFFFFF',
  onAccent: '#1257A6',
};

const black: Surface = {
  background: '#141414',
  ink: '#FFFFFF',
  shade: '#A3A3A3',
  accent: '#FF8A1F',
  onAccent: '#141414',
};

const charcoal: Surface = {
  background: '#1F2226',
  ink: '#FFFFFF',
  shade: '#A9AEB5',
  accent: '#FFCC1A',
  onAccent: '#1B1D20',
};

const petrol: Surface = {
  background: '#0D4A50',
  ink: '#FFFFFF',
  shade: '#9CC7C9',
  accent: '#FFBD98',
  onAccent: '#0B3135',
};

const invert = (surface: Surface, shade: string): Surface => ({
  background: surface.accent,
  ink: surface.onAccent,
  shade,
  accent: surface.onAccent,
  onAccent: surface.accent,
});

export const THEMES: Record<ThemeName, Theme> = {
  blue: {
    label: 'Classic blue',
    home: blue,
    work: blue,
    rest: { ...blue, background: '#0A2342' },
    restLeft: '#154274',
    statusBar: { home: 'light', work: 'light', rest: 'light' },
  },
  orange: {
    label: 'Orange and black',
    home: black,
    work: invert(black, '#6B3300'),
    rest: black,
    restLeft: '#2E2A27',
    statusBar: { home: 'light', work: 'dark', rest: 'light' },
  },
  yellow: {
    label: 'Yellow and charcoal',
    home: charcoal,
    work: invert(charcoal, '#7D6200'),
    rest: charcoal,
    restLeft: '#373C42',
    statusBar: { home: 'light', work: 'dark', rest: 'light' },
  },
  petrol: {
    label: 'Petrol and peach',
    home: petrol,
    work: petrol,
    rest: { ...invert(petrol, '#7A4A30'), background: '#E39468' },
    restLeft: '#FFBD98',
    statusBar: { home: 'light', work: 'light', rest: 'dark' },
  },
};

export function useTheme(): Theme {
  return THEMES[useStore().settings.theme];
}

export const DISPLAY_FONT = 'Anton_400Regular';
