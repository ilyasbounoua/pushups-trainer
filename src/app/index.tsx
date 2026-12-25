import { router, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Figure } from '@/components/Figure';
import { Icon, type IconName } from '@/components/Icon';
import { Body, Button, Display, Huge, Screen, Tint } from '@/components/ui';
import { formatNumber, formatRelativeDay, formatTime } from '@/logic/format';
import { isTestDue, progressPercent, progressText, stepCount } from '@/logic/progress';
import { computeStats } from '@/logic/stats';
import { useStore } from '@/store';
import { useTheme } from '@/theme';
import { useNow } from '@/useNow';

const LINKS: { icon: IconName; label: string; href: Href }[] = [
  { icon: 'levels', label: 'Levels', href: '/levels' },
  { icon: 'log', label: 'Log', href: '/log' },
  { icon: 'chart', label: 'Chart', href: '/chart' },
  { icon: 'guide', label: 'Guide', href: '/guide' },
  { icon: 'settings', label: 'Settings', href: '/settings' },
  { icon: 'info', label: 'Info', href: '/info' },
];

export default function Home() {
  const { home, statusBar } = useTheme();
  const { entries, progress, settings } = useStore();
  const now = useNow();
  const stats = computeStats(entries, now);
  const testDue = !progress || isTestDue(progress);

  return (
    <Screen surface={home} statusBar={statusBar.home}>
      <View style={styles.links}>
        {LINKS.map(({ icon, label, href }) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => router.push(href)}
            style={({ pressed }) => [styles.link, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Icon name={icon} color={home.ink} />
            <Body surface={home} style={styles.linkLabel}>
              {label}
            </Body>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <Huge surface={home} value={formatNumber(stats.total)} />
          <Display surface={home} size={24}>
            push-ups done
          </Display>
        </View>

        <Figure surface={home} height={140} />

        <View style={styles.stats}>
          <Stat value={formatNumber(stats.average)} label="per day" />
          <Stat value={formatNumber(stats.record)} label="record" />
          {progress && (
            <Stat value={`${progressPercent(progress)}%`} label={`of level ${progress.level}`} />
          )}
        </View>

        {progress ? (
          <View style={styles.next}>
            <View style={styles.steps}>
              {Array.from({ length: stepCount(progress.level) }, (_, i) => (
                <View key={i} style={styles.step}>
                  <Tint surface={home} amount={0.2} solid={i < progress.step} />
                </View>
              ))}
            </View>
            <Body surface={home} style={styles.centered}>
              {progressText(progress)}
            </Body>
            <Body surface={home} style={styles.nextDay}>
              Next: {formatRelativeDay(Math.max(progress.nextAt, now), now, settings.dateFormat)}
              {settings.reminders && progress.nextAt > now && `, ${formatTime(progress.nextAt, settings.timeFormat)}`}
            </Body>
          </View>
        ) : (
          <Body surface={home} style={styles.centered}>
            Start with a test: it finds the right level for you.
          </Body>
        )}
      </ScrollView>

      <Button
        bar
        surface={home}
        label={testDue ? 'Take the test' : `Start day ${progress.step + 1}`}
        onPress={() => router.push(testDue ? '/test' : '/workout')}
      />
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const { home } = useTheme();
  return (
    <View style={styles.stat}>
      <Display surface={home} size={38}>
        {value}
      </Display>
      <Display surface={home} size={16}>
        {label}
      </Display>
    </View>
  );
}

const styles = StyleSheet.create({
  links: { flexDirection: 'row', paddingTop: 8, paddingHorizontal: 4 },
  link: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 4 },
  linkLabel: { fontSize: 13, lineHeight: 16 },
  content: { flexGrow: 1, justifyContent: 'space-evenly', paddingHorizontal: 20, paddingBottom: 20, gap: 10 },
  stats: { flexDirection: 'row' },
  stat: { flex: 1 },
  next: { gap: 12 },
  steps: { flexDirection: 'row', gap: 5 },
  step: { flex: 1, height: 14, borderRadius: 4, overflow: 'hidden' },
  centered: { textAlign: 'center' },
  nextDay: { textAlign: 'center', fontWeight: '700' },
});
