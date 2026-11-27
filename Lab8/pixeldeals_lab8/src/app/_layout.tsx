import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';

import { colors } from '@/constants/theme';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { LocalGamesProvider } from '@/context/LocalGamesContext';
import { DATABASE_NAME, initDatabase } from '@/db/database';

// SQLiteProvider открывает БД и выполняет onInit (schema) до рендера screens.
// LocalGamesProvider использует БД и раздаёт local_games всем routes.
// FavoritesProvider — общий runtime state избранного.
export default function RootLayout() {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={initDatabase}>
      <LocalGamesProvider>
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
            <Stack.Screen
              name="add-game"
              options={{ title: 'Новая игра', presentation: 'modal' }}
            />
            <Stack.Screen
              name="edit-game/[id]"
              options={{ title: 'Редактирование', presentation: 'modal' }}
            />
          </Stack>
        </FavoritesProvider>
      </LocalGamesProvider>
    </SQLiteProvider>
  );
}
