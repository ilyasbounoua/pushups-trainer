import type { DateFormat, TimeFormat } from './settings';
import { daysBetween } from './stats';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const pad = (n: number) => String(n).padStart(2, '0');

export function formatDay(at: number, format: DateFormat): string {
  const date = new Date(at);
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();
  if (format === 'dmy') return `${day}-${month}-${year}`;
  if (format === 'mdy') return `${month}-${day}-${year}`;
  if (format === 'ymd') return `${year}-${month}-${day}`;
  return `${WEEKDAYS[date.getDay()].slice(0, 3)} ${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}`;
}

export function formatRelativeDay(at: number, now: number, format: DateFormat): string {
  const days = daysBetween(now, at);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return formatDay(at, format);
}

export function formatTime(at: number, format: TimeFormat): string {
  const date = new Date(at);
  const hours = date.getHours();
  const minutes = pad(date.getMinutes());
  if (format === '24h') return `${pad(hours)}:${minutes}`;
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? 'AM' : 'PM'}`;
}

export type HalfDay = 'AM' | 'PM';
export type TypedTime = { hours: string; minutes: string; half: HalfDay };

export function splitTime(at: number, format: TimeFormat): TypedTime {
  const [hours, minutes] = formatTime(at, format).split(/[: ]/);
  return { hours, minutes, half: new Date(at).getHours() < 12 ? 'AM' : 'PM' };
}

export function withTime(at: number, typed: TypedTime, format: TimeFormat): number | null {
  if (!typed.hours || !typed.minutes) return null;
  const hours = Number(typed.hours);
  const minutes = Number(typed.minutes);
  const valid = format === '24h' ? hours <= 23 : hours >= 1 && hours <= 12;
  if (!valid || minutes > 59) return null;
  const date = new Date(at);
  date.setHours(format === '24h' ? hours : (hours % 12) + (typed.half === 'PM' ? 12 : 0), minutes, 0, 0);
  return date.getTime();
}

export function formatMonth(at: number): string {
  const date = new Date(at);
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatNumber(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+$)/g, ',');
}
