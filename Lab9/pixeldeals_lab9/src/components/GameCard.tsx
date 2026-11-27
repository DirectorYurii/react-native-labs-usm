import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';
import type { Game } from '@/types/game';

import { FavoriteButton } from './FavoriteButton';

type GameCardProps = {
  game: Game;
  onPress?: () => void;
};

// Карточка игры: получает данные только через props
export function GameCard({ game, onPress }: GameCardProps) {
  // если локальный файл отсутствует или не загрузился — показываем fallback, а не падаем
  const [imageFailed, setImageFailed] = useState(false);
  const discount =
    game.oldPrice && game.oldPrice > game.price
      ? Math.round((1 - game.price / game.oldPrice) * 100)
      : null;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      {game.image && !imageFailed ? (
        <Image
          source={{ uri: game.image }}
          style={styles.image}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={styles.placeholderText}>🎮</Text>
        </View>
      )}
      <View style={styles.favorite}>
        <FavoriteButton game={game} />
      </View>
      {game.source === 'local' && (
        <View style={styles.localBadge}>
          <Text style={styles.localBadgeText}>МОЯ ИГРА</Text>
        </View>
      )}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {game.title}
        </Text>
        <Text style={styles.description} numberOfLines={1}>
          {game.description}
        </Text>
        <View style={styles.priceRow}>
          {discount !== null && <Text style={styles.oldPrice}>${game.oldPrice?.toFixed(2)}</Text>}
          <Text style={styles.price}>${game.price.toFixed(2)}</Text>
          {game.rating !== null && <Text style={styles.rating}>★ {game.rating}%</Text>}
          {discount !== null && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>-{discount}%</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.8, transform: [{ scale: 0.99 }] },
  image: { width: '100%', aspectRatio: 460 / 215 },
  placeholder: {
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: { fontSize: 48 },
  favorite: { position: 'absolute', top: spacing.sm, right: spacing.sm },
  localBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  localBadgeText: { color: colors.text, fontWeight: '900', fontSize: 11, letterSpacing: 1 },
  body: { padding: spacing.md, gap: 2 },
  title: { color: colors.text, fontSize: 17, fontWeight: '800' },
  description: { color: colors.textMuted, fontSize: 13 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.xs },
  oldPrice: { color: colors.textMuted, textDecorationLine: 'line-through' },
  price: { color: colors.accent, fontSize: 20, fontWeight: '900' },
  rating: { color: colors.warning, fontWeight: '700' },
  badge: {
    marginLeft: 'auto',
    backgroundColor: colors.danger,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  badgeText: { color: colors.text, fontWeight: '800' },
});
