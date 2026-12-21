import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from 'expo-router/react-navigation';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';
import '../global.css';

import Auth from '@/components/auth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { readSession, refreshSession, saveSession } from '@/utils/keycloak';
import { TokenResponse } from 'expo-auth-session';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [session, setSession] = useState<TokenResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const restore = async () => {
      try {
        let stored = await readSession();
        if (stored) {
          stored = await refreshSession(stored);
          await saveSession(stored);
        }
        if (active) setSession(stored);
      } catch {
        await saveSession(null).catch(() => {});
      } finally {
        if (active) setLoading(false);
      }
    };
    restore();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!session?.expiresIn) return;
    const delay = Math.max(
      1000,
      (session.issuedAt +
        session.expiresIn -
        Math.min(60, session.expiresIn / 2)) *
        1000 -
        Date.now(),
    );
    const timer = setTimeout(
      async () => {
        try {
          const refreshed = await refreshSession(session);
          await saveSession(refreshed);
          setSession(new TokenResponse(refreshed.getRequestConfig()));
        } catch {
          await saveSession(null).catch(() => {});
          setSession(null);
        }
      },
      Math.min(delay, 2147483647),
    );
    return () => clearTimeout(timer);
  }, [session]);

  if (loading) return null;

  if (!session) {
    return (
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Auth
          onSignIn={async (newSession) => {
            await saveSession(newSession);
            setSession(newSession);
          }}
        />
        <StatusBar style="auto" />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <GestureHandlerRootView>
        <Stack
          screenOptions={{
            contentStyle: {
              backgroundColor: 'rgb(0, 0, 0)',
            },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="modal"
            options={{ presentation: 'modal', title: 'Modal' }}
          />
        </Stack>
        <StatusBar style="auto" />
      </GestureHandlerRootView>
    </ThemeProvider>
  );
}
