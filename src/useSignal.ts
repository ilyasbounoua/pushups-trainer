import { useAudioPlayer, type AudioSource } from 'expo-audio';
import { useCallback } from 'react';
import { Vibration } from 'react-native';

import { useStore } from '@/store';

const PATTERN = [0, 300, 150, 300];

export function useSignal(source: AudioSource): () => void {
  const { sound, vibration } = useStore().settings;
  const player = useAudioPlayer(source);

  return useCallback(() => {
    if (vibration) Vibration.vibrate(PATTERN);
    if (!sound) return;
    player.seekTo(0);
    player.play();
  }, [player, sound, vibration]);
}
