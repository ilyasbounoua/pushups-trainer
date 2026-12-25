export type Entry = {
  id: number;
  kind: 'test' | 'workout';
  at: number;
  level: number;
  day: number | null;
  reps: number[];
};

export type Progress = {
  level: number;
  step: number;
  nextAt: number;
};

export type Rating = 'tooHard' | 'repeat' | 'ok';
