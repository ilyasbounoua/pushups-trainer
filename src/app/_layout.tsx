import { Anton_400Regular } from '@expo-google-fonts/anton/400Regular';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { LoadError } from '@/components/LoadError';
import { migrate } from '@/db';
import { StoreProvider } from '@/store';
import { useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({ Anton_400Regular });
  const ready = loaded || error !== null;
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;

  if (failed) {
    return (
      <LoadError
        onRetry={() => {
          setFailed(false);
          setAttempt(attempt + 1);
        }}
      />
    );
  }

  return (
    <SQLiteProvider
      key={attempt}
      databaseName="pushups.db"
      onInit={migrate}
      onError={() => setTimeout(() => setFailed(true))}
    >
      <StoreProvider>
        <Screens />
      </StoreProvider>
    </SQLiteProvider>
  );
}

function Screens() {
  const { home } = useTheme();
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: home.background } }}
    >
      <Stack.Screen name="workout" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
