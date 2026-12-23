export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  priority: TaskPriority;
  completed: boolean;
  createdAt: string;
}

export interface TaskFormValues {
  title: string;
  description?: string;
  dueDate: string;
  priority: TaskPriority;
}

export type NewTaskInput = TaskFormValues;
