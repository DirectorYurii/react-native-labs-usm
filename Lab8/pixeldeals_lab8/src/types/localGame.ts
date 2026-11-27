import type { Game } from './game';

// Игра, созданная пользователем и сохранённая в SQLite
export type LocalGame = {
  id: number;
  title: string;
  description: string;
  price: number;
  createdAt: number;
};

// Данные формы для INSERT / UPDATE
export type NewLocalGame = Omit<LocalGame, 'id' | 'createdAt'>;

// id локальной игры в маршрутах и Favorites: "local-<id>"
export const LOCAL_PREFIX = 'local-';

export function toLocalRouteId(id: number) {
  return `${LOCAL_PREFIX}${id}`;
}

export function parseLocalRouteId(routeId: string): number | null {
  if (!routeId.startsWith(LOCAL_PREFIX)) return null;
  const id = Number(routeId.slice(LOCAL_PREFIX.length));
  return Number.isInteger(id) ? id : null;
}

// LocalGame → общая UI-модель Game (для GameCard, Favorites)
export function localGameToGame(game: LocalGame): Game {
  return {
    id: toLocalRouteId(game.id),
    title: game.title,
    description: game.description,
    price: game.price,
    oldPrice: null,
    image: null,
    rating: null,
    source: 'local',
  };
}
