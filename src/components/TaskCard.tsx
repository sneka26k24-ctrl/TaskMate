import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import type { Task, TaskPriority } from '@/types/task';
import { formatDueDate, isTaskOverdue } from '@/utils/date';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const PRIORITY_STYLES: Record<
  TaskPriority,
  { backgroundColor: string; textColor: string; accentColor: string }
> = {
  Low: {
    backgroundColor: Colors.skyLight,
    textColor: Colors.sky,
    accentColor: Colors.sky,
  },
  Medium: {
    backgroundColor: Colors.warningLight,
    textColor: Colors.warning,
    accentColor: Colors.warning,
  },
  High: {
    backgroundColor: Colors.dangerLight,
    textColor: Colors.danger,
    accentColor: Colors.danger,
  },
};

/**
 * Interactive task card with completion toggle, priority indicator, due/overdue state, and Edit/Delete actions.
 */
export function TaskCard({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const priorityStyle = PRIORITY_STYLES[task.priority];
  const overdue = isTaskOverdue(task.dueDate, task.completed);

  return (
    <View
      style={[
        styles.card,
        overdue && styles.cardOverdue,
        task.completed && styles.cardCompleted,
      ]}
    >
      <View
        style={[
          styles.priorityAccentBar,
          {
            backgroundColor: task.completed
              ? Colors.border
              : priorityStyle.accentColor,
          },
        ]}
      />

      <Pressable
        onPress={() => onToggleComplete(task.id)}
        hitSlop={8}
        android_ripple={{ color: Colors.accentLight, borderless: true }}
        style={({ pressed }) => [styles.checkboxWrap, pressed && styles.pressed]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        accessibilityLabel={
          task.completed
            ? `Mark ${task.title} as pending`
            : `Mark ${task.title} as completed`
        }
      >
        <View
          style={[
            styles.checkbox,
            overdue && styles.checkboxOverdue,
            task.completed && styles.checkboxChecked,
          ]}
        >
          {task.completed ? (
            <Ionicons name="checkmark" size={16} color={Colors.white} />
          ) : null}
        </View>
      </Pressable>

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text
            style={[styles.title, task.completed && styles.titleCompleted]}
            numberOfLines={2}
          >
            {task.title}
          </Text>

          <View style={styles.actionGroup}>
            <Pressable
              onPress={() => onEdit(task)}
              hitSlop={6}
              android_ripple={{ color: Colors.accentLight, borderless: true }}
              style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${task.title}`}
            >
              <Ionicons name="create-outline" size={17} color={Colors.primary} />
            </Pressable>

            <Pressable
              onPress={() => onDelete(task)}
              hitSlop={6}
              android_ripple={{ color: Colors.dangerLight, borderless: true }}
              style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${task.title}`}
            >
              <Ionicons name="trash-outline" size={17} color={Colors.danger} />
            </Pressable>
          </View>
        </View>

        {task.description ? (
          <Text
            style={[styles.description, task.completed && styles.descriptionCompleted]}
            numberOfLines={3}
          >
            {task.description}
          </Text>
        ) : null}

        <View style={styles.metaRow}>
          <View
            style={[
              styles.dueBadge,
              overdue && styles.dueBadgeOverdue,
              task.completed && styles.dueBadgeCompleted,
            ]}
          >
            <Ionicons
              name={overdue ? 'alert-circle-outline' : 'calendar-outline'}
              size={13}
              color={
                task.completed
                  ? Colors.textMuted
                  : overdue
                    ? Colors.danger
                    : Colors.primary
              }
            />
            <Text
              style={[
                styles.dueText,
                overdue && styles.dueTextOverdue,
                task.completed && styles.dueTextCompleted,
              ]}
            >
              {formatDueDate(task.dueDate)}
            </Text>
          </View>

          {overdue ? (
            <View style={styles.overdueBadge}>
              <Text style={styles.overdueText}>Overdue</Text>
            </View>
          ) : null}

          <View
            style={[
              styles.priorityBadge,
              {
                backgroundColor: task.completed
                  ? Colors.border
                  : priorityStyle.backgroundColor,
              },
            ]}
          >
            <View
              style={[
                styles.priorityDot,
                {
                  backgroundColor: task.completed
                    ? Colors.textMuted
                    : priorityStyle.textColor,
                },
              ]}
            />
            <Text
              style={[
                styles.priorityText,
                {
                  color: task.completed ? Colors.textMuted : priorityStyle.textColor,
                },
              ]}
            >
              {task.priority}
            </Text>
          </View>

          {task.completed ? (
            <View style={styles.doneBadge}>
              <Ionicons name="checkmark-circle" size={12} color={Colors.success} />
              <Text style={styles.doneText}>Completed</Text>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.accentBorder,
    paddingVertical: Spacing.md,
    paddingRight: Spacing.md,
    paddingLeft: 12,
    overflow: 'hidden',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardOverdue: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FFFBFB',
  },
  cardCompleted: {
    backgroundColor: Colors.surfaceSubtle,
    borderColor: Colors.border,
    elevation: 0,
    opacity: 0.85,
  },
  priorityAccentBar: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: Radius.full,
  },
  checkboxWrap: {
    paddingTop: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: Radius.full,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  checkboxOverdue: {
    borderColor: Colors.danger,
  },
  checkboxChecked: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  content: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  editButton: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.accentSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButton: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginTop: 4,
  },
  descriptionCompleted: {
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  dueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.accentSurface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  dueBadgeOverdue: {
    backgroundColor: Colors.dangerLight,
  },
  dueBadgeCompleted: {
    backgroundColor: Colors.border,
  },
  dueText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
  dueTextOverdue: {
    color: Colors.danger,
  },
  dueTextCompleted: {
    color: Colors.textMuted,
  },
  overdueBadge: {
    backgroundColor: Colors.danger,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  overdueText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: 0.2,
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  priorityDot: {
    width: 7,
    height: 7,
    borderRadius: Radius.full,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  doneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.successLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  doneText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.success,
  },
});
