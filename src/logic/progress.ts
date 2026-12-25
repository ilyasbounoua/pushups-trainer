import { getPlan, planForResult } from './plans';
import type { Progress, Rating } from './types';

export const BREAK_AFTER_TEST = 2;

export function addDays(at: number, days: number): number {
  const date = new Date(at);
  date.setDate(date.getDate() + days);
  return date.getTime();
}

export function startLevel(level: number, now: number): Progress {
  return { level, step: 0, nextAt: now };
}

export function afterTest(reps: number, now: number): Progress {
  return { level: planForResult(reps).level, step: 0, nextAt: addDays(now, BREAK_AFTER_TEST) };
}

export function afterWorkout(level: number, day: number, rating: Rating, now: number): Progress {
  const nextAt = addDays(now, getPlan(level).breaks[day - 1]);
  if (rating === 'tooHard') return { level: Math.max(1, level - 1), step: 0, nextAt };
  if (rating === 'repeat') return { level, step: day - 1, nextAt };
  return { level, step: day, nextAt };
}

export function isTestDue(progress: Progress): boolean {
  return progress.step >= getPlan(progress.level).days.length;
}

export function stepCount(level: number): number {
  return getPlan(level).days.length + 1;
}

export function progressPercent(progress: Progress): number {
  return Math.round((progress.step / stepCount(progress.level)) * 100);
}

export function progressText(progress: Progress): string {
  const total = getPlan(progress.level).days.length;
  if (isTestDue(progress)) return `All ${total} workouts done, now the test`;
  return `${progress.step} of ${total} workouts done, then a test`;
}

export function sessionName(progress: Progress): string {
  return isTestDue(progress) ? 'Test' : `Level ${progress.level}, day ${progress.step + 1}`;
}
