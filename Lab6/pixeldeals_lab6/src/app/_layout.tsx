import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { colors } from '@/constants/theme';

// Root Stack: группа (tabs) + экран деталей + модальное окно добавления
export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '800' },
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="games/[id]" options={{ title: 'Об игре' }} />
        <Stack.Screen
          name="add-game"
          options={{ title: 'Новая игра', presentation: 'modal' }}
        />
      </Stack>
    </>
  );
}
