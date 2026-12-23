import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import type { NewTaskInput, Task, TaskFormValues } from '@/types/task';
import { loadStoredTasks, saveStoredTasks } from '@/utils/storage';

interface TasksContextValue {
  tasks: Task[];
  isLoading: boolean;
  storageError: Error | null;
  addTask: (input: NewTaskInput) => void;
  updateTask: (id: string, input: TaskFormValues) => void;
  deleteTask: (id: string) => void;
  toggleTaskCompleted: (id: string) => void;
  clearCompletedTasks: () => void;
}

const TasksContext = createContext<TasksContextValue | null>(null);

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

/**
 * Provides persistent task state and immediate write-through CRUD actions across TaskMate screens.
 */
export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState<Error | null>(null);
  const tasksRef = useRef<Task[]>([]);
  const isHydratedRef = useRef(false);

  const persistTasks = (nextTasks: Task[]) => {
    void saveStoredTasks(nextTasks).then(
      () => setStorageError(null),
      (error: unknown) => setStorageError(toError(error)),
    );
  };

  useEffect(() => {
    let active = true;
    loadStoredTasks().then((storedTasks) => {
      if (!active) {
        return;
      }

      // Preserve any tasks created before initial hydration completed.
      const preHydrationTasks = tasksRef.current;
      let mergedTasks = storedTasks;
      if (preHydrationTasks.length > 0) {
        const preIds = new Set(preHydrationTasks.map((task) => task.id));
        mergedTasks = [
          ...preHydrationTasks,
          ...storedTasks.filter((task) => !preIds.has(task.id)),
        ];
      }

      tasksRef.current = mergedTasks;
      isHydratedRef.current = true;
      setTasks(mergedTasks);
      setIsLoaded(true);
      if (preHydrationTasks.length > 0) {
        persistTasks(mergedTasks);
      }
    }).catch((error: unknown) => {
      if (!active) {
        return;
      }
      setStorageError(toError(error));
      setIsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const applyTasksUpdate = (updater: (current: Task[]) => Task[]) => {
    const nextTasks = updater(tasksRef.current);
    tasksRef.current = nextTasks;
    setTasks(nextTasks);

    if (isHydratedRef.current) {
      persistTasks(nextTasks);
    }
  };

  const addTask = (input: NewTaskInput) => {
    const trimmedTitle = input.title.trim();
    const trimmedDescription = input.description?.trim();
    const newTask: Task = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: trimmedTitle,
      description: trimmedDescription ? trimmedDescription : undefined,
      dueDate: input.dueDate.trim(),
      priority: input.priority,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    applyTasksUpdate((prev) => [newTask, ...prev]);
  };

  const updateTask = (id: string, input: TaskFormValues) => {
    const trimmedTitle = input.title.trim();
    const trimmedDescription = input.description?.trim();
    applyTasksUpdate((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              title: trimmedTitle,
              description: trimmedDescription ? trimmedDescription : undefined,
              dueDate: input.dueDate.trim(),
              priority: input.priority,
            }
          : task,
      ),
    );
  };

  const deleteTask = (id: string) => {
    applyTasksUpdate((prev) => prev.filter((task) => task.id !== id));
  };

  const toggleTaskCompleted = (id: string) => {
    applyTasksUpdate((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const clearCompletedTasks = () => {
    applyTasksUpdate((prev) => prev.filter((task) => !task.completed));
  };

  return (
    <TasksContext.Provider
      value={{
        tasks,
        isLoading: !isLoaded,
        storageError,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskCompleted,
        clearCompletedTasks,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
}

/**
 * Reads the shared TaskMate task list and persistence actions.
 */
export function useTasks(): TasksContextValue {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasks must be used inside a TasksProvider');
  }
  return context;
}
