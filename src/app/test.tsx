import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Figure } from '@/components/Figure';
import { NextSession } from '@/components/NextSession';
import { Body, Button, Display, Header, Huge, Screen } from '@/components/ui';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

const CHANGES = [-5, -1, 1, 5];

export default function Test() {
  const { home, statusBar } = useTheme();
  const { progress, finishTest } = useStore();
  const [count, setCount] = useState(0);
  const [status, setStatus] = useState<'counting' | 'saving' | 'saved'>('counting');

  const save = async () => {
    setStatus('saving');
    await finishTest(count);
    setStatus('saved');
  };

  if (status === 'saved' && progress) {
    return (
      <Screen surface={home} statusBar={statusBar.home}>
        <Header surface={home} title="Test result" />
        <ScrollView key="result" contentContainerStyle={styles.content}>
          <View>
            <Huge surface={home} value={String(count)} />
            <Display surface={home} size={24}>
              push-ups
            </Display>
          </View>
          <Display surface={home} size={40}>
            Your level: {progress.level}
          </Display>
          <NextSession surface={home} />
        </ScrollView>
        <Button bar surface={home} label="Done" onPress={() => router.dismissTo('/')} />
      </Screen>
    );
  }

  return (
    <Screen surface={home} statusBar={statusBar.home}>
      <Header surface={home} title="Test" />
      <ScrollView contentContainerStyle={styles.content}>
        <Body surface={home} style={styles.text}>
          Do as many push-ups as you can in one go, then enter the number here.
        </Body>
        <Huge surface={home} value={String(count)} />
        <Figure surface={home} height={130} />
        <View style={styles.changes}>
          {CHANGES.map((change) => (
            <View key={change} style={styles.change}>
              <Button
                surface={home}
                label={change > 0 ? `+${change}` : `−${-change}`}
                onPress={() => setCount((n) => Math.max(0, n + change))}
              />
            </View>
          ))}
        </View>
      </ScrollView>
      <Button
        bar
        surface={home}
        label="Completed"
        disabled={status === 'saving'}
        onPress={save}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'space-evenly', padding: 20, gap: 14 },
  text: { textAlign: 'center', fontSize: 18, lineHeight: 26 },
  changes: { flexDirection: 'row', gap: 10 },
  change: { flex: 1 },
});
