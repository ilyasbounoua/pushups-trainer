export type ThemeName = 'blue' | 'orange' | 'yellow' | 'petrol';
export type DateFormat = 'text' | 'dmy' | 'mdy' | 'ymd';
export type TimeFormat = '24h' | '12h';

export type Settings = {
  theme: ThemeName;
  sound: boolean;
  vibration: boolean;
  reminders: boolean;
  dateFormat: DateFormat;
  timeFormat: TimeFormat;
};

export const DEFAULT_SETTINGS: Settings = {
  theme: 'blue',
  sound: true,
  vibration: true,
  reminders: true,
  dateFormat: 'text',
  timeFormat: '24h',
};
