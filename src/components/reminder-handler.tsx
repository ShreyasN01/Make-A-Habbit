'use client';

import { useEffect, useState, useRef } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Task, Habit } from '@/lib/types';
import { generateReminderAudio } from '@/ai/flows/generate-reminder-audio';
import { useToast } from '@/hooks/use-toast';

export default function ReminderHandler() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const triggeredReminders = useRef<Set<string>>(new Set());

  const tasksQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, `users/${user.uid}/tasks`), where('isCompleted', '==', false)) : null
  , [firestore, user]);

  const habitsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, `users/${user.uid}/habits`)) : null
  , [firestore, user]);

  const { data: tasks } = useCollection<Task>(tasksQuery);
  const { data: habits } = useCollection<Habit>(habitsQuery);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

      const dueItems: {id: string, name: string, type: 'Task' | 'Habit'}[] = [];

      tasks?.forEach(task => {
        if (task.reminderTime === currentTime && !triggeredReminders.current.has(task.id)) {
          dueItems.push({id: task.id, name: task.name, type: 'Task'});
          triggeredReminders.current.add(task.id);
        }
      });

      habits?.forEach(habit => {
        if (habit.reminderTime === currentTime && !triggeredReminders.current.has(habit.id)) {
            dueItems.push({id: habit.id, name: habit.name, type: 'Habit'});
            triggeredReminders.current.add(habit.id);
        }
      });

      if (dueItems.length > 0) {
        toast({
            title: `🔔 Reminder!`,
            description: `It's time for: ${dueItems.map(i => i.name).join(', ')}`,
        });

        generateReminderAudio().then(result => {
            setAudioSrc(result.audio);
        }).catch(() => {
            toast({
                variant: 'destructive',
                title: 'Could not play reminder sound.',
            })
        });
      }

    }, 60000); // Check every minute

    // Reset triggered reminders at midnight
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    const timeToMidnight = midnight.getTime() - new Date().getTime();
    
    const midnightTimeout = setTimeout(() => {
        triggeredReminders.current.clear();
    }, timeToMidnight);

    return () => {
        clearInterval(interval);
        clearTimeout(midnightTimeout);
    };
  }, [tasks, habits, toast]);

  useEffect(() => {
    if (audioSrc && audioRef.current) {
        audioRef.current.play().catch(e => console.error("Audio playback failed", e));
    }
  }, [audioSrc]);


  return audioSrc ? <audio ref={audioRef} src={audioSrc} /> : null;
}
