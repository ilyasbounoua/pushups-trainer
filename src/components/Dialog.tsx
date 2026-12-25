import type { PropsWithChildren } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { Body, Display } from '@/components/ui';
import type { Surface } from '@/theme';

type Props = PropsWithChildren<{
  surface: Surface;
  visible: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  top?: boolean;
}>;

export function Dialog(props: Props) {
  const { surface, visible, title, message, onConfirm, onCancel, top } = props;
  const panel: Surface = { ...surface, background: surface.accent, ink: surface.onAccent };
  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      visible={visible}
      onRequestClose={onCancel}
    >
      <View style={[styles.backdrop, top && styles.top]}>
        <View style={[styles.panel, { backgroundColor: panel.background }]}>
          <View style={styles.texts}>
            <Display surface={panel} size={38}>
              {title}
            </Display>
            <Body surface={panel} style={styles.message}>
              {message}
            </Body>
            {props.children}
          </View>
          <View style={styles.buttons}>
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              style={({ pressed }) => [styles.button, { opacity: pressed ? 0.6 : 1 }]}
            >
              <Display surface={panel} size={24}>
                Cancel
              </Display>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onConfirm}
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: panel.ink, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Display surface={panel} size={24} color={panel.background}>
                Confirm
              </Display>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#000000B3' },
  top: { justifyContent: 'flex-start', paddingTop: 72 },
  panel: { borderRadius: 24, overflow: 'hidden' },
  texts: { padding: 24, gap: 8 },
  message: { textAlign: 'center', fontSize: 18, lineHeight: 26 },
  buttons: { flexDirection: 'row' },
  button: { flex: 1, minHeight: 72, alignItems: 'center', justifyContent: 'center' },
});
