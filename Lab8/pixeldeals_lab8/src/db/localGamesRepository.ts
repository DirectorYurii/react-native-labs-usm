import type { SQLiteDatabase } from 'expo-sqlite';

import type { LocalGame, NewLocalGame } from '@/types/localGame';

// Строка таблицы local_games так, как её возвращает SQLite (snake_case)
type LocalGameRow = {
  id: number;
  title: string;
  description: string;
  price: number;
  created_at: number;
};

// Единое соглашение: database row (snake_case) → TypeScript-модель (camelCase)
function rowToLocalGame(row: LocalGameRow): LocalGame {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: row.price,
    createdAt: row.created_at,
  };
}

// Read
export async function getAllLocalGames(db: SQLiteDatabase): Promise<LocalGame[]> {
  const rows = await db.getAllAsync<LocalGameRow>(
    'SELECT * FROM local_games ORDER BY created_at DESC'
  );
  return rows.map(rowToLocalGame);
}

// Create — все пользовательские значения передаются через SQL parameters (?)
export async function insertLocalGame(db: SQLiteDatabase, game: NewLocalGame): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO local_games (title, description, price, created_at) VALUES (?, ?, ?, ?)',
    game.title,
    game.description,
    game.price,
    Date.now()
  );
  return result.lastInsertRowId;
}

// Update — обязательно с WHERE id = ?
export async function updateLocalGame(
  db: SQLiteDatabase,
  id: number,
  game: NewLocalGame
): Promise<void> {
  await db.runAsync(
    'UPDATE local_games SET title = ?, description = ?, price = ? WHERE id = ?',
    game.title,
    game.description,
    game.price,
    id
  );
}

// Delete — обязательно с WHERE id = ?
export async function deleteLocalGame(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM local_games WHERE id = ?', id);
}
