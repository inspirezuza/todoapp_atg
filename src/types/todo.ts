export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  timer: number; // in seconds
  isTimerRunning: boolean;
  isPinned?: boolean;
  createdAt: number;
  completedAt?: number;
}
