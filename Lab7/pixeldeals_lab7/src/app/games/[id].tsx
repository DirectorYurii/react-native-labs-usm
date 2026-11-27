import { Stack, useLocalSearchParams } from 'expo-router';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FavoriteButton } from '@/components/FavoriteButton';
import { ErrorView, LoadingView } from '@/components/StateView';
import { getStoreName } from '@/constants/stores';
import { colors, radius, spacing } from '@/constants/theme';
import { useGameDetails } from '@/hooks/useGameDetails';
import { getSteamImage, type Game } from '@/types/game';

// Dynamic route /games/[id]: route читает params и делегирует загрузку Hook-у
export default function GameDetailsScreen() {
  const params = useLocalSearchParams<{
    id: string;
    title?: string;
    description?: string;
    price?: string;
    image?: string;
  }>();
  const isLocal = params.id.startsWith('local-');
  const { details, loading, error } = useGameDetails(isLocal ? null : params.id);

  if (isLocal) {
    const localGame: Game = {
      id: params.id,
      title: params.title ?? 'Моя игра',
      description: params.description ?? '',
      price: Number(params.price),
      oldPrice: null,
      image: params.image || null,
      rating: null,
      source: 'local',
    };
    return (
      <ScrollView contentContainerStyle={styles.content}>
        <Stack.Screen
          options={{
            title: localGame.title,
            headerRight: () => <FavoriteButton game={localGame} />,
          }}
        />
        {params.image ? (
          <Image source={{ uri: params.image }} style={styles.cover} />
        ) : (
          <View style={[styles.cover, styles.placeholder]}>
            <Text style={{ fontSize: 64 }}>🎮</Text>
          </View>
        )}
        <Text style={styles.badge}>МОЯ ИГРА</Text>
        <Text style={styles.title}>{params.title}</Text>
        <Text style={styles.price}>${Number(params.price).toFixed(2)}</Text>
        <Text style={styles.sectionTitle}>Описание</Text>
        <Text style={styles.text}>{params.description}</Text>
      </ScrollView>
    );
  }

  if (loading) return <LoadingView />;
  if (error || !details) return <ErrorView message={error ?? 'Игра не найдена'} />;

  const best = details.deals[0];
  const image = getSteamImage(details.info.steamAppID, details.info.thumb);
  // Game-модель для общего Favorites state
  const game: Game = {
    id: params.id,
    title: details.info.title,
    description: `Лучшая цена: ${best ? getStoreName(best.storeID) : '—'}`,
    price: Number(best?.price ?? 0),
    oldPrice: best ? Number(best.retailPrice) : null,
    image,
    rating: null,
    source: 'remote',
  };
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen
        options={{ title: details.info.title, headerRight: () => <FavoriteButton game={game} /> }}
      />
      <Image source={{ uri: image }} style={styles.cover} />
      <Text style={styles.title}>{details.info.title}</Text>
      {best && (
        <View style={styles.priceRow}>
          <Text style={styles.oldPrice}>${best.retailPrice}</Text>
          <Text style={styles.price}>${best.price}</Text>
        </View>
      )}
      <View style={styles.infoCard}>
        <Text style={styles.text}>Минимальная цена за всё время</Text>
        <Text style={styles.record}>
          ${details.cheapestPriceEver.price} •{' '}
          {new Date(details.cheapestPriceEver.date * 1000).toLocaleDateString()}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Цены в магазинах</Text>
      {details.deals.map((deal) => (
        <View key={deal.dealID} style={styles.dealRow}>
          <Text style={styles.store}>{getStoreName(deal.storeID)}</Text>
          <Text style={styles.savings}>-{Math.round(Number(deal.savings))}%</Text>
          <Text style={styles.dealPrice}>${deal.price}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  cover: { width: '100%', aspectRatio: 460 / 215, borderRadius: radius.lg },
  placeholder: {
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    color: colors.text,
    fontWeight: '900',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  title: { color: colors.text, fontSize: 26, fontWeight: '900' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  oldPrice: { color: colors.textMuted, textDecorationLine: 'line-through', fontSize: 18 },
  price: { color: colors.accent, fontSize: 30, fontWeight: '900' },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.accent,
  },
  record: { color: colors.text, fontWeight: '800', fontSize: 18, marginTop: 2 },
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '800', marginTop: spacing.sm },
  text: { color: colors.textMuted, fontSize: 15, lineHeight: 21 },
  dealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    padding: spacing.md,
    gap: spacing.md,
  },
  store: { color: colors.text, fontWeight: '700', flex: 1 },
  savings: { color: colors.danger, fontWeight: '800' },
  dealPrice: {
    color: colors.accent,
    fontWeight: '900',
    fontSize: 16,
    minWidth: 60,
    textAlign: 'right',
  },
});
