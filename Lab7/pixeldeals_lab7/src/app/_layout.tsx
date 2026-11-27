import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { colors } from '@/constants/theme';
import { FavoritesProvider } from '@/context/FavoritesContext';

// Root Stack: группа (tabs) + экран деталей + модальное окно добавления.
// FavoritesProvider выше Stack — все routes видят один и тот же Favorites state.
export default function RootLayout() {
  return (
    <FavoritesProvider>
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
        <Stack.Screen name="add-game" options={{ title: 'Новая игра', presentation: 'modal' }} />
      </Stack>
    </FavoritesProvider>
  );
}
