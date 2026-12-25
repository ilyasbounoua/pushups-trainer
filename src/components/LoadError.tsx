import { Platform, StyleSheet, View } from 'react-native';

import { Body, Button, Display, Screen } from '@/components/ui';
import { THEMES } from '@/theme';

const { home, statusBar } = THEMES.blue;

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Screen surface={home} statusBar={statusBar.home}>
      <View style={styles.content}>
        <Display surface={home} size={40}>
          Your data did not open
        </Display>
        <Body surface={home} style={styles.text}>
          {Platform.OS === 'web'
            ? 'The app is probably open in another tab. Close that tab, then try again.'
            : 'Close the app completely, then open it again.'}
        </Body>
        <Button surface={home} label="Try again" onPress={onRetry} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, justifyContent: 'center', padding: 24, gap: 20 },
  text: { textAlign: 'center', fontSize: 18, lineHeight: 26 },
});
