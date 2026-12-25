import { strFromU8, unzipSync } from 'fflate';

import { axisTicks, daysInMonth, monthPoints } from '@/logic/chart';
import { buildExport, toCsv, toJson } from '@/logic/export';
import { formatDay, formatNumber, formatTime, splitTime, withTime } from '@/logic/format';
import { getPlan, PLANS, planForResult } from '@/logic/plans';
import { addDays, afterTest, afterWorkout, isTestDue, progressPercent, progressText } from '@/logic/progress';
import { advance, changeReps, REST_MS, startSession, tick } from '@/logic/session';
import { DEFAULT_SETTINGS } from '@/logic/settings';
import { computeStats } from '@/logic/stats';
import type { Entry } from '@/logic/types';

const NOW = new Date(2026, 11, 24, 10, 0).getTime();
const at = (day: number) => new Date(2026, 11, day, 10, 0).getTime();

describe('plans', () => {
  test('cover every result without gaps', () => {
    PLANS.forEach((plan, i) => {
      expect(plan.level).toBe(i + 1);
      expect(plan.min).toBe(i === 0 ? 0 : PLANS[i - 1].max + 1);
      expect(plan.breaks).toHaveLength(plan.days.length);
    });
  });

  test('have the right number of days and sets', () => {
    PLANS.forEach((plan) => {
      const sets = plan.days.map((day) => day.length);
      expect(sets).toEqual(plan.level < 9 ? [5, 5, 5, 5, 5, 5] : [5, 9, 9]);
    });
  });

  test.each([
    [0, 1],
    [5, 1],
    [6, 2],
    [20, 4],
    [21, 5],
    [100, 12],
    [150, 12],
  ])('a result of %i gives level %i', (reps, level) => {
    expect(planForResult(reps).level).toBe(level);
  });
});

describe('progress', () => {
  test('a test schedules day 1 two days later', () => {
    expect(afterTest(17, NOW)).toEqual({ level: 4, step: 0, nextAt: at(26) });
  });

  test('each rating leads to the right step', () => {
    expect(afterWorkout(4, 3, 'ok', NOW)).toEqual({ level: 4, step: 3, nextAt: at(26) });
    expect(afterWorkout(4, 3, 'repeat', NOW)).toEqual({ level: 4, step: 2, nextAt: at(26) });
    expect(afterWorkout(4, 3, 'tooHard', NOW)).toEqual({ level: 3, step: 0, nextAt: at(26) });
    expect(afterWorkout(1, 2, 'tooHard', NOW)).toEqual({ level: 1, step: 0, nextAt: at(25) });
  });

  test('the last day leads to a test', () => {
    expect(isTestDue(afterWorkout(4, 5, 'ok', NOW))).toBe(false);
    expect(isTestDue(afterWorkout(4, 6, 'ok', NOW))).toBe(true);
    expect(isTestDue(afterWorkout(9, 3, 'ok', NOW))).toBe(true);
  });

  test('percentages count the final test as a step', () => {
    expect(progressPercent({ level: 9, step: 1, nextAt: 0 })).toBe(25);
    expect(progressPercent({ level: 3, step: 5, nextAt: 0 })).toBe(71);
  });

  test('adding days keeps the time across a clock change', () => {
    const date = new Date(addDays(new Date(2026, 9, 24, 10, 0).getTime(), 2));
    expect([date.getDate(), date.getHours()]).toEqual([26, 10]);
  });
});

describe('progress text', () => {
  test('counts the workouts, then announces the test', () => {
    const text = (level: number, step: number) => progressText({ level, step, nextAt: NOW });
    expect(text(1, 0)).toBe('0 of 6 workouts done, then a test');
    expect(text(1, 2)).toBe('2 of 6 workouts done, then a test');
    expect(text(12, 3)).toBe('All 3 workouts done, now the test');
  });
});

describe('session', () => {
  test('goes through warm-up, then a rest before every set', () => {
    let session = startSession(getPlan(9).days[1]);
    const phases = [session.phase];
    while (session.phase !== 'done') {
      session = advance(session, NOW);
      phases.push(session.phase);
    }
    expect(phases).toEqual(['warmup', ...Array(9).fill(['rest', 'work']).flat(), 'done']);
  });

  test('a rest ends on its end time', () => {
    const rest = advance(startSession([3, 2]), NOW);
    expect(tick(rest, NOW + REST_MS - 1).phase).toBe('rest');
    expect(tick(rest, NOW + REST_MS).phase).toBe('work');
    expect(tick(rest, NOW + REST_MS * 10)).toMatchObject({ phase: 'work', index: 0 });
  });

  test('changes only the current set, never below zero', () => {
    const target = [2, 5];
    const session = changeReps(startSession(target), -3);
    expect(session.reps).toEqual([0, 5]);
    expect(target).toEqual([2, 5]);
  });
});

describe('stats', () => {
  const entry = (kind: Entry['kind'], day: number, reps: number[]): Entry => ({
    id: day,
    kind,
    at: at(day),
    level: 1,
    day: kind === 'test' ? null : 1,
    reps,
  });

  test('are zero without entries', () => {
    expect(computeStats([], NOW)).toEqual({ total: 0, record: 0, average: 0 });
  });

  test('include the test in the total and record, not in the average', () => {
    const entries = [entry('test', 24, [6]), entry('workout', 24, [1, 1, 1, 1, 1])];
    expect(computeStats(entries, NOW)).toEqual({ total: 11, record: 6, average: 5 });
  });

  test('average counts every day since the first entry', () => {
    const entries = [entry('test', 21, [6]), entry('workout', 23, [10, 10])];
    expect(computeStats(entries, NOW).average).toBe(5);
  });

  test('numbers use thousands separators', () => {
    expect([5, 1248, 1234567].map(formatNumber)).toEqual(['5', '1,248', '1,234,567']);
  });
});

