import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Dialog } from '@/components/Dialog';
import { Body, Button, Card, Display, Header, Screen } from '@/components/ui';
import { PLANS, type Plan } from '@/logic/plans';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

export default function Levels() {
  const { home, statusBar } = useTheme();
  const { progress, selectLevel } = useStore();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(progress?.level ?? 0);
  const [asking, setAsking] = useState(0);

  const start = async (level: number) => {
    setAsking(0);
    await selectLevel(level);
    router.replace('/workout');
  };

  const confirm = (level: number) => {
    if (!progress || progress.step === 0) start(level);
    else setAsking(level);
  };

  return (
    <Screen surface={home} statusBar={statusBar.home}>
      <Header surface={home} title="Levels" />
      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: 20 + insets.bottom }]}>
        <Button surface={home} label="Take a test" onPress={() => router.push('/test')} />
        {PLANS.map((plan) => {
          const isOpen = open === plan.level;
          return (
            <Card key={plan.level} surface={home}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: isOpen }}
                onPress={() => setOpen(isOpen ? 0 : plan.level)}
                style={styles.title}
              >
                <Display surface={home} size={24}>
                  Level {plan.level}
                </Display>
                <Body surface={home}>
                  {plan.level === progress?.level && 'Current, '}
                  {plan.min}-{plan.max} push-ups
                </Body>
              </Pressable>
              {isOpen && <Days plan={plan} onStart={() => confirm(plan.level)} />}
            </Card>
          );
        })}
      </ScrollView>
      <Dialog
        surface={home}
        visible={asking > 0}
        title={`Start level ${asking}?`}
        message={`Level ${progress?.level} progress will be lost.`}
        onConfirm={() => start(asking)}
        onCancel={() => setAsking(0)}
      />
    </Screen>
  );
}

function Days({ plan, onStart }: { plan: Plan; onStart: () => void }) {
  const { home } = useTheme();
  return (
    <View style={styles.days}>
      {plan.days.map((sets, i) => (
        <View key={i}>
          <Body surface={home} style={styles.sets}>
            Day {i + 1}: {sets.join(' ')}
          </Body>
          <Body surface={home} style={styles.break}>
            {plan.breaks[i]}-day break
          </Body>
        </View>
      ))}
      <Body surface={home} style={styles.sets}>
        Test
      </Body>
      <Button surface={home} label="Start" onPress={onStart} />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, gap: 10 },
  title: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  days: { gap: 8, marginTop: 12 },
  sets: { fontSize: 18, fontWeight: '700' },
  break: { fontSize: 14, lineHeight: 20 },
});
