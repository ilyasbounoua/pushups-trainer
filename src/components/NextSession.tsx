import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { TimeDialog } from '@/components/TimeDialog';
import { Body, Card, Display, IconButton } from '@/components/ui';
import { formatRelativeDay, formatTime } from '@/logic/format';
import { addDays, sessionName } from '@/logic/progress';
import { daysBetween } from '@/logic/stats';
import { useStore } from '@/store';
import type { Surface } from '@/theme';
import { useNow } from '@/useNow';

const HALF_HOUR = 30 * 60_000;

function moveTime(at: number, delta: number): number {
  const date = new Date(Math.round((at + delta) / HALF_HOUR) * HALF_HOUR);
  const result = new Date(at);
  result.setHours(date.getHours(), date.getMinutes(), 0, 0);
  return result.getTime();
}

export function NextSession({ surface }: { surface: Surface }) {
  const { progress, settings, setProgress } = useStore();
  const now = useNow();
  const [typing, setTyping] = useState(false);
  if (!progress) return null;

  const nextAt = addDays(progress.nextAt, Math.max(0, daysBetween(progress.nextAt, now)));
  const move = (at: number) => {
    if (daysBetween(now, at) >= 0) setProgress({ ...progress, nextAt: at });
  };

  const row = (name: string, value: string, earlier: number, later: number, onPress?: () => void) => (
    <View style={styles.row}>
      <IconButton
        surface={surface}
        name="minus"
        label={`Earlier ${name}`}
        onPress={() => move(earlier)}
      />
      <Pressable
        accessibilityRole={onPress && 'button'}
        accessibilityLabel={onPress && `Type the ${name}, ${value}`}
        disabled={!onPress}
        onPress={onPress}
        style={({ pressed }) => [styles.value, { opacity: pressed ? 0.6 : 1 }]}
      >
        <Display surface={surface} size={28} style={onPress && styles.editable}>
          {value}
        </Display>
      </Pressable>
      <IconButton
        surface={surface}
        name="plus"
        label={`Later ${name}`}
        onPress={() => move(later)}
      />
    </View>
  );

  return (
    <Card surface={surface}>
      <Body surface={surface} style={styles.title}>
        Next: {sessionName(progress)}
      </Body>
      {row('day', formatRelativeDay(nextAt, now, settings.dateFormat), addDays(nextAt, -1), addDays(nextAt, 1))}
      {settings.reminders &&
        row('time', formatTime(nextAt, settings.timeFormat), moveTime(nextAt, -HALF_HOUR), moveTime(nextAt, HALF_HOUR), () => setTyping(true))}
      {settings.reminders && nextAt <= now && (
        <Body surface={surface} style={styles.note}>
          This time has passed. Pick a later one to get a reminder.
        </Body>
      )}
      {typing && (
        <TimeDialog
          surface={surface}
          at={nextAt}
          format={settings.timeFormat}
          onConfirm={(at) => {
            setTyping(false);
            move(at);
          }}
          onCancel={() => setTyping(false)}
        />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { textAlign: 'center', fontWeight: '700' },
  value: { flex: 1, minHeight: 48, justifyContent: 'center' },
  editable: { textDecorationLine: 'underline' },
  note: { textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
