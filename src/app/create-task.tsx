import { router } from 'expo-router';

import { TaskForm } from '@/components/TaskForm';
import { useTasks } from '@/context/TasksContext';
import type { TaskFormValues } from '@/types/task';

/**
 * Screen for creating a new daily task in TaskMate.
 */
export default function CreateTaskScreen() {
  const { addTask } = useTasks();

  const navigateHome = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleSave = (values: TaskFormValues) => {
    addTask(values);
    navigateHome();
  };

  return (
    <TaskForm
      bannerTitle="Add a New Task"
      bannerSubtitle="Fill in the details below to add this task to your TaskMate list."
      bannerIcon="create-outline"
      submitLabel="Save Task"
      onSubmit={handleSave}
      onCancel={navigateHome}
    />
  );
}
