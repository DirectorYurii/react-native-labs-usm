import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import {
  deleteLocalGame,
  getAllLocalGames,
  getLocalGameById,
  insertLocalGame,
  updateLocalGame,
} from '@/db/localGamesRepository';
import { deleteAppImage, saveImageToAppStorage } from '@/services/imageStorage';
import type { LocalGame, NewLocalGame } from '@/types/localGame';

export type WriteResult = { ok: true } | { ok: false; error: string };

type LocalGamesContextValue = {
  games: LocalGame[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  getGame: (id: number) => LocalGame | undefined;
  addGame: (game: NewLocalGame) => Promise<WriteResult>;
  updateGame: (id: number, game: NewLocalGame) => Promise<WriteResult>;
  removeGame: (id: number) => Promise<WriteResult>;
};

const LocalGamesContext = createContext<LocalGamesContextValue | null>(null);

function getMessage(e: unknown) {
  return e instanceof Error ? e.message : 'Ошибка базы данных';
}

// LocalGamesProvider — единая точка изменения local_games.
// SQLite — persistent source of truth, React state — реактивное представление для UI.
// Поток: UI → Context API → FileSystem (copy/delete) + SQLite (write) → reload → rerender
// UI не выполняет SQL и не работает с файлами напрямую.
export function LocalGamesProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [games, setGames] = useState<LocalGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setError(null);
      setGames(await getAllLocalGames(db));
    } catch (e) {
      setError(getMessage(e));
    } finally {
      setLoading(false);
    }
  }, [db]);

  // первый SELECT при запуске — данные переживают restart приложения
  useEffect(() => {
    void reload();
  }, [reload]);

  // Общая обёртка write-операций: write → reload → результат.
  // Возвращаем результат, чтобы UI не показывал ложный успех при ошибке SQLite.
  async function runWrite(operation: () => Promise<unknown>): Promise<WriteResult> {
    try {
      await operation();
      await reload();
      return { ok: true };
    } catch (e) {
      const message = getMessage(e);
      setError(message);
      return { ok: false, error: message };
    }
  }

  // CREATE: FileSystem (copy) → SQLite (INSERT) → reload
  const addGame = (input: NewLocalGame) =>
    runWrite(async () => {
      // 1) сначала копируем файл; если копирование упало — INSERT не выполняется
      const imageUri = input.imageUri ? await saveImageToAppStorage(input.imageUri) : null;
      try {
        // 2) в SQLite пишем URI ПОСТОЯННОГО файла
        await insertLocalGame(db, { ...input, imageUri });
      } catch (e) {
        deleteAppImage(imageUri); // INSERT не удался — не оставляем «осиротевший» файл
        throw e;
      }
    });

  // UPDATE: новое изображение копируется, старое удаляется только после успешного UPDATE
  const updateGame = (id: number, input: NewLocalGame) =>
    runWrite(async () => {
      const existing = await getLocalGameById(db, id);
      if (!existing) throw new Error('Игра не найдена');

      const imageChanged = input.imageUri !== existing.imageUri;
      const imageUri =
        imageChanged && input.imageUri
          ? await saveImageToAppStorage(input.imageUri)
          : input.imageUri;

      try {
        await updateLocalGame(db, id, { ...input, imageUri });
      } catch (e) {
        if (imageChanged) deleteAppImage(imageUri);
        throw e;
      }
      if (imageChanged) deleteAppImage(existing.imageUri);
    });

  // DELETE: получить imageUri → удалить row → удалить файл → reload
  const removeGame = (id: number) =>
    runWrite(async () => {
      const existing = await getLocalGameById(db, id);
      await deleteLocalGame(db, id);
      deleteAppImage(existing?.imageUri ?? null);
    });

  function getGame(id: number) {
    return games.find((g) => g.id === id);
  }

  return (
    <LocalGamesContext
      value={{ games, loading, error, reload, getGame, addGame, updateGame, removeGame }}>
      {children}
    </LocalGamesContext>
  );
}

export function useLocalGames() {
  const context = useContext(LocalGamesContext);
  if (!context) {
    throw new Error('useLocalGames must be used inside LocalGamesProvider');
  }
  return context;
}
