import type { Href } from 'expo-router';

import type { Game } from '@/types/game';

// Href экрана деталей. Локальные игры теперь читаются из SQLite по id,
// поэтому и для remote, и для local достаточно передать только id.
export function getGameHref(game: Game): Href {
  return { pathname: '/games/[id]', params: { id: game.id } };
}
