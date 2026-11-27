import { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

export type GameFormValues = {
  title: string;
  description: string;
  price: number;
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
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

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
  submit: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  submitText: { color: colors.text, fontWeight: '900', fontSize: 16 },
});
