import type { Entry } from './types';

export function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

function dayNumber(at: number): number {
  const date = new Date(at);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

export function daysBetween(from: number, to: number): number {
  return dayNumber(to) - dayNumber(from);
}

export function computeStats(entries: Entry[], now: number) {
  const totals = entries.map((entry) => sum(entry.reps));
  const workouts = sum(entries.filter((e) => e.kind === 'workout').map((e) => sum(e.reps)));
  const first = Math.min(now, ...entries.map((entry) => entry.at));
  return {
    total: sum(totals),
    record: Math.max(0, ...totals),
    average: Math.round(workouts / (daysBetween(first, now) + 1)),
  };
}
