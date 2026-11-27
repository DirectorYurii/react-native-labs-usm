import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { GameForm, type GameFormValues } from '@/components/GameForm';
import { spacing } from '@/constants/theme';

// Модальный экран добавления игры.
// После submit возвращаемся в магазин и передаём новую игру через route params.
export default function AddGameScreen() {
  const router = useRouter();

  function handleSubmit(values: GameFormValues) {
    router.dismissTo({
      pathname: '/',
      params: {
        newId: `local-${Date.now()}`,
        newTitle: values.title,
        newDescription: values.description,
        newPrice: String(values.price),
        newImage: values.imageUrl ?? '',
      },
    });
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <GameForm onSubmit={handleSubmit} submitLabel="Сохранить" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg },
});
