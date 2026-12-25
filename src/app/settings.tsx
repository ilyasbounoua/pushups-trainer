import { useState, type PropsWithChildren } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Choices } from '@/components/Choices';
import { Dialog } from '@/components/Dialog';
import { NextSession } from '@/components/NextSession';
import { Body, Button, Card, Display, Header, Screen } from '@/components/ui';
import { buildExport, type ExportData, type ExportFormat } from '@/logic/export';
import { formatDay } from '@/logic/format';
import type { DateFormat, ThemeName } from '@/logic/settings';
import { saveFile } from '@/saveFile';
import { useStore } from '@/store';
import { THEMES, useTheme } from '@/theme';
import { useNow } from '@/useNow';

const SWITCHES = [
  { key: 'sound', label: 'Sound' },
  { key: 'vibration', label: 'Vibration' },
  { key: 'reminders', label: 'Workout reminders' },
] as const;

const DATE_FORMATS: DateFormat[] = ['text', 'dmy', 'mdy', 'ymd'];
const EXPORTS: ExportFormat[] = ['json', 'csv', 'zip'];

const exportNow = (format: ExportFormat, data: ExportData) =>
  saveFile(buildExport(format, data, Date.now()));

export default function Settings() {
  const { home, statusBar } = useTheme();
  const { settings, entries, progress, changeSettings, reset } = useStore();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);

  const exportData = async (format: ExportFormat) => {
    setFailed(false);
    try {
      await exportNow(format, { entries, progress, settings });
    } catch {
      setFailed(true);
    }
  };

  return (
    <Screen surface={home} statusBar={statusBar.home}>
      <Header surface={home} title="Settings" />
      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: 20 + insets.bottom }]}>
        <Section title="Theme">
          <View accessibilityRole="radiogroup" style={styles.themes}>
            {(Object.keys(THEMES) as ThemeName[]).map((name) => (
              <ThemeOption
                key={name}
                name={name}
                selected={name === settings.theme}
                onPress={() => changeSettings({ theme: name })}
              />
            ))}
          </View>
        </Section>

        <Section title="Alerts">
          {SWITCHES.map(({ key, label }) => (
            <View key={key} style={styles.row}>
              <Body surface={home} style={styles.label}>
                {label}
              </Body>
              <Switch
                accessibilityLabel={label}
                value={settings[key]}
                onValueChange={(value) => changeSettings({ [key]: value })}
                trackColor={{ true: home.accent, false: home.shade }}
                thumbColor={settings[key] ? home.onAccent : home.background}
                {...{ activeThumbColor: home.onAccent }}
              />
            </View>
          ))}
          {settings.reminders &&
            (progress ? (
              <NextSession surface={home} />
            ) : (
              <Body surface={home}>Take the test first, then set your next workout here.</Body>
            ))}
        </Section>

        <Section title="Date">
          <Choices
            surface={home}
            columns={2}
            value={settings.dateFormat}
            options={DATE_FORMATS.map((value) => ({ value, label: formatDay(now, value) }))}
            onChange={(dateFormat) => changeSettings({ dateFormat })}
          />
        </Section>

        <Section title="Time">
          <Choices
            surface={home}
            columns={2}
            value={settings.timeFormat}
            options={[
              { value: '24h', label: '18:30' },
              { value: '12h', label: '6:30 PM' },
            ]}
            onChange={(timeFormat) => changeSettings({ timeFormat })}
          />
        </Section>

        <Section title="Export my data">
          <Body surface={home}>
            JSON has everything, CSV opens in a spreadsheet, and ZIP has both.
          </Body>
          <View style={styles.exports}>
            {EXPORTS.map((format) => (
              <View key={format} style={styles.export}>
                <Button surface={home} label={format} onPress={() => exportData(format)} />
              </View>
            ))}
          </View>
          {failed && <Body surface={home}>The export did not work. Please try again.</Body>}
        </Section>

        <Section title="Delete my data">
          <Body surface={home}>Deletes every test and workout, and your current level.</Body>
          <Button surface={home} label="Delete everything" onPress={() => setAsking(true)} />
        </Section>
      </ScrollView>

      <Dialog
        surface={home}
        visible={asking}
        title="Delete everything?"
        message="This cannot be undone. You can export your data first."
        onConfirm={() => {
          setAsking(false);
          reset();
        }}
        onCancel={() => setAsking(false)}
      />
    </Screen>
  );
}

function Section({ title, children }: PropsWithChildren<{ title: string }>) {
  const { home } = useTheme();
  return (
    <Card surface={home} style={styles.section}>
      <Display surface={home} size={24} style={styles.title}>
        {title}
      </Display>
      {children}
    </Card>
  );
}

type ThemeOptionProps = { name: ThemeName; selected: boolean; onPress: () => void };

function ThemeOption({ name, selected, onPress }: ThemeOptionProps) {
  const { home } = useTheme();
  const { label, work, rest, restLeft, home: preview } = THEMES[name];
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.theme, { borderColor: selected ? home.ink : 'transparent' }]}
    >
      <View style={[styles.preview, { backgroundColor: work.background }]}>
        <Display surface={work} size={34} style={styles.previewNumber}>
          12
        </Display>
        <View style={[styles.previewRest, { backgroundColor: rest.background }]}>
          <View style={[styles.previewLeft, { backgroundColor: restLeft }]} />
        </View>
        <View style={[styles.previewBar, { backgroundColor: preview.accent }]} />
      </View>
      <Body surface={home} style={styles.themeLabel}>
        {label}
      </Body>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, gap: 10 },
  section: { gap: 12 },
  title: { textAlign: 'left' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  label: { fontSize: 18 },
  exports: { flexDirection: 'row', gap: 8 },
  export: { flex: 1 },
  themes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  theme: { flexBasis: '46%', flexGrow: 1, borderWidth: 3, borderRadius: 16, padding: 5, gap: 6 },
  preview: { height: 76, borderRadius: 10, overflow: 'hidden', justifyContent: 'center' },
  previewNumber: { width: '50%' },
  previewRest: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '50%' },
  previewLeft: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%' },
  previewBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 10 },
  themeLabel: { textAlign: 'center', fontSize: 15, lineHeight: 20 },
});
