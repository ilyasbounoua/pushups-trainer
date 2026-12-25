import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Choices } from '@/components/Choices';
import { NextSession } from '@/components/NextSession';
import { Body, Button, Display, Huge, Screen } from '@/components/ui';
import { formatNumber } from '@/logic/format';
import { afterWorkout } from '@/logic/progress';
import { sum } from '@/logic/stats';
import type { Rating } from '@/logic/types';
import { useStore } from '@/store';
import { useTheme } from '@/theme';
import { useSignal } from '@/useSignal';

const RATINGS: { value: Rating; label: string }[] = [
  { value: 'tooHard', label: 'Too hard' },
  { value: 'repeat', label: 'Repeat it' },
  { value: 'ok', label: 'Was OK' },
];

export default function Complete() {
  const { home, statusBar } = useTheme();
  const { entries, setProgress } = useStore();
  const [rating, setRating] = useState<Rating>('ok');
  const signal = useSignal(require('../../assets/sounds/done.wav'));

  useEffect(() => {
    signal();
  }, [signal]);

  const workout = entries.at(-1);
  if (!workout || workout.day === null) return <Redirect href="/" />;
  const { level, day, at, reps } = workout;

  const rate = (value: Rating) => {
    setRating(value);
    setProgress(afterWorkout(level, day, value, at));
  };

  return (
    <Screen surface={home} statusBar={statusBar.home}>
      <ScrollView contentContainerStyle={styles.content}>
        <Display surface={home} size={40}>
          Workout done!
        </Display>
        <View>
          <Huge surface={home} value={formatNumber(sum(reps))} />
          <Display surface={home} size={24}>
            push-ups
          </Display>
        </View>
        <View style={styles.block}>
          <Body surface={home} style={styles.question}>
            How was it?
          </Body>
          <Choices surface={home} columns={3} value={rating} options={RATINGS} onChange={rate} />
        </View>
        <NextSession surface={home} />
      </ScrollView>
      <Button bar surface={home} label="Finish" onPress={() => router.dismissTo('/')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'space-evenly', padding: 20, gap: 14 },
  block: { gap: 10 },
  question: { textAlign: 'center', fontSize: 18, fontWeight: '700' },
});
