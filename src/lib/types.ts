export type Task = {
  id: string;
  name: string;
  isCompleted: boolean;
  createdAt: number;
  reminderTime?: string;
};

export type Habit = {
  id: string;
  name: string;
  streak: number;
  lastCheckIn: number | null;
  createdAt: number;
  reminderTime?: string;
};

export type Suggestion = {
  id: string;
  text: string;
  createdAt: number;
};
