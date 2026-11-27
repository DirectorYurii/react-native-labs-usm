import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';

// Раздел «Избранное» — пока заглушка, общий state появится в следующих работах
export default function FavoritesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>💜</Text>
      <Text style={styles.title}>Избранное пусто</Text>
      <Text style={styles.text}>
        Здесь появятся игры, отмеченные сердечком. Для этого нужен общий state между экранами.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  icon: { fontSize: 56 },
  title: { color: colors.text, fontSize: 22, fontWeight: '800' },
  text: { color: colors.textMuted, textAlign: 'center' },
});
