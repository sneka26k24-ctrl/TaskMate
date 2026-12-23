import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TaskForm } from '@/components/TaskForm';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTasks } from '@/context/TasksContext';
import type { TaskFormValues } from '@/types/task';

/**
 * Screen for editing an existing TaskMate task by its route ID.
 */
export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { tasks, isLoading, updateTask } = useTasks();

  const task = tasks.find((item) => item.id === id);

  const navigateHome = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        <View style={styles.loadingCard}>
          <ActivityIndicator size="small" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading task details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!task) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        <View style={styles.notFoundCard}>
          <View style={styles.notFoundIcon}>
            <Ionicons name="alert-circle-outline" size={28} color={Colors.primary} />
          </View>
          <Text style={styles.notFoundTitle}>Task not found</Text>
          <Text style={styles.notFoundText}>
            This task may have been deleted or is no longer available.
          </Text>
          <Pressable
            onPress={navigateHome}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          >
            <Text style={styles.backButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const handleSave = (values: TaskFormValues) => {
    updateTask(task.id, values);
    navigateHome();
  };

  return (
    <TaskForm
      key={task.id}
      bannerTitle="Update Task"
      bannerSubtitle="Modify the title, description, due date, or priority below."
      bannerIcon="pencil-outline"
      submitLabel="Save Changes"
      initialValues={{
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        priority: task.priority,
      }}
      onSubmit={handleSave}
      onCancel={navigateHome}
    />
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    padding: Spacing.md,
  },
  loadingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    padding: Spacing.lg,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  notFoundCard: {
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    padding: Spacing.lg,
    alignItems: 'center',
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  notFoundIcon: {
    width: 56,
    height: 56,
    borderRadius: Radius.full,
    backgroundColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  notFoundText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  backButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
});