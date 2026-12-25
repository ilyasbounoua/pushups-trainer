import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Figure } from '@/components/Figure';
import { Body, Card, Display, Header, Screen } from '@/components/ui';
import { WarmupFigure } from '@/components/WarmupFigure';
import { GUIDE } from '@/logic/guide';
import { useTheme } from '@/theme';

export default function Guide() {
  const { home, statusBar } = useTheme();
  const insets = useSafeAreaInsets();
  const { section } = useLocalSearchParams<{ section?: string }>();
  const [open, setOpen] = useState(section ?? 'technique');

  return (
    <Screen surface={home} statusBar={statusBar.home}>
      <Header surface={home} title="Guide" />
      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: 20 + insets.bottom }]}>
        {GUIDE.map(({ id, title, intro, items }) => (
          <Card key={id} surface={home}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: open === id }}
              onPress={() => setOpen(open === id ? '' : id)}
            >
              <Display surface={home} size={26} style={styles.title}>
                {title}
              </Display>
            </Pressable>
            {open === id && (
              <View style={styles.items}>
                {id === 'technique' && <Figure surface={home} height={130} />}
                {id === 'warmup' && <WarmupFigure surface={home} height={170} />}
                {intro && <Body surface={home}>{intro}</Body>}
                {items.map((item) => (
                  <View key={item.title}>
                    <Body surface={home} style={styles.itemTitle}>
                      {item.title}
                    </Body>
                    <Body surface={home}>{item.text}</Body>
                  </View>
                ))}
              </View>
            )}
          </Card>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, gap: 10 },
  title: { textAlign: 'left' },
  items: { gap: 14, marginTop: 12 },
  itemTitle: { fontWeight: '700', fontSize: 18 },
});
