import { setAudioModeAsync } from 'expo-audio';
import { useKeepAwake } from 'expo-keep-awake';
import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';

import { Dialog } from '@/components/Dialog';
import { Figure } from '@/components/Figure';
import { Body, Button, Display, Huge, IconButton, Screen, Tint } from '@/components/ui';
import { WarmupFigure } from '@/components/WarmupFigure';
import { getPlan } from '@/logic/plans';
import { isTestDue } from '@/logic/progress';
import { advance, changeReps, REST_MS, startSession, tick, type Session } from '@/logic/session';
import { clearRestAlert, setRestAlert } from '@/notifications';
import { useStore } from '@/store';
import { useTheme, type Surface } from '@/theme';
import { useSignal } from '@/useSignal';

const LATE_MS = 3000;

export default function Workout() {
  const { progress } = useStore();
  const [initial] = useState(progress);
  if (!initial || isTestDue(initial)) return <Redirect href="/test" />;
  return <Training level={initial.level} day={initial.step + 1} />;
}

function Training({ level, day }: { level: number; day: number }) {
  useKeepAwake();
  const theme = useTheme();
  const { settings, changeSettings, finishWorkout } = useStore();
  const soundOn = settings.sound;
  const signal = useSignal(require('../../assets/sounds/step.wav'));
  const [session, setSession] = useState(() => startSession(getPlan(level).days[day - 1]));
  const [now, setNow] = useState(() => Date.now());
  const [saving, setSaving] = useState(false);
  const [stopping, setStopping] = useState(false);
  const { phase, index, reps, restEndsAt } = session;
  const target = reps[index];

  useEffect(() => {
    setAudioModeAsync({ interruptionMode: 'duckOthers' });
  }, []);

  useFocusEffect(
    useCallback(() => {
      const listener = BackHandler.addEventListener('hardwareBackPress', () => {
        setStopping(true);
        return true;
      });
      return () => listener.remove();
    }, []),
  );

  useEffect(() => {
    if (phase !== 'rest') return;
    setRestAlert(restEndsAt, `Next: ${target} push-ups`);
    return () => {
      clearRestAlert();
    };
  }, [phase, restEndsAt, target]);

  const go = async (next: Session) => {
    if (next.phase === 'done') {
      setSaving(true);
      await finishWorkout(level, day, next.reps);
      router.replace('/complete');
      return;
    }
    signal();
    setNow(Date.now());
    setSession(next);
  };

  useEffect(() => {
    if (phase !== 'rest') return;
    const timer = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (tick(session, time) === session) return;
      if (time - restEndsAt < LATE_MS) signal();
      setSession(tick(session, time));
    }, 200);
    return () => clearInterval(timer);
  });

  const resting = phase === 'rest';
  const surface = resting ? theme.rest : theme.work;
  const left = Math.max(0, restEndsAt - now);
  const labels = { warmup: "I'm warm", rest: 'Skip rest', work: 'Done', done: 'Done' };

  return (
    <Screen
      surface={surface}
      statusBar={resting ? theme.statusBar.rest : theme.statusBar.work}
      behind={
        resting && (
          <View
            style={[
              styles.left,
              { backgroundColor: theme.restLeft, height: `${(left / REST_MS) * 100}%` },
            ]}
          />
        )
      }
    >
      <View style={styles.header}>
        <IconButton surface={surface} name="close" label="Stop workout" onPress={() => setStopping(true)} />
        <Display surface={surface} size={24}>
          Level {level} Day {day}
        </Display>
        <IconButton
          surface={surface}
          name={soundOn ? 'soundOn' : 'soundOff'}
          label={soundOn ? 'Turn sound off' : 'Turn sound on'}
          onPress={() => changeSettings({ sound: !soundOn })}
        />
      </View>
      <Sets surface={surface} reps={reps} current={phase === 'work' ? index : -1} done={index} />

      <View style={styles.content}>
        {phase === 'warmup' && (
          <>
            <Display surface={surface} size={64}>
              Warm up
            </Display>
            <WarmupFigure surface={surface} height={170} />
            <Body surface={surface} style={styles.text}>
              Take a few minutes to loosen your shoulders, wrists and back. Your first set starts
              after a rest.
            </Body>
            <Button
              surface={surface}
              label="Show me how"
              onPress={() => router.push('/guide?section=warmup')}
            />
          </>
        )}
        {phase === 'rest' && (
          <>
            <Display surface={surface} size={48}>
              Rest
            </Display>
            <View>
              <Huge surface={surface} value={String(Math.ceil(left / 1000))} />
              <Display surface={surface} size={24}>
                seconds
              </Display>
            </View>
            <Display surface={surface} size={24}>
              Next: {reps[index]} push-ups
            </Display>
          </>
        )}
        {phase === 'work' && (
          <>
            <Huge surface={surface} value={String(reps[index])} />
            <Figure surface={surface} height={140} />
            <View style={styles.count}>
              <IconButton
                filled
                surface={surface}
                name="minus"
                label="One less"
                onPress={() => setSession(changeReps(session, -1))}
              />
              <Display surface={surface} size={24}>
                push-ups
              </Display>
              <IconButton
                filled
                surface={surface}
                name="plus"
                label="One more"
                onPress={() => setSession(changeReps(session, 1))}
              />
            </View>
          </>
        )}
      </View>

      <Button
        bar
        surface={surface}
        label={labels[phase]}
        disabled={saving}
        onPress={() => go(advance(session, Date.now()))}
      />
      <Dialog
        surface={surface}
        visible={stopping}
        title="Stop this workout?"
        message="It will not be saved."
        onConfirm={() => {
          setStopping(false);
          router.dismissTo('/');
        }}
        onCancel={() => setStopping(false)}
      />
    </Screen>
  );
}

type SetsProps = { surface: Surface; reps: number[]; current: number; done: number };

function Sets({ surface, reps, current, done }: SetsProps) {
  return (
    <View style={styles.sets}>
      {reps.map((n, i) => (
        <View key={i} style={styles.set}>
          <Tint surface={surface} amount={i < done ? 0.34 : 0.13} solid={i === current} />
          <Display
            surface={surface}
            size={reps.length > 5 ? 18 : 24}
            color={i === current ? surface.onAccent : surface.ink}
          >
            {n}
          </Display>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  left: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    height: 60,
  },
  sets: { flexDirection: 'row', gap: 6, paddingHorizontal: 16 },
  set: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1, justifyContent: 'space-evenly', paddingHorizontal: 20 },
  text: { textAlign: 'center', fontSize: 18, lineHeight: 26 },
  count: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
