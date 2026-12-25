import { strToU8, zipSync } from 'fflate';

import { formatDay, formatTime } from './format';
import type { Settings } from './settings';
import { sum } from './stats';
import type { Entry, Progress } from './types';

export type ExportFormat = 'json' | 'csv' | 'zip';

export type ExportData = { entries: Entry[]; progress: Progress | null; settings: Settings };

export type ExportFile = { name: string; type: string; bytes: Uint8Array<ArrayBuffer> };

export function toJson({ entries, progress, settings }: ExportData, now: number): string {
  const content = {
    app: 'Push-ups Trainer',
    version: 1,
    exportedAt: new Date(now).toISOString(),
    progress: progress && { ...progress, nextAt: new Date(progress.nextAt).toISOString() },
    settings,
    entries: entries.map(({ id, kind, at, level, day, reps }) => ({
      id,
      kind,
      at: new Date(at).toISOString(),
      level,
      day,
      reps,
      total: sum(reps),
    })),
  };
  return `${JSON.stringify(content, null, 2)}\n`;
}

export function toCsv(entries: Entry[]): string {
  const rows = entries.map(({ kind, at, level, day, reps }) =>
    [
      formatDay(at, 'ymd'),
      formatTime(at, '24h'),
      kind,
      level,
      day ?? '',
      reps.join(' '),
      sum(reps),
    ].join(','),
  );
  return ['date,time,type,level,day,sets,total', ...rows, ''].join('\r\n');
}

export function buildExport(format: ExportFormat, data: ExportData, now: number): ExportFile {
  const name = `pushups-${formatDay(now, 'ymd')}`;
  const json = strToU8(toJson(data, now));
  const csv = strToU8(toCsv(data.entries));
  if (format === 'json') return { name: `${name}.json`, type: 'application/json', bytes: json };
  if (format === 'csv') return { name: `${name}.csv`, type: 'text/csv', bytes: csv };
  const bytes = zipSync({ [`${name}.json`]: json, [`${name}.csv`]: csv });
  return { name: `${name}.zip`, type: 'application/zip', bytes };
}
