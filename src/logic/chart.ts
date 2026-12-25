import { sum } from './stats';
import type { Entry } from './types';

export type ChartPoint = { entry: Entry; day: number; total: number };

export function monthStart(at: number, offset = 0): number {
  const date = new Date(at);
  return new Date(date.getFullYear(), date.getMonth() + offset, 1).getTime();
}

export function daysInMonth(at: number): number {
  const date = new Date(at);
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function monthPoints(entries: Entry[], month: number): ChartPoint[] {
  const start = monthStart(month);
  const end = monthStart(month, 1);
  return entries
    .filter((entry) => entry.at >= start && entry.at < end)
    .map((entry) => ({ entry, day: new Date(entry.at).getDate(), total: sum(entry.reps) }));
}

export function axisTicks(max: number): number[] {
  const rough = Math.max(max, 4) / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? rough;
  const count = Math.ceil(Math.max(max, 4) / step);
  return Array.from({ length: count + 1 }, (_, i) => i * step);
}
