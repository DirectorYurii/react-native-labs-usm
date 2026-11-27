import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { GameCard } from '@/components/GameCard';
import { EmptyView } from '@/components/StateView';
import { colors, spacing } from '@/constants/theme';
import { useFavorites } from '@/context/FavoritesContext';
import type { Game } from '@/types/game';
import { getGameHref } from '@/utils/gameRoute';

// Consumer общего Favorites state: те же данные, что видят Store и Details
export default function FavoritesScreen() {
  const router = useRouter();
  const { favorites, clearFavorites } = useFavorites();

  // derived value
  const total = favorites.reduce((sum, g) => sum + g.price, 0);

  function openDetails(game: Game) {
    router.push(getGameHref(game));
  }

  return (
    <FlatList
      data={favorites}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <GameCard game={item} onPress={() => openDetails(item)} />}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        favorites.length > 0 ? (
          <View style={styles.header}>
            <View>
              <Text style={styles.count}>В избранном: {favorites.length}</Text>
              <Text style={styles.total}>Сумма: ${total.toFixed(2)}</Text>
            </View>
            <Pressable onPress={clearFavorites} hitSlop={8}>
              <Text style={styles.clear}>Очистить</Text>
            </Pressable>
          </View>
        ) : null
      }
      ListEmptyComponent={
        <EmptyView icon="💜" text="Нажмите ♡ на карточке игры, чтобы добавить её в избранное" />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, flexGrow: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  count: { color: colors.text, fontWeight: '800', fontSize: 18 },
  total: { color: colors.accent, fontWeight: '700', marginTop: 2 },
  clear: { color: colors.danger, fontWeight: '800' },
});
