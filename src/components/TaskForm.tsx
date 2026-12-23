import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ComponentProps } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing } from '@/constants/theme';
import type { TaskFormValues, TaskPriority } from '@/types/task';
import { formatDueDate, getLocalISODate, isValidISODate } from '@/utils/date';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

interface TaskFormProps {
  bannerTitle: string;
  bannerSubtitle: string;
  bannerIcon: IoniconName;
  submitLabel: string;
  initialValues?: Partial<TaskFormValues>;
  onSubmit: (values: TaskFormValues) => void;
  onCancel: () => void;
}

const PRIORITIES: {
  value: TaskPriority;
  activeBg: string;
  activeBorder: string;
  activeText: string;
}[] = [
  {
    value: 'Low',
    activeBg: Colors.skyLight,
    activeBorder: Colors.sky,
    activeText: Colors.sky,
  },
  {
    value: 'Medium',
    activeBg: Colors.warningLight,
    activeBorder: Colors.warning,
    activeText: Colors.warning,
  },
  {
    value: 'High',
    activeBg: Colors.dangerLight,
    activeBorder: Colors.danger,
    activeText: Colors.danger,
  },
];

const DUE_DATE_PRESETS = [
  { label: 'Today', offset: 0 },
  { label: 'Tomorrow', offset: 1 },
  { label: 'In 3 Days', offset: 3 },
  { label: 'Next Week', offset: 7 },
] as const;

/**
 * Shared validated form used by both Create Task and Edit Task screens.
 */
