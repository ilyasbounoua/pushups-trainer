import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useElapsed(): number {
  const focused = useIsFocused();
  const [elapsed, setElapsed] = useState(0);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!focused || reduced) return;
    const start = Date.now();
    const timer = setInterval(() => setElapsed(Date.now() - start), 40);
    return () => clearInterval(timer);
  }, [focused, reduced]);

  return reduced ? 0 : elapsed;
}
