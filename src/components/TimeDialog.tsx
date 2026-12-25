import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Choices } from '@/components/Choices';
import { Dialog } from '@/components/Dialog';
import { Display } from '@/components/ui';
import { splitTime, withTime, type HalfDay } from '@/logic/format';
import type { TimeFormat } from '@/logic/settings';
import { DISPLAY_FONT, type Surface } from '@/theme';

type Props = {
  surface: Surface;
  at: number;
  format: TimeFormat;
  onConfirm: (at: number) => void;
  onCancel: () => void;
};

export function TimeDialog({ surface, at, format, onConfirm, onCancel }: Props) {
  const [time, setTime] = useState(() => splitTime(at, format));
  const [invalid, setInvalid] = useState(false);
  const panel: Surface = {
    ...surface,
    background: surface.accent,
    ink: surface.onAccent,
    accent: surface.onAccent,
    onAccent: surface.accent,
  };

  const confirm = () => {
    const result = withTime(at, time, format);
    if (result === null) setInvalid(true);
    else onConfirm(result);
  };

  const field = (key: 'hours' | 'minutes', label: string) => (
    <TextInput
      accessibilityLabel={label}
      value={time[key]}
      onChangeText={(text) => {
        setInvalid(false);
        setTime({ ...time, [key]: text.replace(/\D/g, '') });
      }}
      onSubmitEditing={confirm}
      keyboardType="number-pad"
      maxLength={2}
      selectTextOnFocus
      maxFontSizeMultiplier={1.2}
      style={[styles.field, { color: panel.ink, borderColor: panel.ink }]}
    />
  );

  const example = format === '24h' ? '18:45' : '6:45';
  return (
    <Dialog
      surface={surface}
      visible
      top
      title="Set the time"
      message={invalid ? `Enter a valid time, like ${example}.` : 'Tap the hour or the minutes to change them.'}
      onConfirm={confirm}
      onCancel={onCancel}
    >
      <View style={styles.fields}>
        {field('hours', 'Hour')}
        <Display surface={panel} size={44}>
          :
        </Display>
        {field('minutes', 'Minutes')}
      </View>
      {format === '12h' && (
        <Choices<HalfDay>
          surface={panel}
          columns={2}
          value={time.half}
          options={[
            { value: 'AM', label: 'AM' },
            { value: 'PM', label: 'PM' },
          ]}
          onChange={(half) => setTime({ ...time, half })}
        />
      )}
    </Dialog>
  );
}

const styles = StyleSheet.create({
  fields: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  field: {
    width: 92,
    height: 76,
    padding: 0,
    borderWidth: 2,
    borderRadius: 12,
    textAlign: 'center',
    fontFamily: DISPLAY_FONT,
    fontSize: 44,
    includeFontPadding: false,
  },
});
