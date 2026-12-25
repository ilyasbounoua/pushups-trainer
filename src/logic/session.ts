export const REST_MS = 120_000;

export type Session = {
  phase: 'warmup' | 'rest' | 'work' | 'done';
  index: number;
  reps: number[];
  restEndsAt: number;
};

export function startSession(target: number[]): Session {
  return { phase: 'warmup', index: 0, reps: [...target], restEndsAt: 0 };
}

export function advance(session: Session, now: number): Session {
  switch (session.phase) {
    case 'warmup':
      return { ...session, phase: 'rest', restEndsAt: now + REST_MS };
    case 'rest':
      return { ...session, phase: 'work' };
    case 'work':
      return session.index === session.reps.length - 1
        ? { ...session, phase: 'done' }
        : { ...session, phase: 'rest', index: session.index + 1, restEndsAt: now + REST_MS };
    case 'done':
      return session;
  }
}

export function tick(session: Session, now: number): Session {
  return session.phase === 'rest' && now >= session.restEndsAt ? advance(session, now) : session;
}

export function changeReps(session: Session, delta: number): Session {
  const reps = session.reps.map((n, i) => (i === session.index ? Math.max(0, n + delta) : n));
  return { ...session, reps };
}
