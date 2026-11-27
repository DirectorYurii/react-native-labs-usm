import { useRouter } from 'expo-router';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { GameForm, type GameFormValues } from '@/components/GameForm';
import { spacing } from '@/constants/theme';
import { useLocalGames } from '@/context/LocalGamesContext';

// Модальный экран: UI не выполняет SQL, а вызывает API LocalGamesProvider
export default function AddGameScreen() {
  const router = useRouter();
  const { addGame } = useLocalGames();

  async function handleSubmit(values: GameFormValues) {
    const result = await addGame(values);
    if (result.ok) {
      router.back();
    } else {
      Alert.alert('Ошибка', `Игра не сохранена: ${result.error}`);
    }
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
