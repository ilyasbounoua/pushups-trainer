import type { SQLiteDatabase } from 'expo-sqlite';

import type { Entry, Progress } from '@/logic/types';

type Row = Omit<Entry, 'reps'> & { reps: string };

const VERSION = 1;

export async function migrate(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if ((row?.user_version ?? 0) >= VERSION) return;
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY NOT NULL,
      kind TEXT NOT NULL,
      at INTEGER NOT NULL,
      level INTEGER NOT NULL,
      day INTEGER,
      reps TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS state (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
    PRAGMA user_version = ${VERSION};
  `);
}

export async function loadEntries(db: SQLiteDatabase): Promise<Entry[]> {
  const rows = await db.getAllAsync<Row>('SELECT * FROM entries ORDER BY at, id');
  return rows.map((row) => ({ ...row, reps: JSON.parse(row.reps) }));
}

export async function loadState<T>(db: SQLiteDatabase, key: string): Promise<T | null> {
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM state WHERE key = ?', key);
  return row ? JSON.parse(row.value) : null;
}

export async function saveState(db: SQLiteDatabase, key: string, value: unknown) {
  await db.runAsync(
    'INSERT OR REPLACE INTO state (key, value) VALUES (?, ?)',
    key,
    JSON.stringify(value),
  );
}

export async function saveEntry(
  db: SQLiteDatabase,
  entry: Omit<Entry, 'id'>,
  progress: Progress,
): Promise<Entry> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      'INSERT INTO entries (kind, at, level, day, reps) VALUES (?, ?, ?, ?, ?)',
      entry.kind,
      entry.at,
      entry.level,
      entry.day,
      JSON.stringify(entry.reps),
    );
    id = result.lastInsertRowId;
    await saveState(db, 'progress', progress);
  });
  return { ...entry, id };
}

export async function deleteHistory(db: SQLiteDatabase) {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM entries');
    await db.runAsync("DELETE FROM state WHERE key = 'progress'");
  });
}
