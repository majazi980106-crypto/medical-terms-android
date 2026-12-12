import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { I18nManager } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { Splash } from './(tabs)/Splash';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  useFrameworkReady();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    I18nManager.allowRTL(true);
  }, []);

  useEffect(() => {
    if (!showSplash) SplashScreen.hideAsync().catch(() => {});
  }, [showSplash]);

  return (
    <>
      {showSplash ? (
        <Splash onFinish={() => setShowSplash(false)} />
      ) : (
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_left' }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="+not-found" />
        </Stack>
      )}
      <StatusBar style="light" />
    </>
  );
}
