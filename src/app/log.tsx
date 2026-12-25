import { SectionList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Body, Card, Display, Header, Screen } from '@/components/ui';
import { formatDay, formatMonth, formatNumber } from '@/logic/format';
import { sum } from '@/logic/stats';
import type { Entry } from '@/logic/types';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

function byMonth(entries: Entry[]) {
  const sections: { title: string; data: Entry[] }[] = [];
  for (const entry of entries.toReversed()) {
    const title = formatMonth(entry.at);
    if (sections.at(-1)?.title !== title) sections.push({ title, data: [] });
    sections.at(-1)?.data.push(entry);
  }
  return sections;
}

export default function Log() {
  const { home, statusBar } = useTheme();
  const { entries, settings } = useStore();
  const insets = useSafeAreaInsets();

  return (
    <Screen surface={home} statusBar={statusBar.home}>
      <Header surface={home} title="Log" />
      <SectionList
        sections={byMonth(entries)}
        keyExtractor={(entry) => String(entry.id)}
        contentContainerStyle={[styles.list, { paddingBottom: 20 + insets.bottom }]}
        stickySectionHeadersEnabled={false}
        ListEmptyComponent={
          <Body surface={home} style={styles.empty}>
            Your tests and workouts will appear here.
          </Body>
        }
        renderSectionHeader={({ section }) => (
          <Display surface={home} size={22} style={styles.month}>
            {section.title}
          </Display>
        )}
        renderItem={({ item }) => (
          <Card surface={home} style={styles.entry}>
            <View style={styles.details}>
              <Body surface={home} style={styles.date}>
                {formatDay(item.at, settings.dateFormat)}
              </Body>
              <Body surface={home}>
                {item.kind === 'test' ? 'Test' : `Level ${item.level}, day ${item.day}`}
              </Body>
              {item.kind === 'workout' && <Body surface={home}>{item.reps.join(' ')}</Body>}
            </View>
            <Display surface={home} size={40}>
              {formatNumber(sum(item.reps))}
            </Display>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, gap: 10 },
  empty: { textAlign: 'center', marginTop: 40 },
  month: { textAlign: 'left', marginTop: 8 },
  entry: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  details: { flex: 1 },
  date: { fontWeight: '700' },
});
