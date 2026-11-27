import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';
import {
  pickImageFromGallery,
  takePhotoWithCamera,
  type PickImageResult,
} from '@/services/imagePicker';

export type GameFormValues = {
  title: string;
  description: string;
  price: number;
  imageUri: string | null;
};

type GameFormProps = {
  initialValues?: GameFormValues;
  onSubmit: (values: GameFormValues) => Promise<void> | void;
  submitLabel?: string;
};

// Форма своей игры (создание и редактирование).
// Каждое поле — controlled input; validation вычисляется из текущих значений.
export function GameForm({ initialValues, onSubmit, submitLabel = 'Сохранить' }: GameFormProps) {
  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [price, setPrice] = useState(initialValues ? String(initialValues.price) : '');
  // Временный state формы: URI выбранного изображения (может указывать на cache / внешний ресурс)
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(
    initialValues?.imageUri ?? null
  );
  const [previewFailed, setPreviewFailed] = useState(false);
  const [picking, setPicking] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handlePick(source: 'gallery' | 'camera') {
    if (picking) return;
    try {
      setPicking(true);
      const result: PickImageResult =
        source === 'gallery' ? await pickImageFromGallery() : await takePhotoWithCamera();
      if (result.status === 'picked') {
        setSelectedImageUri(result.uri);
        setPreviewFailed(false);
      } else if (result.status === 'denied') {
        Alert.alert('Нет разрешения', result.message);
      }
      // canceled — пользователь передумал, это не ошибка: форма остаётся как была
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось получить изображение');
    } finally {
      setPicking(false);
    }
  }

  const priceNumber = Number(price.replace(',', '.'));
  const titleError = title.trim().length < 2 ? 'Введите минимум 2 символа' : null;
  const descriptionError = description.trim().length < 10 ? 'Описание — минимум 10 символов' : null;
  const priceError =
    price.trim() === '' || Number.isNaN(priceNumber) || priceNumber <= 0
      ? 'Введите цену больше 0'
      : null;
  const hasErrors = Boolean(titleError || descriptionError || priceError);

  async function handleSubmit() {
    setSubmitted(true);
    if (hasErrors || saving) return;
    Keyboard.dismiss();
    try {
      setSaving(true);
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        price: Math.round(priceNumber * 100) / 100,
        imageUri: selectedImageUri,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.form}>
      <Field label="Название" error={submitted ? titleError : null}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Например: Hollow Knight"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
      </Field>
      <Field label="Описание" error={submitted ? descriptionError : null}>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Коротко об игре"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, styles.multiline]}
          multiline
        />
      </Field>
      <Field label="Цена, $" error={submitted ? priceError : null}>
        <TextInput
          value={price}
          onChangeText={setPrice}
          placeholder="9.99"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          inputMode="decimal"
          keyboardType="decimal-pad"
        />
      </Field>

      <Field label="Обложка" error={null}>
        <View style={styles.imageButtons}>
          <Pressable
            onPress={() => handlePick('gallery')}
            disabled={picking}
            style={({ pressed }) => [styles.imageButton, pressed && { opacity: 0.7 }]}>
            <Ionicons name="images-outline" size={18} color={colors.primary} />
            <Text style={styles.imageButtonText}>Choose from Gallery</Text>
          </Pressable>
          <Pressable
            onPress={() => handlePick('camera')}
            disabled={picking}
            style={({ pressed }) => [styles.imageButton, pressed && { opacity: 0.7 }]}>
            <Ionicons name="camera-outline" size={18} color={colors.primary} />
            <Text style={styles.imageButtonText}>Take Photo</Text>
          </Pressable>
        </View>

        {/* Preview до сохранения */}
        {selectedImageUri && (
          <View>
            {previewFailed ? (
              <View style={[styles.preview, styles.previewFallback]}>
                <Text style={styles.fallbackText}>Файл изображения недоступен</Text>
              </View>
            ) : (
              <Image
                source={{ uri: selectedImageUri }}
                style={styles.preview}
                onError={() => setPreviewFailed(true)}
              />
            )}
            <Pressable
              onPress={() => setSelectedImageUri(null)}
              hitSlop={8}
              style={styles.removeImage}>
              <Ionicons name="close" size={18} color={colors.text} />
            </Pressable>
          </View>
        )}
      </Field>

      <Pressable
        onPress={handleSubmit}
        disabled={saving}
        style={({ pressed }) => [styles.submit, (pressed || saving) && { opacity: 0.7 }]}>
        {saving ? (
          <ActivityIndicator color={colors.text} />
        ) : (
          <Text style={styles.submitText}>{submitLabel}</Text>
        )}
      </Pressable>
    </View>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error: string | null;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  field: { gap: spacing.xs },
  label: { color: colors.textMuted, fontWeight: '700', fontSize: 13 },
  input: {
    backgroundColor: colors.background,
    color: colors.text,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16,
  },
  multiline: { minHeight: 70, textAlignVertical: 'top' },
  error: { color: colors.danger, fontSize: 13 },
  imageButtons: { flexDirection: 'row', gap: spacing.sm },
  imageButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
  },
  imageButtonText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  preview: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radius.md,
    marginTop: spacing.sm,
  },
  previewFallback: {
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: { color: colors.textMuted },
  removeImage: {
    position: 'absolute',
    top: spacing.sm + 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 999,
    padding: 4,
  },
  submit: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  submitText: { color: colors.text, fontWeight: '900', fontSize: 16 },
});
