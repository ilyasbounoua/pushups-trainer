import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Chart } from '@/components/Chart';
import { Body, Display, Header, IconButton, Screen } from '@/components/ui';
import { monthPoints, monthStart } from '@/logic/chart';
import { formatMonth, formatNumber } from '@/logic/format';
import { sum } from '@/logic/stats';
import { useStore } from '@/store';
import { useTheme } from '@/theme';
import { useNow } from '@/useNow';

export default function ChartScreen() {
  const { home, statusBar } = useTheme();
  const { entries } = useStore();
  const now = useNow();
  const [offset, setOffset] = useState(0);

  const month = monthStart(now, offset);
  const points = monthPoints(entries, month);
  const total = sum(points.map((point) => point.total));
  const hasEarlier = entries.length > 0 && entries[0].at < month;

  return (
    <Screen surface={home} statusBar={statusBar.home}>
      <Header surface={home} title="Chart" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.month}>
          <IconButton
            surface={home}
            name="previous"
            label="Previous month"
            disabled={!hasEarlier}
            onPress={() => setOffset(offset - 1)}
          />
          <Display surface={home} size={26}>
            {formatMonth(month)}
          </Display>
          <IconButton
            surface={home}
            name="next"
            label="Next month"
            disabled={offset === 0}
            onPress={() => setOffset(offset + 1)}
          />
        </View>
        <View>
          <Display surface={home} size={72}>
            {formatNumber(total)}
          </Display>
          <Body surface={home} style={styles.caption}>
            push-ups this month
          </Body>
        </View>
        <Chart key={month} surface={home} month={month} points={points} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  month: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  caption: { textAlign: 'center' },
});
