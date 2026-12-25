import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';

import { deleteHistory, loadEntries, loadState, saveEntry, saveState } from '@/db';
import { afterTest, afterWorkout, sessionName, startLevel } from '@/logic/progress';
import { DEFAULT_SETTINGS, type Settings } from '@/logic/settings';
import type { Entry, Progress } from '@/logic/types';
import { setReminder } from '@/notifications';

type Data = { entries: Entry[]; progress: Progress | null; settings: Settings };

type Store = Data & {
  finishTest: (reps: number) => Promise<void>;
  finishWorkout: (level: number, day: number, reps: number[]) => Promise<void>;
  setProgress: (progress: Progress) => Promise<void>;
  selectLevel: (level: number) => Promise<void>;
  changeSettings: (change: Partial<Settings>) => Promise<void>;
  reset: () => Promise<void>;
};

const StoreContext = createContext<Store | null>(null);

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore needs a StoreProvider');
  return store;
}

export function StoreProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [data, setData] = useState<Data | null>(null);

  useEffect(() => {
    Promise.all([
      loadEntries(db),
      loadState<Progress>(db, 'progress'),
      loadState<Partial<Settings>>(db, 'settings'),
    ]).then(([entries, progress, settings]) =>
      setData({ entries, progress, settings: { ...DEFAULT_SETTINGS, ...settings } }),
    );
  }, [db]);

  const progress = data?.progress;
  const reminders = data?.settings.reminders;

  useEffect(() => {
    if (progress === undefined) return;
    if (progress && reminders) setReminder(progress.nextAt, sessionName(progress));
    else setReminder(null, '');
  }, [progress, reminders]);

  if (!data) return null;

  const update = (change: (data: Data) => Partial<Data>) =>
    setData((current) => current && { ...current, ...change(current) });

  const add = async (entry: Omit<Entry, 'id'>, progress: Progress) => {
    const saved = await saveEntry(db, entry, progress);
    update(({ entries }) => ({ entries: [...entries, saved], progress }));
  };

  const setProgress = async (progress: Progress) => {
    await saveState(db, 'progress', progress);
    update(() => ({ progress }));
  };

  const store: Store = {
    ...data,
    finishTest: (reps) => {
      const at = Date.now();
      const progress = afterTest(reps, at);
      return add({ kind: 'test', at, level: progress.level, day: null, reps: [reps] }, progress);
    },
    finishWorkout: (level, day, reps) => {
      const at = Date.now();
      return add({ kind: 'workout', at, level, day, reps }, afterWorkout(level, day, 'ok', at));
    },
    setProgress,
    selectLevel: (level) => setProgress(startLevel(level, Date.now())),
    changeSettings: async (change) => {
      const settings = { ...data.settings, ...change };
      update(() => ({ settings }));
      await saveState(db, 'settings', settings);
    },
    reset: async () => {
      await deleteHistory(db);
      update(() => ({ entries: [], progress: null }));
    },
  };

  return <StoreContext value={store}>{children}</StoreContext>;
}
