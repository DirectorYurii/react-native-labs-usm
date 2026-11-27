import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '@/constants/theme';

// Лабораторная работа №2 — базовый интерфейс: View, Text, Image, Pressable, StyleSheet
// Экран витрины игрового магазина PixelDeals (пока статические данные)

const FEATURED = {
  title: 'Cyberpunk 2077',
  genre: 'RPG • Open World',
  image: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/header.jpg',
  oldPrice: 59.99,
  price: 23.99,
  rating: 86,
};

const GENRES = ['Action', 'RPG', 'Shooter', 'Indie', 'Strategy', 'Racing'];

const TOP_DEALS = [
  {
    id: '1',
    title: 'Elden Ring',
    image: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg',
    price: 35.99,
    discount: 40,
  },
  {
    id: '2',
    title: 'The Witcher 3',
    image: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/292030/header.jpg',
    price: 7.99,
    discount: 80,
  },
];

export default function HomeScreen() {
  const discount = Math.round((1 - FEATURED.price / FEATURED.oldPrice) * 100);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Шапка */}
        <View style={styles.header}>
          <Text style={styles.logo}>
            Pixel<Text style={styles.logoAccent}>Deals</Text>
          </Text>
          <Text style={styles.subtitle}>Лучшие скидки на PC-игры</Text>
        </View>

        {/* Главная карточка */}
        <View style={styles.featuredCard}>
          <Image source={{ uri: FEATURED.image }} style={styles.featuredImage} resizeMode="cover" />
          <View style={styles.badge}>
            <Text style={styles.badgeText}>-{discount}%</Text>
          </View>
          <View style={styles.featuredBody}>
            <Text style={styles.featuredLabel}>ИГРА ДНЯ</Text>
            <Text style={styles.featuredTitle}>{FEATURED.title}</Text>
            <Text style={styles.muted}>{FEATURED.genre}</Text>

            <View style={styles.priceRow}>
              <Text style={styles.oldPrice}>${FEATURED.oldPrice}</Text>
              <Text style={styles.price}>${FEATURED.price}</Text>
              <Text style={styles.rating}>★ {FEATURED.rating}</Text>
            </View>

            <View style={styles.buttonsRow}>
              <Pressable
                onPress={() => Alert.alert('PixelDeals', `${FEATURED.title} добавлена в корзину`)}
                style={({ pressed }) => [styles.button, styles.buttonPrimary, pressed && styles.pressed]}>
                <Text style={styles.buttonText}>В корзину</Text>
              </Pressable>
              <Pressable
                onPress={() => Alert.alert('PixelDeals', 'Добавлено в избранное')}
                style={({ pressed }) => [styles.button, styles.buttonOutline, pressed && styles.pressed]}>
                <Text style={[styles.buttonText, { color: colors.primary }]}>♡ Wishlist</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Жанры */}
        <Text style={styles.sectionTitle}>Жанры</Text>
        <View style={styles.chips}>
          {GENRES.map((genre) => (
            <View key={genre} style={styles.chip}>
              <Text style={styles.chipText}>{genre}</Text>
            </View>
          ))}
        </View>

        {/* Топ скидок */}
        <Text style={styles.sectionTitle}>Топ скидок</Text>
        {TOP_DEALS.map((deal) => (
          <View key={deal.id} style={styles.dealRow}>
            <Image source={{ uri: deal.image }} style={styles.dealImage} />
            <View style={styles.dealInfo}>
              <Text style={styles.dealTitle}>{deal.title}</Text>
              <Text style={styles.dealPrice}>${deal.price}</Text>
            </View>
            <View style={styles.dealBadge}>
              <Text style={styles.dealBadgeText}>-{deal.discount}%</Text>
            </View>
          </View>
        ))}

        <Text style={styles.footer}>Лабораторная работа №2 • Гончаров Юрий • IA2403</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  header: { marginBottom: spacing.sm },
  logo: { fontSize: 34, fontWeight: '900', color: colors.text, letterSpacing: 1 },
  logoAccent: { color: colors.primary },
  subtitle: { color: colors.textMuted, fontSize: 15, marginTop: 2 },
  featuredCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  featuredImage: { width: '100%', aspectRatio: 460 / 215 },
  badge: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  badgeText: { color: colors.background, fontWeight: '900' },
  featuredBody: { padding: spacing.lg, gap: spacing.xs },
  featuredLabel: { color: colors.accent, fontWeight: '800', fontSize: 12, letterSpacing: 2 },
  featuredTitle: { color: colors.text, fontSize: 24, fontWeight: '800' },
  muted: { color: colors.textMuted },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm },
  oldPrice: { color: colors.textMuted, textDecorationLine: 'line-through', fontSize: 16 },
  price: { color: colors.accent, fontSize: 26, fontWeight: '900' },
  rating: { color: colors.warning, marginLeft: 'auto', fontWeight: '700' },
  buttonsRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  button: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  buttonPrimary: { backgroundColor: colors.primary },
  buttonOutline: { borderWidth: 2, borderColor: colors.primary },
  buttonText: { color: colors.text, fontWeight: '800', fontSize: 16 },
  pressed: { opacity: 0.7, transform: [{ scale: 0.97 }] },
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '800', marginTop: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: { color: colors.text, fontWeight: '600' },
  dealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: spacing.md,
  },
  dealImage: { width: 110, height: 52, borderRadius: radius.sm },
  dealInfo: { flex: 1 },
  dealTitle: { color: colors.text, fontWeight: '700', fontSize: 15 },
  dealPrice: { color: colors.accent, fontWeight: '800', marginTop: 2 },
  dealBadge: {
    backgroundColor: colors.danger,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  dealBadgeText: { color: colors.text, fontWeight: '800' },
  footer: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.lg, fontSize: 12 },
});
