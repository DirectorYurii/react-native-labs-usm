import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>ЮГ</Text>
      </View>
      <Text style={styles.name}>Юрий Гончаров</Text>
      <Text style={styles.muted}>Группа IA2403 • USM</Text>

      <View style={styles.card}>
        <Row label="Приложение" value="PixelDeals" />
        <Row label="Стек" value="Expo SDK 57 • RN 0.86" />
        <Row label="Источник данных" value="CheapShark API" />
      </View>

      {/* Link — декларативный переход, часть JSX */}
      <Link href="/add-game" style={styles.link}>
        ＋ Добавить свою игру
      </Link>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: spacing.xl, gap: spacing.sm },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  avatarText: { color: colors.text, fontSize: 34, fontWeight: '900' },
  name: { color: colors.text, fontSize: 24, fontWeight: '800', marginTop: spacing.sm },
  muted: { color: colors.textMuted },
  card: {
    alignSelf: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  value: { color: colors.text, fontWeight: '700' },
  link: {
    marginTop: spacing.lg,
    color: colors.primary,
    fontWeight: '800',
    fontSize: 16,
    padding: spacing.md,
  },
});
