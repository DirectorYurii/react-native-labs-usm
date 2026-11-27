import { useEffect, useState } from 'react';

import { getGameDetails } from '@/api/gamesApi';
import type { GameDetails } from '@/types/game';

// Custom Hook для экрана деталей: загрузка одной игры по id
export function useGameDetails(id: string | null) {
  const [details, setDetails] = useState<GameDetails | null>(null);
  const [loading, setLoading] = useState(id !== null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id === null) return; // локальная игра — загружать нечего
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError(null);
        setDetails(await getGameDetails(id!, controller.signal));
      } catch (e) {
        if (controller.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Неизвестная ошибка');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void load();
    return () => controller.abort();
  }, [id]);

  return { details, loading, error };
}
