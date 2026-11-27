import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet } from 'react-native';

import { colors } from '@/constants/theme';
import { useFavorites } from '@/context/FavoritesContext';
import type { Game } from '@/types/game';

// Consumer общего Favorites state: одна и та же кнопка на карточке и в деталях
export function FavoriteButton({ game, size = 22 }: { game: Game; size?: number }) {
  const { toggleFavorite, isFavorite } = useFavorites();
  const favorite = isFavorite(game.id);

  return (
    <Pressable
      onPress={() => toggleFavorite(game)}
      hitSlop={10}
      accessibilityLabel={favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
      style={({ pressed }) => [
        styles.button,
        favorite && styles.active,
        pressed && styles.pressed,
      ]}>
      <Ionicons
        name={favorite ? 'heart' : 'heart-outline'}
        size={size}
        color={favorite ? colors.danger : colors.text}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: 'rgba(11, 11, 20, 0.75)',
    borderRadius: 999,
    padding: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  active: { borderColor: colors.danger },
  pressed: { transform: [{ scale: 0.9 }] },
});
