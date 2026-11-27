import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'pixeldeals.db';

// onInit для SQLiteProvider: создаём schema до того, как screens начнут читать данные
export async function initDatabase(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS local_games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL NOT NULL,
      created_at INTEGER NOT NULL
    );
  `);

  const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if ((result?.user_version ?? 0) < 1) {
    await db.execAsync('PRAGMA user_version = 1');
  }
}