describe('formats', () => {
  test('dates', () => {
    expect((['text', 'dmy', 'mdy', 'ymd'] as const).map((format) => formatDay(at(4), format))).toEqual(
      ['Fri 4 Dec', '04-12-2026', '12-04-2026', '2026-12-04'],
    );
  });

  test('times', () => {
    const times = [0, 9, 12, 21].map((hour) => new Date(2026, 11, 24, hour, 5).getTime());
    expect(times.map((time) => formatTime(time, '24h'))).toEqual(['00:05', '09:05', '12:05', '21:05']);
    expect(times.map((time) => formatTime(time, '12h'))).toEqual([
      '12:05 AM',
      '9:05 AM',
      '12:05 PM',
      '9:05 PM',
    ]);
  });
});

describe('typed time', () => {
  const typed = (hours: string, minutes: string, half: 'AM' | 'PM' = 'AM') => ({ hours, minutes, half });
  const on24 = (hours: number, minutes: number) => new Date(2026, 11, 24, hours, minutes).getTime();

  test('sets the exact time on the same day', () => {
    expect(withTime(NOW, typed('18', '47'), '24h')).toBe(on24(18, 47));
    expect(withTime(NOW, typed('0', '5'), '24h')).toBe(on24(0, 5));
    expect(withTime(NOW, typed('6', '47', 'PM'), '12h')).toBe(on24(18, 47));
    expect(withTime(NOW, typed('12', '00', 'AM'), '12h')).toBe(on24(0, 0));
    expect(withTime(NOW, typed('12', '00', 'PM'), '12h')).toBe(on24(12, 0));
  });

  test('rejects impossible or missing values', () => {
    expect(withTime(NOW, typed('24', '00'), '24h')).toBeNull();
    expect(withTime(NOW, typed('18', '60'), '24h')).toBeNull();
    expect(withTime(NOW, typed('13', '00'), '12h')).toBeNull();
    expect(withTime(NOW, typed('0', '30'), '12h')).toBeNull();
    expect(withTime(NOW, typed('', '30'), '24h')).toBeNull();
    expect(withTime(NOW, typed('8', ''), '24h')).toBeNull();
  });

  test('starts from the current time', () => {
    for (const format of ['24h', '12h'] as const) {
      for (const time of [on24(0, 7), on24(9, 30), on24(12, 0), on24(23, 59)]) {
        expect(withTime(time, splitTime(time, format), format)).toBe(time);
      }
    }
  });
});

describe('chart', () => {
  const entry = (time: Date): Entry => ({
    id: 1,
    kind: 'workout',
    at: time.getTime(),
    level: 1,
    day: 1,
    reps: [3, 4],
  });

  test('keeps only the chosen month, edges included', () => {
    const entries = [
      entry(new Date(2026, 10, 30, 23, 59)),
      entry(new Date(2026, 11, 1, 0, 0)),
      entry(new Date(2026, 11, 31, 23, 59)),
      entry(new Date(2027, 0, 1, 0, 0)),
    ];
    const points = monthPoints(entries, NOW);
    expect(points.map(({ day, total }) => [day, total])).toEqual([
      [1, 7],
      [31, 7],
    ]);
  });

  test('knows month lengths', () => {
    expect(daysInMonth(new Date(2028, 1, 10).getTime())).toBe(29);
    expect(daysInMonth(NOW)).toBe(31);
  });

  test('uses round ticks that reach the highest value', () => {
    expect(axisTicks(0)).toEqual([0, 1, 2, 3, 4]);
    expect(axisTicks(53)).toEqual([0, 20, 40, 60]);
    expect(axisTicks(451)).toEqual([0, 200, 400, 600]);
  });
});

describe('export', () => {
  const entries: Entry[] = [
    { id: 1, kind: 'test', at: at(22), level: 4, day: null, reps: [17] },
    { id: 2, kind: 'workout', at: at(24), level: 4, day: 1, reps: [10, 11, 10, 9, 13] },
  ];
  const data = { entries, progress: afterTest(17, NOW), settings: DEFAULT_SETTINGS };

  test('CSV has one row per entry', () => {
    expect(toCsv(entries).split('\r\n')).toEqual([
      'date,time,type,level,day,sets,total',
      '2026-12-22,10:00,test,4,,17,17',
      '2026-12-24,10:00,workout,4,1,10 11 10 9 13,53',
      '',
    ]);
  });

  test('JSON contains everything', () => {
    const json = JSON.parse(toJson(data, NOW));
    expect(json.entries).toHaveLength(2);
    expect(json.entries[1]).toMatchObject({ kind: 'workout', day: 1, total: 53 });
    expect(new Date(json.entries[1].at).getTime()).toBe(at(24));
    expect(json.progress).toMatchObject({ level: 4, step: 0 });
    expect(json.settings).toEqual(DEFAULT_SETTINGS);
  });

  test('ZIP contains the same two files', () => {
    const { name, bytes } = buildExport('zip', data, NOW);
    const files = unzipSync(bytes);
    expect(name).toBe('pushups-2026-12-24.zip');
    expect(Object.keys(files)).toEqual(['pushups-2026-12-24.json', 'pushups-2026-12-24.csv']);
    expect(strFromU8(files['pushups-2026-12-24.csv'])).toBe(toCsv(entries));
    expect(strFromU8(files['pushups-2026-12-24.json'])).toBe(toJson(data, NOW));
  });
});
