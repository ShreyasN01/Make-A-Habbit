'use server';

import { doc, setDoc, getDoc, collection, addDoc, serverTimestamp, query, where, onSnapshot, updateDoc, deleteDoc, Timestamp, writeBatch } from 'firebase/firestore';
import type { Task, Habit } from './types';
import { getSdks } from '@/firebase';


export async function createUserProfile(userId: string, email: string, name: string | null, goals: string = '') {
  const { firestore } = getSdks();
  const userDocRef = doc(firestore, 'users', userId);
  const userDoc = await getDoc(userDocRef);
  if (!userDoc.exists()) {
    await setDoc(userDocRef, {
      email,
      name: name || email.split('@')[0],
      goals,
      createdAt: serverTimestamp(),
    });
    return true; // New user
  }
  return false; // Existing user
}

export async function getUserGoals(userId: string): Promise<string> {
  const { firestore } = getSdks();
  const userDocRef = doc(firestore, 'users', userId);
  const userDoc = await getDoc(userDocRef);
  if (userDoc.exists()) {
    return userDoc.data().goals || '';
  }
  return '';
}


export async function updateUserGoals(userId: string, goals: string) {
    const { firestore } = getSdks();
    const userDocRef = doc(firestore, 'users', userId);
    await updateDoc(userDocRef, { goals });
}

// Tasks
export async function addTask(userId: string, name: string) {
  const { firestore } = getSdks();
  await addDoc(collection(firestore, `users/${userId}/tasks`), {
    name,
    isCompleted: false,
    createdAt: serverTimestamp(),
  });
}

export async function updateTask(userId: string, taskId: string, data: Partial<Task>) {
  const { firestore } = getSdks();
  const taskDocRef = doc(firestore, `users/${userId}/tasks`, taskId);
  await updateDoc(taskDocRef, data);
}

export async function deleteTask(userId: string, taskId: string) {
  const { firestore } = getSdks();
  const taskDocRef = doc(firestore, `users/${userId}/tasks`, taskId);
  await deleteDoc(taskDocRef);
}

// Habits
export async function addHabit(userId: string, name: string) {
  const { firestore } = getSdks();
  await addDoc(collection(firestore, `users/${userId}/habits`), {
    name,
    streak: 0,
    lastCheckIn: null,
    createdAt: serverTimestamp(),
  });
}

export async function checkInHabit(userId: string, habit: Habit) {
    const { firestore } = getSdks();
    const habitDocRef = doc(firestore, `users/${userId}/habits`, habit.id);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTimestamp = Timestamp.fromDate(today);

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
        streak: newStreak,
        lastCheckIn: todayTimestamp,
    });
}


// AI Suggestions
export async function addSuggestion(userId: string, suggestion: string) {
    const { firestore } = getSdks();
    await addDoc(collection(firestore, `users/${userId}/suggestions`), {
        text: suggestion,
        createdAt: serverTimestamp(),
    });
}
