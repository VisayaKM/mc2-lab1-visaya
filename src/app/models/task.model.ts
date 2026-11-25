export interface Task {
  id: string;
  title: string;
  course: string;
  completed: boolean;
  createdAt: Date | null;
}

export type NewTask = Pick<Task, 'title' | 'course'>;