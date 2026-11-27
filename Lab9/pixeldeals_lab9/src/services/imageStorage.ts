import { Directory, File, Paths } from 'expo-file-system';

// Постоянная директория приложения для обложек: <documents>/games/
// cache — временное хранилище (система может очистить),
// document — постоянное хранилище приложения (живёт до удаления приложения).
const IMAGES_DIR = new Directory(Paths.document, 'games');

function getExtension(uri: string) {
  const match = /\.([a-zA-Z0-9]+)(?:\?.*)?$/.exec(uri);
  const ext = match?.[1]?.toLowerCase();
  return ext && ['jpg', 'jpeg', 'png', 'webp', 'heic'].includes(ext) ? ext : 'jpg';
}

// Принадлежит ли URI нашей постоянной директории
export function isAppImage(uri: string | null): uri is string {
  return Boolean(uri && uri.startsWith(IMAGES_DIR.uri));
}

// Копирует выбранное изображение (временный/внешний URI) в постоянную директорию.
// Возвращает URI НОВОГО файла — именно он сохраняется в SQLite.
export async function saveImageToAppStorage(sourceUri: string): Promise<string> {
  if (isAppImage(sourceUri)) return sourceUri; // уже лежит в хранилище приложения

  IMAGES_DIR.create({ intermediates: true, idempotent: true });

  const source = new File(sourceUri);
  const destination = new File(IMAGES_DIR, `game_${Date.now()}.${getExtension(sourceUri)}`);
  await source.copy(destination);

  if (!destination.exists) {
    throw new Error('Файл изображения не был скопирован');
  }
  return destination.uri;
}

// Удаляет файл, только если он принадлежит приложению и существует.
// Ошибка удаления файла не должна ломать сценарий удаления товара — логируем её.
export function deleteAppImage(uri: string | null) {
  if (!isAppImage(uri)) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch (e) {
    console.warn('Не удалось удалить файл изображения', uri, e);
  }
}

// Проверка, что файл по URI существует (для fallback в UI)
export function imageFileExists(uri: string) {
  if (!uri.startsWith('file:')) return true; // http(s) и content:// не проверяем
  try {
    return new File(uri).exists;
  } catch {
    return false;
  }
}
