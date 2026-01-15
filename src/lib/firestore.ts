'use server';

import type { Task, Habit } from './types';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';
import { firebaseConfig } from '@/firebase/config';

function getAdminApp(): App {
  const appName = 'firebase-admin-app';
  const existingApp = getApps().find(app => app.name === appName);
  if (existingApp) {
    return existingApp;
  }
  return initializeApp({
    projectId: firebaseConfig.projectId,
  }, appName);
}

export async function createUserProfile(
  userId: string,
  email: string,
  name: string | null,
  goals: string = ''
) {
  const adminDb = getFirestore(getAdminApp());
  const userDocRef = adminDb.collection('users').doc(userId);
  const userDoc = await userDocRef.get();
  if (!userDoc.exists) {
    await userDocRef.set({
      email,
      name: name || email.split('@')[0],
      goals,
      createdAt: FieldValue.serverTimestamp(),
    });
    return true; // New user
  }
  return false; // Existing user
}

export async function getUserGoals(userId: string): Promise<string> {
  const adminDb = getFirestore(getAdminApp());
  const userDocRef = adminDb.collection('users').doc(userId);
  const userDoc = await userDocRef.get();
  if (userDoc.exists) {
    return userDoc.data()?.goals || '';
  }
  return '';
}

export async function updateUserGoals(userId: string, goals: string) {
  const adminDb = getFirestore(getAdminApp());
  const userDocRef = adminDb.collection('users').doc(userId);
  await userDocRef.update({ goals });
}

// Tasks
export async function addTask(userId: string, name: string) {
  const adminDb = getFirestore(getAdminApp());
  await adminDb.collection('users').doc(userId).collection('tasks').add({
    name,
    isCompleted: false,
    createdAt: FieldValue.serverTimestamp(),
  });
}

export async function updateTask(
  userId: string,
  taskId: string,
  data: Partial<Omit<Task, 'id'>>
) {
  const adminDb = getFirestore(getAdminApp());
  const taskDocRef = adminDb
    .collection('users')
    .doc(userId)
    .collection('tasks')
    .doc(taskId);
  await taskDocRef.update(data);
}

export async function deleteTask(userId: string, taskId: string) {
  const adminDb = getFirestore(getAdminApp());
  const taskDocRef = adminDb
    .collection('users')
    .doc(userId)
    .collection('tasks')
    .doc(taskId);
  await taskDocRef.delete();
}

// Habits
export async function addHabit(userId: string, name: string) {
  const adminDb = getFirestore(getAdminApp());
  await adminDb.collection('users').doc(userId).collection('habits').add({
    name,
    streak: 0,
    lastCheckIn: null,
    createdAt: FieldValue.serverTimestamp(),
  });
}

export async function checkInHabit(userId: string, habit: Habit) {
  const adminDb = getFirestore(getAdminApp());
  const habitDocRef = adminDb
    .collection('users')
    .doc(userId)
    .collection('habits')
    .doc(habit.id);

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

  await habitDocRef.update({
    streak: newStreak,
    lastCheckIn: Timestamp.fromDate(new Date()),
  });
}

// AI Suggestions
export async function addSuggestion(userId: string, suggestion: string) {
  const adminDb = getFirestore(getAdminApp());
  await adminDb.collection('users').doc(userId).collection('suggestions').add({
    text: suggestion,
    createdAt: FieldValue.serverTimestamp(),
  });
}
