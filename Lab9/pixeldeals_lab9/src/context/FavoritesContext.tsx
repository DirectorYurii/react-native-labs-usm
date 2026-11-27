import { createContext, useContext, useReducer, type ReactNode } from 'react';

import type { Game } from '@/types/game';

import { favoritesReducer } from './favoritesReducer';

// Доменный API, который видят consumers (dispatch наружу не отдаём)
type FavoritesContextValue = {
  favorites: Game[];
  addFavorite: (game: Game) => void;
  removeFavorite: (gameId: string) => void;
  toggleFavorite: (game: Game) => void;
  clearFavorites: () => void;
  isFavorite: (gameId: string) => boolean;
};

// null как defaultValue — сигнал, что consumer находится вне Provider
export const FavoritesContext = createContext<FavoritesContextValue | null>(null);

// FavoritesProvider объединяет useReducer (изменение state) и Context (распространение)
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, dispatch] = useReducer(favoritesReducer, []);

  function addFavorite(game: Game) {
    dispatch({ type: 'add', game });
  }
  function removeFavorite(gameId: string) {
    dispatch({ type: 'remove', gameId });
  }
  function isFavorite(gameId: string) {
    return favorites.some((g) => g.id === gameId);
  }
  function toggleFavorite(game: Game) {
    if (isFavorite(game.id)) removeFavorite(game.id);
    else addFavorite(game);
  }
  function clearFavorites() {
    dispatch({ type: 'clear' });
  }

  return (
    <FavoritesContext
      value={{
        favorites,
        addFavorite,
        removeFavorite,
        toggleFavorite,
        clearFavorites,
        isFavorite,
      }}>
      {children}
    </FavoritesContext>
  );
}

// Custom Hook: удобный доступ + проверка, что вызов внутри Provider
export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used inside FavoritesProvider');
  }
  return context;
}
