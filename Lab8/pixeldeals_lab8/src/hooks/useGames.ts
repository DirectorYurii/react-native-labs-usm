import { useEffect, useState } from 'react';

import { getGames } from '@/api/gamesApi';
import type { Game } from '@/types/game';

export const PAGE_SIZE = 10;

// Custom Hook: инкапсулирует state + effect + cleanup загрузки списка игр.
// Каждый вызов useGames() имеет СВОЙ state (Hook переиспользует логику, а не данные).
export function useGames(page: number) {
  const [games, setGames] = useState<Game[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError(null);
        const data = await getGames(page, PAGE_SIZE, controller.signal);
        setGames(data.games);
        setTotalPages(data.totalPages);
      } catch (e) {
        if (controller.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Неизвестная ошибка');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void load();
    return () => controller.abort();
  }, [page, reloadKey]);

  const reload = () => setReloadKey((k) => k + 1);

  return { games, totalPages, loading, error, reload };
}
