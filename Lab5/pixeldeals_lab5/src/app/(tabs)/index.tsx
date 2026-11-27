import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GameCard } from '@/components/GameCard';
import { SearchInput } from '@/components/SearchInput';
import { colors, radius, spacing } from '@/constants/theme';
import { dealToGame, type Deal, type Game } from '@/types/game';

// Лабораторная работа №5 — Expo Router: экран «Магазин» во вкладке (tabs)
// card tap → route /games/[id] → params → details screen

const PAGE_SIZE = 10;
const API_URL = 'https://www.cheapshark.com/api/1.0/deals';
const API_HEADERS = { 'User-Agent': 'PixelDeals/1.0 (React Native student project)' };

export default function GamesScreen() {
  // remote data + request state
  const [games, setGames] = useState<Game[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  // local data (игры, добавленные пользователем)
  const [localGames, setLocalGames] = useState<Game[]>([]);
  // input / UI state
  const [search, setSearch] = useState('');

  const router = useRouter();
  // params, с которыми модальное окно add-game возвращает новую игру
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
    // не добавляем одну и ту же игру дважды
    setLocalGames((prev) => (prev.some((g) => g.id === newId) ? prev : [newGame, ...prev]));
  }, [params]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const url = `${API_URL}?storeID=1&onSale=1&pageSize=${PAGE_SIZE}&pageNumber=${page - 1}`;
        const response = await fetch(url, { headers: API_HEADERS, signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        const data: Deal[] = await response.json();
        setGames(data.map(dealToGame));
        setTotalPages(Number(response.headers.get('X-Total-Page-Count') ?? 1));
      } catch (e) {
        if (controller.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Неизвестная ошибка');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [page, reloadKey]);

  function openDetails(game: Game) {
    // для локальной игры данные передаём через params, для remote — только id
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

  // ----- derived values -----
  const query = search.trim().toLowerCase();
  const allGames = [...localGames, ...games];
  const visibleGames = query
    ? allGames.filter((g) => g.title.toLowerCase().includes(query))
    : allGames;

  const header = (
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
        style={({ pressed }) => [styles.toggle, pressed && { opacity: 0.8 }]}>
        <Text style={styles.toggleText}>＋ Добавить свою игру</Text>
      </Pressable>
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>Ошибка загрузки: {error}</Text>
          <Pressable onPress={() => setReloadKey((k) => k + 1)}>
            <Text style={styles.retry}>Повторить</Text>
          </Pressable>
        </View>
      )}
    </View>
  );

  const empty = loading ? (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  ) : (
    <View style={styles.center}>
      <Text style={styles.emptyIcon}>🕹️</Text>
      <Text style={styles.muted}>
        {query ? `По запросу «${search}» ничего не найдено` : 'Список игр пуст'}
      </Text>
    </View>
  );

  const footer = (
    <View style={styles.pagination}>
      <Pressable
        disabled={page <= 1 || loading}
        onPress={() => setPage((prev) => prev - 1)}
        style={[styles.pageButton, (page <= 1 || loading) && styles.disabled]}>
        <Text style={styles.pageButtonText}>← Назад</Text>
      </Pressable>
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <Text style={styles.pageNumber}>
          {page} / {totalPages}
        </Text>
      )}
      <Pressable
        disabled={page >= totalPages || loading}
        onPress={() => setPage((prev) => prev + 1)}
        style={[styles.pageButton, (page >= totalPages || loading) && styles.disabled]}>
        <Text style={styles.pageButtonText}>Далее →</Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.safe}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          data={visibleGames}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <GameCard game={item} onPress={() => openDetails(item)} />}
          ListHeaderComponent={header}
          ListEmptyComponent={empty}
          ListFooterComponent={footer}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          onRefresh={() => setReloadKey((k) => k + 1)}
          refreshing={false}
        />
      </KeyboardAvoidingView>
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
  toggle: {
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  toggleText: { color: colors.primary, fontWeight: '800', fontSize: 16 },
  errorBox: {
    backgroundColor: '#3A1020',
    borderRadius: radius.md,
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  errorText: { color: colors.danger, flex: 1 },
  retry: { color: colors.text, fontWeight: '800' },
  center: { alignItems: 'center', padding: spacing.xl, gap: spacing.sm },
  emptyIcon: { fontSize: 40 },
  separator: { height: spacing.md },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
  pageButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  disabled: { opacity: 0.35 },
  pageButtonText: { color: colors.text, fontWeight: '800' },
  pageNumber: { color: colors.text, fontSize: 18, fontWeight: '900' },
});
