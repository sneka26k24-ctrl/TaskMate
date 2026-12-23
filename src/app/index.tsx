import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmModal } from '@/components/ConfirmModal';
import { EmptyTasksState } from '@/components/EmptyTasksState';
import { SummaryCard } from '@/components/SummaryCard';
import { TaskCard } from '@/components/TaskCard';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTasks } from '@/context/TasksContext';
import type { Task } from '@/types/task';
import { formatTodayDate } from '@/utils/date';

type TaskFilter = 'All' | 'Pending' | 'Completed';

function formatAddedDate(createdAt: string): string {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) {
    return 'Recently added';
  }
  return `Added ${date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })}`;
}

/**
 * Main TaskMate dashboard showing greeting, date, summary cards,
 * search bar, All/Pending/Completed filters, task lists, and floating "+" button.
 */
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isCompact = width < 360;

  const { tasks, isLoading, toggleTaskCompleted, deleteTask } = useTasks();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<TaskFilter>('All');
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  const now = new Date();
  const todayLabel = formatTodayDate(now);
  const greeting =
    now.getHours() < 12
      ? 'Good morning!'
      : now.getHours() < 18
        ? 'Good afternoon!'
        : 'Good evening!';
  const pendingTasksList = tasks.filter((task) => !task.completed);
  const completedTasksList = tasks.filter((task) => task.completed);

  const totalTasks = tasks.length;
  const pendingCount = pendingTasksList.length;
  const completedCount = completedTasksList.length;
  const completionPercent =
    totalTasks === 0 ? 0 : Math.round((completedCount / totalTasks) * 100);
  const recentlyAddedTasks = [...tasks]
    .sort((a, b) => {
      const aCreatedAt = Date.parse(a.createdAt);
      const bCreatedAt = Date.parse(b.createdAt);
      return (Number.isNaN(bCreatedAt) ? 0 : bCreatedAt) -
        (Number.isNaN(aCreatedAt) ? 0 : aCreatedAt);
    })
    .slice(0, 3);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchesSearch = (task: Task) =>
    !normalizedQuery || task.title.toLowerCase().includes(normalizedQuery);

  const filteredPending =
    activeFilter === 'Completed' ? [] : pendingTasksList.filter(matchesSearch);
  const filteredCompleted =
    activeFilter === 'Pending' ? [] : completedTasksList.filter(matchesSearch);
  const filteredTotalCount = filteredPending.length + filteredCompleted.length;

  const filterOptions: { key: TaskFilter; label: string; count: number }[] = [
    { key: 'All', label: 'All', count: totalTasks },
    { key: 'Pending', label: 'Pending', count: pendingCount },
    { key: 'Completed', label: 'Completed', count: completedCount },
  ];

  const handleEditTask = (task: Task) => {
    router.push({
      pathname: '/edit-task/[id]',
      params: { id: task.id },
    });
  };

  const handleConfirmDelete = () => {
    if (!taskToDelete) {
      return;
    }
    deleteTask(taskToDelete.id);
    setTaskToDelete(null);
  };

  const renderTaskListContent = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingCard}>
          <ActivityIndicator size="small" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading your saved tasks...</Text>
        </View>
      );
    }

    if (tasks.length === 0) {
      return <EmptyTasksState />;
    }

    if (normalizedQuery && filteredTotalCount === 0) {
      return (
        <EmptyTasksState
          icon="search-outline"
          title="No matching tasks"
          description={`No ${activeFilter === 'All' ? '' : `${activeFilter.toLowerCase()} `}tasks match "${searchQuery.trim()}".`}
          actionLabel="Clear Search"
          onAction={() => setSearchQuery('')}
        />
      );
    }

    if (activeFilter === 'Pending') {
      if (filteredPending.length === 0) {
        return (
          <EmptyTasksState
            icon="checkmark-done-circle-outline"
            title="No pending tasks"
            description="All your tasks are completed. Tap + to add a new task or switch to All."
            actionLabel="Show All Tasks"
            onAction={() => setActiveFilter('All')}
          />
        );
      }

      return (
        <View style={styles.taskList}>
          {filteredPending.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleComplete={toggleTaskCompleted}
              onEdit={handleEditTask}
              onDelete={setTaskToDelete}
            />
          ))}
        </View>
      );
    }

    if (activeFilter === 'Completed') {
      if (filteredCompleted.length === 0) {
        return (
          <EmptyTasksState
            icon="time-outline"
            title="No completed tasks yet"
            description="Complete a task by tapping its checkbox on the Pending list."
            actionLabel="Show Pending Tasks"
            onAction={() => setActiveFilter('Pending')}
          />
        );
      }

      return (
        <View style={styles.taskList}>
          {filteredCompleted.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleComplete={toggleTaskCompleted}
              onEdit={handleEditTask}
              onDelete={setTaskToDelete}
            />
          ))}
        </View>
      );
    }

    return (
      <View style={styles.listsWrapper}>
        {(!normalizedQuery || filteredPending.length > 0) ? (
          <View style={styles.subSection}>
            <View style={styles.subSectionHeader}>
              <View style={styles.subTitleRow}>
                <Ionicons name="time-outline" size={16} color={Colors.sky} />
                <Text style={styles.subSectionTitle}>Pending</Text>
              </View>
              <View style={[styles.miniPill, { backgroundColor: Colors.skyLight }]}>
                <Text style={[styles.miniPillText, { color: Colors.sky }]}>
                  {filteredPending.length}
                </Text>
              </View>
            </View>

            {filteredPending.length === 0 ? (
              <View style={styles.subEmptyCard}>
                <Text style={styles.subEmptyText}>
                  All caught up! No pending tasks left.
                </Text>
              </View>
            ) : (
              <View style={styles.taskList}>
                {filteredPending.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggleComplete={toggleTaskCompleted}
                    onEdit={handleEditTask}
                    onDelete={setTaskToDelete}
                  />
                ))}
              </View>
            )}
          </View>
        ) : null}

        {(!normalizedQuery || filteredCompleted.length > 0) ? (
          <View style={styles.subSection}>
            <View style={styles.subSectionHeader}>
              <View style={styles.subTitleRow}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={16}
                  color={Colors.success}
                />
                <Text style={styles.subSectionTitle}>Completed</Text>
              </View>
              <View style={[styles.miniPill, { backgroundColor: Colors.successLight }]}>
                <Text style={[styles.miniPillText, { color: Colors.success }]}>
                  {filteredCompleted.length}
                </Text>
              </View>
            </View>

            {filteredCompleted.length === 0 ? (
              <View style={styles.subEmptyCard}>
                <Text style={styles.subEmptyText}>
                  No completed tasks yet. Tap a checkbox when you finish a task.
                </Text>
              </View>
            ) : (
              <View style={styles.taskList}>
                {filteredCompleted.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggleComplete={toggleTaskCompleted}
                    onEdit={handleEditTask}
                    onDelete={setTaskToDelete}
                  />
                ))}
              </View>
            )}
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          isCompact && styles.scrollContentCompact,
          { paddingBottom: Math.max(insets.bottom, Spacing.md) + 92 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Top App Header */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.brandIcon}>
              <Ionicons name="checkmark-done" size={20} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.appName}>TaskMate</Text>
              <Text style={styles.appTagline}>Daily Task Manager</Text>
            </View>
          </View>

          <Pressable
            onPress={() => router.push('/settings')}
            android_ripple={{ color: Colors.accentLight, borderless: true }}
            style={({ pressed }) => [styles.settingsButton, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Open settings"
          >
            <Ionicons name="settings-outline" size={22} color={Colors.primary} />
          </Pressable>
        </View>

        {/* Welcome Greeting & Date Card */}
        <View style={styles.welcomeSection}>
          <Text style={[styles.greeting, isCompact && styles.greetingCompact]}>
            {greeting}
          </Text>
          <Text style={styles.welcomeSubtitle}>
            Here&apos;s a quick look at your day.
          </Text>
          <View style={styles.dateBadge}>
            <Ionicons name="calendar-outline" size={15} color={Colors.primary} />
            <Text style={styles.dateText}>{todayLabel}</Text>
          </View>
        </View>

        {/* Summary Cards */}
        <View style={[styles.summaryRow, isCompact && styles.summaryRowCompact]}>
          <SummaryCard
            label="Total Tasks"
            count={totalTasks}
            icon="layers-outline"
            iconColor={Colors.primary}
            iconBackground={Colors.accentSurface}
          />
          <SummaryCard
            label="Pending Tasks"
            count={pendingCount}
            icon="time-outline"
            iconColor={Colors.sky}
            iconBackground={Colors.skyLight}
          />
          <SummaryCard
            label="Completed Tasks"
            count={completedCount}
            icon="checkmark-circle-outline"
            iconColor={Colors.success}
            iconBackground={Colors.successLight}
          />
        </View>

        {/* Completion Progress */}
        <View
          style={styles.progressCard}
          accessibilityRole="progressbar"
          accessibilityLabel={`Task completion ${completionPercent}%`}
          accessibilityValue={{ min: 0, max: 100, now: completionPercent }}
        >
          <View style={styles.progressHeader}>
            <View style={styles.progressTitleRow}>
              <View style={styles.progressIcon}>
                <Ionicons
                  name="trending-up-outline"
                  size={17}
                  color={Colors.success}
                />
              </View>
              <Text style={styles.progressTitle}>Your progress</Text>
            </View>
            <Text style={styles.progressPercent}>{completionPercent}%</Text>
          </View>
          <View
            style={styles.progressTrack}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <View
              style={[
                styles.progressFill,
                { width: `${completionPercent}%` },
              ]}
            />
          </View>
          <Text style={styles.progressCaption}>
            {totalTasks === 0
              ? 'Add a task to start tracking your progress.'
              : `${completedCount} of ${totalTasks} ${
                  totalTasks === 1 ? 'task' : 'tasks'
                } completed`}
          </Text>
        </View>

        {/* Recently Added Tasks */}
        {recentlyAddedTasks.length > 0 ? (
          <View style={styles.recentSection}>
            <View style={styles.recentHeader}>
              <Text style={styles.sectionTitle}>Recently added</Text>
              <Text style={styles.recentSubtitle}>Newest first</Text>
            </View>
            <View style={styles.recentCard}>
              {recentlyAddedTasks.map((task, index) => (
                <View key={task.id}>
                  <View style={styles.recentTaskRow}>
                    <View
                      style={[
                        styles.recentTaskIcon,
                        task.completed && styles.recentTaskIconCompleted,
                      ]}
                    >
                      <Ionicons
                        name={
                          task.completed
                            ? 'checkmark-circle'
                            : 'ellipse-outline'
                        }
                        size={18}
                        color={
                          task.completed ? Colors.success : Colors.primary
                        }
                      />
                    </View>
                    <View style={styles.recentTaskContent}>
                      <Text
                        style={[
                          styles.recentTaskTitle,
                          task.completed && styles.recentTaskTitleCompleted,
                        ]}
                        numberOfLines={1}
                      >
                        {task.title}
                      </Text>
                      <Text style={styles.recentTaskDate}>
                        {formatAddedDate(task.createdAt)}
                      </Text>
                    </View>
                    <View style={styles.recentPriorityBadge}>
                      <Text style={styles.recentPriorityText}>
                        {task.priority}
                      </Text>
                    </View>
                  </View>
                  {index < recentlyAddedTasks.length - 1 ? (
                    <View style={styles.recentDivider} />
                  ) : null}
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* My Tasks Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Tasks</Text>
            <View style={styles.countPill}>
              <Text style={styles.countPillText}>
                {filteredTotalCount} {filteredTotalCount === 1 ? 'task' : 'tasks'}
              </Text>
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={18} color={Colors.textMuted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search tasks by title..."
              placeholderTextColor={Colors.textMuted}
              style={styles.searchInput}
              returnKeyType="search"
              clearButtonMode="never"
              accessibilityLabel="Search tasks by title"
            />
            {searchQuery.length > 0 ? (
              <Pressable
                onPress={() => setSearchQuery('')}
                hitSlop={8}
                style={({ pressed }) => [styles.clearSearchBtn, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
              >
                <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
              </Pressable>
            ) : null}
          </View>

          {/* Filter Chips */}
          <View style={styles.filterRow}>
            {filterOptions.map((option) => {
              const selected = activeFilter === option.key;
              return (
                <Pressable
                  key={option.key}
                  onPress={() => setActiveFilter(option.key)}
                  android_ripple={{ color: Colors.accentLight }}
                  style={({ pressed }) => [
                    styles.filterChip,
                    selected && styles.filterChipActive,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Filter by ${option.label} tasks`}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      selected && styles.filterChipTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                  <View
                    style={[
                      styles.filterCountBadge,
                      selected && styles.filterCountBadgeActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterCountText,
                        selected && styles.filterCountTextActive,
                      ]}
                    >
                      {option.count}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {renderTaskListContent()}
        </View>
      </ScrollView>

      {/* Floating "+" Button */}
      <Pressable
        onPress={() => router.push('/create-task')}
        android_ripple={{ color: Colors.primaryDark, borderless: false }}
        style={({ pressed }) => [
          styles.fab,
          { bottom: Math.max(insets.bottom, Spacing.md) + 16 },
          pressed && styles.fabPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Create a new task"
      >
        <Ionicons name="add" size={28} color={Colors.white} />
      </Pressable>

      {/* Delete Confirmation Dialog */}
      <ConfirmModal
        visible={taskToDelete !== null}
        title="Delete Task?"
        message={
          taskToDelete
            ? `Are you sure you want to delete "${taskToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  scrollContentCompact: {
    paddingHorizontal: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    backgroundColor: Colors.accentSurface,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  appTagline: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    backgroundColor: Colors.accentSurface,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
  welcomeSection: {
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  greetingCompact: {
    fontSize: 24,
  },
  welcomeSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginBottom: 14,
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: Spacing.lg,
  },
  summaryRowCompact: {
    gap: 8,
  },
  progressCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.accentBorder,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  progressTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  progressIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: Colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  progressPercent: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.success,
  },
  progressTrack: {
    height: 9,
    backgroundColor: Colors.successLight,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: Radius.full,
  },
  progressCaption: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 9,
  },
  recentSection: {
    marginBottom: Spacing.lg,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  recentSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  recentCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.accentBorder,
    paddingHorizontal: Spacing.md,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  recentTaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 13,
  },
  recentTaskIcon: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.accentSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentTaskIconCompleted: {
    backgroundColor: Colors.successLight,
  },
  recentTaskContent: {
    flex: 1,
    minWidth: 0,
  },
  recentTaskTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  recentTaskTitleCompleted: {
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  recentTaskDate: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 3,
  },
  recentPriorityBadge: {
    backgroundColor: Colors.accentSurface,
    borderRadius: Radius.full,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  recentPriorityText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.primary,
  },
  recentDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginLeft: 44,
  },
  section: {
    marginBottom: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  countPill: {
    backgroundColor: Colors.accentSurface,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.accentLight,
  },
  countPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    minHeight: 46,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.textPrimary,
    paddingVertical: 10,
  },
  clearSearchBtn: {
    padding: 2,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: Spacing.md,
  },
  filterChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    borderRadius: Radius.full,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  filterChipTextActive: {
    color: Colors.white,
  },
  filterCountBadge: {
    backgroundColor: Colors.accentLight,
    borderRadius: Radius.full,
    paddingHorizontal: 7,
    paddingVertical: 1,
  },
  filterCountBadgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  filterCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
  },
  filterCountTextActive: {
    color: Colors.white,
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
  },
  loadingText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  listsWrapper: {
    gap: Spacing.lg,
  },
  subSection: {
    gap: 10,
  },
  subSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  subSectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  miniPill: {
    borderRadius: Radius.full,
    paddingHorizontal: 9,
    paddingVertical: 2,
  },
  miniPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  subEmptyCard: {
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  subEmptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  taskList: {
    gap: 10,
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 58,
    height: 58,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  fabPressed: {
    transform: [{ scale: 0.96 }],
    backgroundColor: Colors.primaryDark,
  },
});
