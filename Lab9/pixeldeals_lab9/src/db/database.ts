import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'pixeldeals.db';

// Текущая версия schema:
//   1 — таблица local_games (лабораторная №8)
//   2 — добавлено поле image_uri (лабораторная №9)
const DATABASE_VERSION = 2;

// onInit для SQLiteProvider: создание schema + простая migration через PRAGMA user_version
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
  let version = result?.user_version ?? 0;
  if (version >= DATABASE_VERSION) return;

  if (version < 1) {
    version = 1;
  }

  // CREATE TABLE IF NOT EXISTS не меняет уже существующую таблицу,
  // поэтому новое поле добавляем через ALTER TABLE — один раз, данные сохраняются.
  if (version < 2) {
    await db.execAsync('ALTER TABLE local_games ADD COLUMN image_uri TEXT;');
    version = 2;
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}
