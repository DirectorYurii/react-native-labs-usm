import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

type PaginationProps = {
  page: number;
  totalPages: number;
  loading: boolean;
  onPrev: () => void;
  onNext: () => void;
};

// Props вниз, callbacks вверх: компонент не владеет state страницы
export function Pagination({ page, totalPages, loading, onPrev, onNext }: PaginationProps) {
  const prevDisabled = page <= 1 || loading;
  const nextDisabled = page >= totalPages || loading;

  return (
    <View style={styles.row}>
      <Pressable
        disabled={prevDisabled}
        onPress={onPrev}
        style={[styles.button, prevDisabled && styles.disabled]}>
        <Text style={styles.buttonText}>← Назад</Text>
      </Pressable>
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <Text style={styles.page}>
          {page} / {totalPages}
        </Text>
      )}
      <Pressable
        disabled={nextDisabled}
        onPress={onNext}
        style={[styles.button, nextDisabled && styles.disabled]}>
        <Text style={styles.buttonText}>Далее →</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  disabled: { opacity: 0.35 },
  buttonText: { color: colors.text, fontWeight: '800' },
  page: { color: colors.text, fontSize: 18, fontWeight: '900' },
});