export function TaskForm({
  bannerTitle,
  bannerSubtitle,
  bannerIcon,
  submitLabel,
  initialValues,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const insets = useSafeAreaInsets();

  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [dueDate, setDueDate] = useState(
    initialValues?.dueDate ?? getLocalISODate(0),
  );
  const [priority, setPriority] = useState<TaskPriority>(
    initialValues?.priority ?? 'Medium',
  );
  const [titleError, setTitleError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);

  const handleSubmit = () => {
    const trimmedTitle = title.trim();
    const trimmedDate = dueDate.trim();
    let hasError = false;

    if (!trimmedTitle) {
      setTitleError('Please enter a task title.');
      hasError = true;
    } else {
      setTitleError(null);
    }

    if (!isValidISODate(trimmedDate)) {
      setDateError('Enter a valid date in YYYY-MM-DD format.');
      hasError = true;
    } else {
      setDateError(null);
    }

    if (hasError) {
      return;
    }

    onSubmit({
      title: trimmedTitle,
      description: description.trim() ? description.trim() : undefined,
      dueDate: trimmedDate,
      priority,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, Spacing.md) + Spacing.lg },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.introBanner}>
            <View style={styles.introIcon}>
              <Ionicons name={bannerIcon} size={20} color={Colors.primary} />
            </View>
            <View style={styles.introTextWrap}>
              <Text style={styles.introTitle}>{bannerTitle}</Text>
              <Text style={styles.introSubtitle}>{bannerSubtitle}</Text>
            </View>
          </View>

          <View style={styles.formCard}>
            {/* Task Title (Required) */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>
                Task Title <Text style={styles.requiredMark}>*</Text>
              </Text>
              <TextInput
                value={title}
                onChangeText={(value) => {
                  setTitle(value);
                  if (titleError && value.trim()) {
                    setTitleError(null);
                  }
                }}
                placeholder="e.g., Review morning emails"
                placeholderTextColor={Colors.textMuted}
                style={[styles.input, titleError && styles.inputError]}
                returnKeyType="next"
                maxLength={120}
                accessibilityLabel="Task Title"
              />
              {titleError ? (
                <Text style={styles.errorText}>{titleError}</Text>
              ) : null}
            </View>

            {/* Description (Optional) */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>
                Description <Text style={styles.optionalTag}>(Optional)</Text>
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Add notes, steps, or helpful reminders..."
                placeholderTextColor={Colors.textMuted}
                style={[styles.input, styles.textArea]}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                maxLength={400}
                accessibilityLabel="Description"
              />
            </View>

            {/* Due Date */}
            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Due Date</Text>
                {isValidISODate(dueDate) ? (
                  <Text style={styles.datePreview}>{formatDueDate(dueDate)}</Text>
                ) : null}
              </View>

              <View style={styles.chipRow}>
                {DUE_DATE_PRESETS.map((preset) => {
                  const presetDate = getLocalISODate(preset.offset);
                  const isSelected = dueDate.trim() === presetDate;
                  return (
                    <Pressable
                      key={preset.label}
                      onPress={() => {
                        setDueDate(presetDate);
                        setDateError(null);
                      }}
                      android_ripple={{ color: Colors.accentLight }}
                      style={({ pressed }) => [
                        styles.presetChip,
                        isSelected && styles.presetChipSelected,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.presetChipText,
                          isSelected && styles.presetChipTextSelected,
                        ]}
                      >
                        {preset.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={[styles.dateInputRow, dateError && styles.inputError]}>
                <Ionicons name="calendar-outline" size={18} color={Colors.primary} />
                <TextInput
                  value={dueDate}
                  onChangeText={(value) => {
                    setDueDate(value);
                    if (dateError && isValidISODate(value)) {
                      setDateError(null);
                    }
                  }}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={Colors.textMuted}
                  style={styles.dateInput}
                  keyboardType="numbers-and-punctuation"
                  maxLength={10}
                  accessibilityLabel="Due Date"
                />
              </View>
              {dateError ? (
                <Text style={styles.errorText}>{dateError}</Text>
              ) : null}
            </View>

            {/* Priority */}
            <View style={styles.fieldGroupLast}>
              <Text style={styles.label}>Priority</Text>
              <View style={styles.priorityRow}>
                {PRIORITIES.map((option) => {
                  const selected = priority === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => setPriority(option.value)}
                      android_ripple={{ color: Colors.accentLight }}
                      style={({ pressed }) => [
                        styles.priorityButton,
                        selected && {
                          backgroundColor: option.activeBg,
                          borderColor: option.activeBorder,
                        },
                        pressed && styles.pressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                    >
                      <Ionicons
                        name={selected ? 'flag' : 'flag-outline'}
                        size={15}
                        color={selected ? option.activeText : Colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.priorityLabel,
                          selected && { color: option.activeText },
                        ]}
                      >
                        {option.value}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsRow}>
            <Pressable
              onPress={onCancel}
              android_ripple={{ color: Colors.accentLight }}
              style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Cancel"
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>

            <Pressable
              onPress={handleSubmit}
              android_ripple={{ color: Colors.primaryDark }}
              style={({ pressed }) => [
                styles.saveButton,
                pressed && styles.saveButtonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={submitLabel}
            >
              <Ionicons name="checkmark" size={20} color={Colors.white} />
              <Text style={styles.saveButtonText}>{submitLabel}</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.md,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  introBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  introIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.sm,
    backgroundColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introTextWrap: {
    flex: 1,
  },
  introTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  introSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  formCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.accentBorder,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  fieldGroup: {
    marginBottom: Spacing.md,
  },
  fieldGroupLast: {
    marginBottom: 4,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  requiredMark: {
    color: Colors.danger,
  },
  optionalTag: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  datePreview: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  textArea: {
    minHeight: 96,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.danger,
    marginTop: 6,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  presetChip: {
    backgroundColor: Colors.accentSurface,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  presetChipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  presetChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
  presetChipTextSelected: {
    color: Colors.white,
  },
  dateInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  dateInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.textPrimary,
    padding: 0,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  priorityButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingVertical: 12,
  },
  priorityLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.accentBorder,
    borderRadius: Radius.md,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
  },
  saveButton: {
    flex: 2,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonPressed: {
    backgroundColor: Colors.primaryDark,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.white,
  },
  pressed: {
    opacity: 0.8,
  },
});
