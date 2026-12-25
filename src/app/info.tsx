import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Image, Linking, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Body, Button, Card, Display, Header, Screen } from '@/components/ui';
import { useTheme } from '@/theme';

const REPO = 'https://github.com/ilyasbounoua/pushups-trainer';

export default function Info() {
  const { home, statusBar } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Screen surface={home} statusBar={statusBar.home}>
      <Header surface={home} title="Info" />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 32 + insets.bottom }]}>
        <View style={styles.app}>
          <Image source={require('../../assets/icon.png')} style={styles.icon} />
          <Display surface={home} size={36}>
            Push-ups Trainer
          </Display>
          <Body surface={home}>Version {Constants.expoConfig?.version}</Body>
        </View>
        <Body surface={home} style={styles.text}>
          From your first push-up to 100 in a row. Free, open source, without ads or an account.
          Everything stays on your phone.
        </Body>
        <View style={styles.links}>
          <Button surface={home} label="Source code" onPress={() => Linking.openURL(REPO)} />
          <Button
            surface={home}
            label="Report a problem or an idea"
            onPress={() => Linking.openURL(`${REPO}/issues`)}
          />
          <Button
            surface={home}
            label="Font and icon licences"
            onPress={() => router.push('/licences')}
          />
        </View>
        <Card surface={home} style={styles.legal}>
          <Body surface={home}>
            Licence: GNU GPL 3.0. You can use, change and share this app, as long as the versions
            you share stay open source.
          </Body>
          <Body surface={home}>
            Anton font: SIL Open Font License 1.1. Tabler Icons: MIT License, © Paweł Kuna.
          </Body>
          <Body surface={home}>
            These are general training plans, not medical advice. Stop if you feel pain.
          </Body>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 20, gap: 32 },
  app: { alignItems: 'center', gap: 6 },
  icon: { width: 112, height: 112, borderRadius: 26, marginBottom: 18 },
  text: { textAlign: 'center', fontSize: 18, lineHeight: 26 },
  links: { gap: 14 },
  legal: { gap: 16, padding: 20 },
});
