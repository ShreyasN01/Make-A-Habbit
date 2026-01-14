export type Task = {
  id: string;
  name: string;
  isCompleted: boolean;
  createdAt: number;
};

export type Habit = {
  id: string;
  name: string;
  streak: number;
  lastCheckIn: number | null;
  createdAt: number;
};

export type Suggestion = {
  id: string;
  text: string;
  createdAt: number;
};
