import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { GameImage } from '@/components/GameImage';
import { EmptyView, ErrorView, LoadingView } from '@/components/StateView';
import { colors, radius, spacing } from '@/constants/theme';
import { useFavorites } from '@/context/FavoritesContext';
import { useLocalGames } from '@/context/LocalGamesContext';
import { toLocalRouteId, type LocalGame } from '@/types/localGame';

// «Мои игры»: CRUD над таблицей local_games через LocalGamesProvider
export default function LibraryScreen() {
  const router = useRouter();
  const { games, loading, error, reload, removeGame } = useLocalGames();
  const { removeFavorite } = useFavorites();

  function confirmDelete(game: LocalGame) {
    Alert.alert('Удалить игру?', `«${game.title}» будет удалена из базы данных.`, [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: async () => {
          const result = await removeGame(game.id);
          if (result.ok) {
            removeFavorite(toLocalRouteId(game.id));
          } else {
            Alert.alert('Ошибка', `Не удалось удалить: ${result.error}`);
          }
        },
      },
    ]);
  }

  if (loading) return <LoadingView />;

  return (
    <FlatList
      data={games}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.headerText}>Сохранено в SQLite: {games.length}</Text>
          <Pressable
            onPress={() => router.push('/add-game')}
            style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.8 }]}>
            <Ionicons name="add" size={18} color={colors.text} />
            <Text style={styles.addText}>Добавить</Text>
          </Pressable>
          {error && <ErrorView message={error} onRetry={reload} />}
        </View>
      }
      ListEmptyComponent={
        <EmptyView
          icon="📦"
          text="Здесь будут игры, которые вы добавите. Они сохраняются в базе данных на устройстве."
        />
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={() =>
            router.push({ pathname: '/games/[id]', params: { id: toLocalRouteId(item.id) } })
          }
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}>
          <GameImage uri={item.imageUri} style={styles.icon} iconSize={26} />
          <View style={styles.info}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.description} numberOfLines={1}>
              {item.description}
            </Text>
            <Text style={styles.price}>${item.price.toFixed(2)}</Text>
          </View>
          <Pressable
            hitSlop={8}
            onPress={() => router.push({ pathname: '/edit-game/[id]', params: { id: item.id } })}
            style={styles.action}>
            <Ionicons name="create-outline" size={22} color={colors.primary} />
          </Pressable>
          <Pressable hitSlop={8} onPress={() => confirmDelete(item)} style={styles.action}>
            <Ionicons name="trash-outline" size={22} color={colors.danger} />
          </Pressable>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, flexGrow: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  headerText: { color: colors.textMuted, fontWeight: '700' },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  addText: { color: colors.text, fontWeight: '800' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  icon: {
    width: 80,
    height: 45,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, gap: 2 },
  title: { color: colors.text, fontWeight: '800', fontSize: 16 },
  description: { color: colors.textMuted, fontSize: 13 },
  price: { color: colors.accent, fontWeight: '900' },
  action: { padding: 4 },
});
