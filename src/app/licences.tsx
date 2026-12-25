import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Body, Card, Display, Header, Screen } from '@/components/ui';
import { LICENCES } from '@/licences';
import { useTheme } from '@/theme';

export default function Licences() {
  const { home, statusBar } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Screen surface={home} statusBar={statusBar.home}>
      <Header surface={home} title="Licences" />
      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: 20 + insets.bottom }]}>
        {LICENCES.map(({ name, text }) => (
          <Card key={name} surface={home} style={styles.licence}>
            <Display surface={home} size={24} style={styles.name}>
              {name}
            </Display>
            <Body surface={home} style={styles.text}>
              {text}
            </Body>
          </Card>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, gap: 10 },
  licence: { gap: 12 },
  name: { textAlign: 'left' },
  text: { fontSize: 14, lineHeight: 20 },
});
