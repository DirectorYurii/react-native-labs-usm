import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

export type GameFormValues = {
  title: string;
  description: string;
  price: number;
  imageUrl: string | null;
};

type GameFormProps = {
  onSubmit: (values: GameFormValues) => void;
  submitLabel?: string;
};

// Форма добавления своей игры: каждое поле — controlled input со своим useState
export function GameForm({ onSubmit, submitLabel = 'Добавить игру' }: GameFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Validation как вычисление (derived values), а не отдельный state
  const priceNumber = Number(price.replace(',', '.'));
  const titleError = title.trim().length < 2 ? 'Введите минимум 2 символа' : null;
  const descriptionError =
    description.trim().length < 10 ? 'Описание — минимум 10 символов' : null;
  const priceError =
    price.trim() === '' || Number.isNaN(priceNumber) || priceNumber <= 0
      ? 'Введите цену больше 0'
      : null;
  const imageError =
    imageUrl.trim() !== '' && !/^https?:\/\//.test(imageUrl.trim())
      ? 'Ссылка должна начинаться с http(s)://'
      : null;
  const hasErrors = Boolean(titleError || descriptionError || priceError || imageError);

  function resetForm() {
    setTitle('');
    setDescription('');
    setPrice('');
    setImageUrl('');
    setSubmitted(false);
  }

  function handleSubmit() {
    setSubmitted(true);
    if (hasErrors) return;
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      price: Math.round(priceNumber * 100) / 100,
      imageUrl: imageUrl.trim() || null,
    });
    resetForm();
    Keyboard.dismiss();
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
      <Field label="Ссылка на обложку (необязательно)" error={submitted ? imageError : null}>
        <TextInput
          value={imageUrl}
          onChangeText={setImageUrl}
          placeholder="https://..."
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          autoCapitalize="none"
          inputMode="url"
        />
      </Field>

      <Pressable
        onPress={handleSubmit}
        style={({ pressed }) => [styles.submit, pressed && { opacity: 0.8 }]}>
        <Text style={styles.submitText}>{submitLabel}</Text>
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
  submit: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  submitText: { color: colors.text, fontWeight: '900', fontSize: 16 },
});
