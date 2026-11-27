import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { GameForm, type GameFormValues } from '@/components/GameForm';
import { EmptyView } from '@/components/StateView';
import { spacing } from '@/constants/theme';
import { useLocalGames } from '@/context/LocalGamesContext';

// Update: форма заполняется текущими данными из SQLite (через Context)
export default function EditGameScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getGame, updateGame } = useLocalGames();
  const game = getGame(Number(id));

  if (!game) {
    return <EmptyView icon="🗑️" text="Игра не найдена" />;
  }

  async function handleSubmit(values: GameFormValues) {
    const result = await updateGame(game!.id, values);
    if (result.ok) {
      router.back();
    } else {
      Alert.alert('Ошибка', `Изменения не сохранены: ${result.error}`);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <GameForm
          initialValues={{
            title: game.title,
            description: game.description,
            price: game.price,
            imageUri: game.imageUri,
          }}
          onSubmit={handleSubmit}
          submitLabel="Сохранить изменения"
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg },
});
