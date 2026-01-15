
'use client';

import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import type { Task, Habit } from './types';
import { initializeFirebase } from '@/firebase';

// Get the Firestore instance from the client-side initialization
const { firestore } = initializeFirebase();

export async function createUserProfile(
  userId: string,
  email: string,
  name: string | null,
  goals: string = ''
) {
  const userDocRef = doc(firestore, 'users', userId);
  const userDoc = await getDoc(userDocRef);
  if (!userDoc.exists()) {
    await updateDoc(userDocRef, {
      id: userId,
      email,
      displayName: name || email.split('@')[0],
      goals,
      createdAt: serverTimestamp(),
    });
    return true; // New user
  }
  return false; // Existing user
}

export async function getUserGoals(userId: string): Promise<string> {
  const userDocRef = doc(firestore, 'users', userId);
  const userDoc = await getDoc(userDocRef);
  if (userDoc.exists()) {
    return userDoc.data()?.goals || '';
  }
  return '';
}

export async function updateUserGoals(userId: string, goals: string) {
  const userDocRef = doc(firestore, 'users', userId);
  await updateDoc(userDocRef, { goals });
}

// Tasks
export async function addTask(userId: string, name: string, reminderTime?: string) {
  const tasksColRef = collection(firestore, 'users', userId, 'tasks');
  await addDoc(tasksColRef, {
    userId,
    name,
    isCompleted: false,
    createdAt: serverTimestamp(),
    reminderTime: reminderTime || null,
  });
}

export async function updateTask(
  userId: string,
  taskId: string,
  data: Partial<Omit<Task, 'id'>>
) {
  const taskDocRef = doc(firestore, 'users', userId, 'tasks', taskId);
  await updateDoc(taskDocRef, { ...data, userId });
}

export async function deleteTask(userId: string, taskId: string) {
  const taskDocRef = doc(firestore, 'users', userId, 'tasks', taskId);
  await deleteDoc(taskDocRef);
}

// Habits
export async function addHabit(userId: string, name: string, reminderTime?: string) {
  const habitsColRef = collection(firestore, 'users', userId, 'habits');
  await addDoc(habitsColRef, {
    userId,
    name,
    streak: 0,
    lastCheckIn: null,
    createdAt: serverTimestamp(),
    reminderTime: reminderTime || null,
  });
}

export async function updateHabit(
    userId: string,
    habitId: string,
    data: Partial<Omit<Habit, 'id'>>
) {
    const habitDocRef = doc(firestore, 'users', userId, 'habits', habitId);
    await updateDoc(habitDocRef, { ...data, userId });
}


export async function checkInHabit(userId: string, habit: Habit) {
  const habitDocRef = doc(firestore, 'users', userId, 'habits', habit.id);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let newStreak = habit.streak;

  if (habit.lastCheckIn) {
    const lastCheckInDate = (habit.lastCheckIn as unknown as Timestamp).toDate();
    lastCheckInDate.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (lastCheckInDate.getTime() === yesterday.getTime()) {
      newStreak += 1; // Consecutive day
    } else if (lastCheckInDate.getTime() < yesterday.getTime()) {
      newStreak = 1; // Streak broken, reset to 1
    } else {
      // Already checked in today, do nothing
      return;
    }
  } else {
    newStreak = 1; // First check-in
  }

  await updateDoc(habitDocRef, {
    userId,
    streak: newStreak,
    lastCheckIn: Timestamp.fromDate(new Date()),
  });
}

// AI Suggestions
export async function addSuggestion(userId: string, suggestion: string) {
  const suggestionsColRef = collection(firestore, 'users', userId, 'suggestions');
  await addDoc(suggestionsColRef, {
    userId,
    text: suggestion,
    createdAt: serverTimestamp(),
  });
}
