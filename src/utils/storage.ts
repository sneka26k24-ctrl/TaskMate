import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Task } from '@/types/task';

export const TASKS_STORAGE_KEY = '@taskmate/tasks_v1';

let writeQueue: Promise<void> = Promise.resolve();

function isValidStoredTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  const hasValidDescription =
    candidate.description === undefined ||
    typeof candidate.description === 'string';

  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.title === 'string' &&
    candidate.title.trim().length > 0 &&
    hasValidDescription &&
    typeof candidate.dueDate === 'string' &&
    (candidate.priority === 'Low' ||
      candidate.priority === 'Medium' ||
      candidate.priority === 'High') &&
    typeof candidate.completed === 'boolean' &&
    typeof candidate.createdAt === 'string'
  );
}

/**
 * Loads saved tasks from AsyncStorage. Read and parsing errors are left to the
 * caller to handle so they cannot be mistaken for an empty task list.
 */
export async function loadStoredTasks(): Promise<Task[]> {
  const raw = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
  if (raw === null) {
    return [];
  }

  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error('Stored tasks must be an array.');
  }
  const tasks = parsed.filter(isValidStoredTask);
  if (tasks.length !== parsed.length) {
    throw new Error('Stored tasks contain invalid task records.');
  }
  return tasks;
}

/**
 * Persists the full task list to AsyncStorage using a serialized write queue
 * so rapid updates always commit in order.
 */
export function saveStoredTasks(tasks: Task[]): Promise<void> {
  const serialized = JSON.stringify(tasks);
  const write = writeQueue
    .catch(() => undefined)
    .then(() => AsyncStorage.setItem(TASKS_STORAGE_KEY, serialized));
  writeQueue = write;
  return write;
}
