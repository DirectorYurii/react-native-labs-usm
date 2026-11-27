import type { Game } from '@/types/game';

// state — массив избранных игр
export type FavoritesState = Game[];

// action — описание события, которое произошло
export type FavoritesAction =
  | { type: 'add'; game: Game }
  | { type: 'remove'; gameId: string }
  | { type: 'clear' };

// Чистый reducer: (state, action) → новый state.
// Без мутаций, без fetch и без навигации.
export function favoritesReducer(state: FavoritesState, action: FavoritesAction): FavoritesState {
  switch (action.type) {
    case 'add':
      if (state.some((g) => g.id === action.game.id)) return state; // защита от дублей
      return [...state, action.game];
    case 'remove':
      return state.filter((g) => g.id !== action.gameId);
    case 'clear':
      return [];
    default:
      return state;
  }
}
