import type { SQLiteDatabase } from 'expo-sqlite';

import type { LocalGame } from '@/types/localGame';

// Строка таблицы local_games так, как её возвращает SQLite (snake_case)
type LocalGameRow = {
  id: number;
  title: string;
  description: string;
  price: number;
  image_uri: string | null;
  created_at: number;
};

// Данные для записи: imageUri здесь уже URI постоянного файла приложения
export type LocalGameRecord = {
  title: string;
  description: string;
  price: number;
  imageUri: string | null;
};

// Единое соглашение: database row (snake_case) → TypeScript-модель (camelCase)
function rowToLocalGame(row: LocalGameRow): LocalGame {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: row.price,
    imageUri: row.image_uri ?? null,
    createdAt: row.created_at,
  };
}

// Read: все игры
export async function getAllLocalGames(db: SQLiteDatabase): Promise<LocalGame[]> {
  const rows = await db.getAllAsync<LocalGameRow>(
    'SELECT id, title, description, price, image_uri, created_at FROM local_games ORDER BY created_at DESC'
  );
  return rows.map(rowToLocalGame);
}

// Read: одна игра (нужна, чтобы узнать image_uri перед UPDATE/DELETE)
export async function getLocalGameById(db: SQLiteDatabase, id: number): Promise<LocalGame | null> {
  const row = await db.getFirstAsync<LocalGameRow>(
    'SELECT id, title, description, price, image_uri, created_at FROM local_games WHERE id = ?',
    id
  );
  return row ? rowToLocalGame(row) : null;
}

// Create — все пользовательские значения передаются через SQL parameters (?)
export async function insertLocalGame(db: SQLiteDatabase, game: LocalGameRecord): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO local_games (title, description, price, image_uri, created_at) VALUES (?, ?, ?, ?, ?)',
    game.title,
    game.description,
    game.price,
    game.imageUri,
    Date.now()
  );
  return result.lastInsertRowId;
}

// Update — обязательно с WHERE id = ?
export async function updateLocalGame(
  db: SQLiteDatabase,
  id: number,
  game: LocalGameRecord
): Promise<void> {
  await db.runAsync(
    'UPDATE local_games SET title = ?, description = ?, price = ?, image_uri = ? WHERE id = ?',
    game.title,
    game.description,
    game.price,
    game.imageUri,
    id
  );
}

// Delete — обязательно с WHERE id = ?
export async function deleteLocalGame(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM local_games WHERE id = ?', id);
}
