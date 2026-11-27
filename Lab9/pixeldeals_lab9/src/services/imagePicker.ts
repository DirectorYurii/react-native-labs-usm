import * as ImagePicker from 'expo-image-picker';

// Device API: системная галерея и системная камера через expo-image-picker.
// Результат различает три ситуации: выбрано / отменено / нет разрешения.
export type PickImageResult =
  | { status: 'picked'; uri: string }
  | { status: 'canceled' }
  | { status: 'denied'; message: string };

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [16, 9],
  quality: 0.8,
};

function toResult(result: ImagePicker.ImagePickerResult): PickImageResult {
  // отмена выбора — это не ошибка
  if (result.canceled || result.assets.length === 0) return { status: 'canceled' };
  return { status: 'picked', uri: result.assets[0].uri };
}

export async function pickImageFromGallery(): Promise<PickImageResult> {
  // при необходимости запрашиваем доступ к медиатеке
  const current = await ImagePicker.getMediaLibraryPermissionsAsync();
  if (!current.granted) {
    const requested = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!requested.granted) {
      return {
        status: 'denied',
        message: 'Нет доступа к галерее. Разрешите доступ к фото в настройках устройства.',
      };
    }
  }
  return toResult(await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS));
}

export async function takePhotoWithCamera(): Promise<PickImageResult> {
  // 1) проверяем текущее разрешение, 2) если нет — запрашиваем
  let permission = await ImagePicker.getCameraPermissionsAsync();
  if (!permission.granted && permission.canAskAgain) {
    permission = await ImagePicker.requestCameraPermissionsAsync();
  }
  // 3) denied — камеру не открываем
  if (!permission.granted) {
    return {
      status: 'denied',
      message: 'Нет доступа к камере. Разрешите доступ к камере в настройках устройства.',
    };
  }
  return toResult(await ImagePicker.launchCameraAsync(PICKER_OPTIONS));
}
