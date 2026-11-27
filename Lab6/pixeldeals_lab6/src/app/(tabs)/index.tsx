import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GameCard } from '@/components/GameCard';
import { Pagination } from '@/components/Pagination';
import { SearchInput } from '@/components/SearchInput';
import { EmptyView, ErrorView, LoadingView } from '@/components/StateView';
import { colors, radius, spacing } from '@/constants/theme';
import { useGames } from '@/hooks/useGames';
import type { Game } from '@/types/game';

// Лабораторная работа №6 — архитектура: route собирает UI,
// загрузка данных делегирована custom Hook useGames(), HTTP — в api/gamesApi.ts
export default function StoreScreen() {
  const router = useRouter();
  // route-specific UI state остаётся в screen
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [localGames, setLocalGames] = useState<Game[]>([]);

  // data logic — в custom Hook
  const { games, totalPages, loading, error, reload } = useGames(page);

  // новая игра приходит из модального окна add-game через params
  const params = useLocalSearchParams<{
    newId?: string;
    newTitle?: string;
    newDescription?: string;
    newPrice?: string;
    newImage?: string;
  }>();

  useEffect(() => {
    const { newId, newTitle, newDescription, newPrice, newImage } = params;
    if (!newId || !newTitle) return;
    const newGame: Game = {
      id: newId,
      title: newTitle,
      description: newDescription ?? '',
      price: Number(newPrice),
      oldPrice: null,
      image: newImage || null,
      rating: null,
      source: 'local',
    };
    setLocalGames((prev) => (prev.some((g) => g.id === newId) ? prev : [newGame, ...prev]));
  }, [params]);

  function openDetails(game: Game) {
    router.push({
      pathname: '/games/[id]',
      params:
        game.source === 'local'
          ? {
              id: game.id,
              title: game.title,
              description: game.description,
              price: String(game.price),
              image: game.image ?? '',
            }
          : { id: game.id },
    });
  }

  // derived values
  const query = search.trim().toLowerCase();
  const allGames = [...localGames, ...games];
  const visibleGames = query
    ? allGames.filter((g) => g.title.toLowerCase().includes(query))
    : allGames;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={visibleGames}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <GameCard game={item} onPress={() => openDetails(item)} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.logo}>
              Pixel<Text style={styles.logoAccent}>Deals</Text>
            </Text>
            <Text style={styles.muted}>
              Найдено: {visibleGames.length} • моих игр: {localGames.length}
            </Text>
            <SearchInput value={search} onChangeText={setSearch} />
            <Pressable
              onPress={() => router.push('/add-game')}
              style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.8 }]}>
              <Text style={styles.addText}>＋ Добавить свою игру</Text>
            </Pressable>
            {error && <ErrorView message={error} onRetry={reload} />}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <LoadingView />
          ) : (
            <EmptyView text={query ? `По запросу «${search}» ничего не найдено` : 'Список игр пуст'} />
          )
        }
        ListFooterComponent={
          <Pagination
            page={page}
            totalPages={totalPages}
            loading={loading}
            onPrev={() => setPage((prev) => prev - 1)}
            onNext={() => setPage((prev) => prev + 1)}
          />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        onRefresh={reload}
        refreshing={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.lg },
  header: { gap: spacing.md, marginBottom: spacing.md },
  logo: { fontSize: 32, fontWeight: '900', color: colors.text },
  logoAccent: { color: colors.primary },
  muted: { color: colors.textMuted },
  addButton: {
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  addText: { color: colors.primary, fontWeight: '800', fontSize: 16 },
  separator: { height: spacing.md },
});
