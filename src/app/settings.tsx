import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTasks } from '@/context/TasksContext';

/**
 * Lightweight Settings screen for TaskMate app info and task cleanup.
 */
export default function SettingsScreen() {
  const { tasks, clearCompletedTasks } = useTasks();
  const completedCount = tasks.filter((task) => task.completed).length;
  const appVersion = Constants.expoConfig?.version;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconBox}>
              <Ionicons name="checkmark-done" size={22} color={Colors.primary} />
            </View>
            <View style={styles.textWrap}>
              <Text style={styles.title}>TaskMate</Text>
              <Text style={styles.subtitle}>
                Daily Task Manager
                {appVersion ? ` · v${appVersion}` : ''}
              </Text>
            </View>
          </View>
          <Text style={styles.description}>
            Plan your day, keep important tasks in view, and track what you have
            completed.
          </Text>
          <Pressable
            onPress={() => router.push('/about')}
            android_ripple={{ color: Colors.accentLight }}
            style={({ pressed }) => [
              styles.aboutButton,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="About TaskMate"
          >
            <View style={styles.aboutButtonLabel}>
              <Ionicons
                name="information-circle-outline"
                size={19}
                color={Colors.primary}
              />
              <Text style={styles.aboutButtonText}>About TaskMate</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={Colors.textMuted}
            />
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Task Management</Text>
          <Text style={styles.helperText}>
            Completed tasks: {completedCount}
          </Text>
          <Pressable
            onPress={clearCompletedTasks}
            disabled={completedCount === 0}
            android_ripple={{ color: Colors.accentLight }}
            style={({ pressed }) => [
              styles.clearButton,
              completedCount === 0 && styles.clearButtonDisabled,
              pressed && completedCount > 0 && styles.pressed,
            ]}
          >
            <Ionicons
              name="trash-outline"
              size={18}
              color={completedCount === 0 ? Colors.textMuted : Colors.primary}
            />
            <Text
              style={[
                styles.clearButtonText,
                completedCount === 0 && styles.clearButtonTextDisabled,
              ]}
            >
              Clear Completed Tasks
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    padding: Spacing.md,
    gap: Spacing.md,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    padding: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.sm,
    backgroundColor: Colors.accentSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },
  aboutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    backgroundColor: Colors.accentSurface,
  },
  aboutButtonLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  aboutButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  helperText: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.accentSurface,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    borderRadius: Radius.sm,
    paddingVertical: 12,
  },
  clearButtonDisabled: {
    backgroundColor: Colors.surfaceSubtle,
    borderColor: Colors.border,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  clearButtonTextDisabled: {
    color: Colors.textMuted,
  },
  pressed: {
    opacity: 0.75,
  },
});
