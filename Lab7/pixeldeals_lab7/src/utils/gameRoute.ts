import type { Href } from 'expo-router';

import type { Game } from '@/types/game';

// Href экрана деталей: для remote-игры достаточно id,
// для локальной данные передаются через params
export function getGameHref(game: Game): Href {
  return {
    pathname: '/games/[id]',
    params:
      game.source === 'local'
        ? {
            id: game.id,
            title: game.title,
            description: game.description,
            price: String(game.price),
            image: game.image ?? '',
          }
        : { id: game.id },
  };
}
