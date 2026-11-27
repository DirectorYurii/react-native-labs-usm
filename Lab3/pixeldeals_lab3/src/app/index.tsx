import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '@/constants/theme';

// Лабораторная работа №3 — state, effects и данные из внешнего API
// Источник данных: CheapShark API (скидки на PC-игры в Steam)

const PAGE_SIZE = 10;
const API_URL = 'https://www.cheapshark.com/api/1.0/deals';
// CheapShark требует «описательный» User-Agent у HTTP-клиента
const API_HEADERS = { 'User-Agent': 'PixelDeals/1.0 (React Native student project)' };

type Deal = {
  dealID: string;
  gameID: string;
  title: string;
  salePrice: string;
  normalPrice: string;
  savings: string;
  steamRatingPercent: string;
  steamRatingText: string | null;
  steamAppID: string | null;
  thumb: string;
  releaseDate: number;
};

function getImage(deal: Deal) {
  return deal.steamAppID
    ? `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${deal.steamAppID}/header.jpg`
    : deal.thumb;
}

export default function DealsScreen() {
  // ----- state -----
  const [page, setPage] = useState(1);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [onlyTopRated, setOnlyTopRated] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // ----- effect: загрузка страницы при изменении page -----
  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError(null);
        // page (1, 2, 3...) превращается в pageNumber API (0, 1, 2...)
        const url = `${API_URL}?storeID=1&onSale=1&pageSize=${PAGE_SIZE}&pageNumber=${page - 1}`;
        const response = await fetch(url, { headers: API_HEADERS, signal: controller.signal });
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        const data: Deal[] = await response.json();
        setDeals(data);
        setTotalPages(Number(response.headers.get('X-Total-Page-Count') ?? 1));
      } catch (e) {
        if (controller.signal.aborted) return; // запрос отменён — не ошибка
        setError(e instanceof Error ? e.message : 'Неизвестная ошибка');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    // cleanup: отменяем устаревший запрос при смене страницы / размонтировании
    return () => controller.abort();
  }, [page, reloadKey]);

  // ----- derived values (не храним в state) -----
  const visibleDeals = onlyTopRated
    ? deals.filter((d) => Number(d.steamRatingPercent) >= 80)
    : deals;
  const canGoBack = page > 1;
  const canGoNext = page < totalPages;

  // ----- conditional rendering для request states -----
  function renderContent() {
    if (loading && deals.length === 0) {
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.muted}>Загружаем скидки...</Text>
        </View>
      );
    }
    if (error) {
      return (
        <View style={styles.center}>
          <Text style={styles.errorTitle}>Не удалось загрузить данные</Text>
          <Text style={styles.muted}>{error}</Text>
          <Pressable style={styles.retry} onPress={() => setReloadKey((k) => k + 1)}>
            <Text style={styles.retryText}>Повторить</Text>
          </Pressable>
        </View>
      );
    }
    if (visibleDeals.length === 0) {
      return (
        <View style={styles.center}>
          <Text style={styles.emptyIcon}>🎮</Text>
          <Text style={styles.muted}>На этой странице нет подходящих игр</Text>
        </View>
      );
    }
    return visibleDeals.map((deal) => {
      const isOpen = selectedId === deal.dealID;
      return (
        <Pressable
          key={deal.dealID}
          onPress={() => setSelectedId((prev) => (prev === deal.dealID ? null : deal.dealID))}
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
          <Image source={{ uri: getImage(deal) }} style={styles.cardImage} />
          <View style={styles.cardBody}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {deal.title}
            </Text>
            <View style={styles.priceRow}>
              <Text style={styles.oldPrice}>${deal.normalPrice}</Text>
              <Text style={styles.price}>${deal.salePrice}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>-{Math.round(Number(deal.savings))}%</Text>
              </View>
            </View>
            {isOpen && (
              <View style={styles.details}>
                <Text style={styles.muted}>
                  Steam: {deal.steamRatingText ?? 'нет оценок'} ({deal.steamRatingPercent}%)
                </Text>
                <Text style={styles.muted}>
                  Релиз:{' '}
                  {deal.releaseDate ? new Date(deal.releaseDate * 1000).toLocaleDateString() : '—'}
                </Text>
              </View>
            )}
          </View>
        </Pressable>
      );
    });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={loading && deals.length > 0}
            onRefresh={() => setReloadKey((k) => k + 1)}
            tintColor={colors.primary}
          />
        }>
        <Text style={styles.logo}>
          Pixel<Text style={styles.logoAccent}>Deals</Text>
        </Text>
        <Text style={styles.muted}>Скидки Steam • страница {page} из {totalPages || '…'}</Text>

        <View style={styles.filterRow}>
          <Text style={styles.filterText}>Только рейтинг 80%+</Text>
          <Switch
            value={onlyTopRated}
            onValueChange={setOnlyTopRated}
            trackColor={{ true: colors.primary, false: colors.border }}
          />
        </View>

        {renderContent()}

        <View style={styles.pagination}>
          <Pressable
            disabled={!canGoBack || loading}
            onPress={() => setPage((prev) => prev - 1)}
            style={[styles.pageButton, (!canGoBack || loading) && styles.disabled]}>
            <Text style={styles.pageButtonText}>← Назад</Text>
          </Pressable>
          <Text style={styles.pageNumber}>{page}</Text>
          <Pressable
            disabled={!canGoNext || loading}
            onPress={() => setPage((prev) => prev + 1)}
            style={[styles.pageButton, (!canGoNext || loading) && styles.disabled]}>
            <Text style={styles.pageButtonText}>Далее →</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
  logo: { fontSize: 32, fontWeight: '900', color: colors.text },
  logoAccent: { color: colors.primary },
  muted: { color: colors.textMuted },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  filterText: { color: colors.text, fontWeight: '600' },
  center: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm },
  errorTitle: { color: colors.danger, fontWeight: '800', fontSize: 17 },
  retry: {
    marginTop: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  retryText: { color: colors.text, fontWeight: '800' },
  emptyIcon: { fontSize: 40 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.8 },
  cardImage: { width: '100%', aspectRatio: 460 / 215 },
  cardBody: { padding: spacing.md, gap: spacing.xs },
  cardTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  oldPrice: { color: colors.textMuted, textDecorationLine: 'line-through' },
  price: { color: colors.accent, fontSize: 20, fontWeight: '900' },
  badge: {
    marginLeft: 'auto',
    backgroundColor: colors.danger,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  badgeText: { color: colors.text, fontWeight: '800' },
  details: { marginTop: spacing.xs, gap: 2 },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  pageButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  disabled: { opacity: 0.35 },
  pageButtonText: { color: colors.text, fontWeight: '800' },
  pageNumber: { color: colors.text, fontSize: 20, fontWeight: '900' },
});
