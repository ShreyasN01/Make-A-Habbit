'use client';

import { useState } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, onSnapshot, orderBy, Timestamp } from 'firebase/firestore';
import { addHabit, checkInHabit, updateHabit } from '@/lib/firestore';
import type { Habit } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Loader2, Plus, Flame, Bell, Edit, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Label } from './ui/label';

function isCheckedInToday(lastCheckIn: number | null): boolean {
    if (!lastCheckIn) return false;
    const lastDate = (lastCheckIn as unknown as Timestamp).toDate();
    const today = new Date();
    return lastDate.getDate() === today.getDate() &&
           lastDate.getMonth() === today.getMonth() &&
           lastDate.getFullYear() === today.getFullYear();
}

function HabitItem({ habit, onCheckIn, onEdit }: { habit: Habit, onCheckIn: (habit: Habit) => void, onEdit: (id: string, data: Partial<Habit>) => void }) {
  const checkedIn = isCheckedInToday(habit.lastCheckIn);
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(habit.name);
  const [editedTime, setEditedTime] = useState(habit.reminderTime || '');

  const handleSave = () => {
    if (isEditing) {
      onEdit(habit.id, { name: editedName, reminderTime: editedTime });
      setIsEditing(false);
    } else {
      setIsEditing(true);
    }
  };


  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex items-center justify-between rounded-lg border p-4"
    >
        <div className="flex items-center gap-3 flex-grow">
            <Flame className={cn("h-6 w-6", habit.streak > 0 ? "text-orange-500 fill-current" : "text-muted-foreground")} />
            <div className="flex-grow">
            {isEditing ? (
                <div className="space-y-2">
                    <Input 
                    value={editedName} 
                    onChange={(e) => setEditedName(e.target.value)} 
                    className="flex-grow"
                    autoFocus
                    />
                    <Input
                    type="time"
                    value={editedTime}
                    onChange={(e) => setEditedTime(e.target.value)}
                    className="w-full"
                    />
                </div>
            ) : (
                <>
                    <p className="font-medium">{habit.name}</p>
                    <div className='flex items-center justify-between'>
                      <p className="text-sm text-muted-foreground">{habit.streak > 0 ? `${habit.streak} day streak` : 'No streak yet'}</p>
                      {habit.reminderTime && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Bell className="h-3 w-3" />
                              <span>{habit.reminderTime}</span>
                          </div>
                      )}
                    </div>
                </>
            )}
            </div>
      </div>
      <div className="flex items-center gap-1">
        {!isEditing && (
            <Button variant={checkedIn ? "secondary" : "outline"} size="sm" onClick={() => !checkedIn && onCheckIn(habit)} disabled={checkedIn}>
                {checkedIn ? 'Done!' : 'Check In'}
            </Button>
        )}
        <Button variant="ghost" size="icon" onClick={handleSave} aria-label={isEditing ? 'Save habit' : 'Edit habit'}>
            {isEditing ? <Check className="h-4 w-4" /> : <Edit className="h-4 w-4" />}
        </Button>
      </div>
    </motion.div>
  );
}

export default function HabitTracker({ summary = false }: { summary?: boolean }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [newHabitName, setNewHabitName] = useState('');
  const [newReminderTime, setNewReminderTime] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const habitsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, `users/${user.uid}/habits`), orderBy('createdAt', 'desc')) : null
  , [firestore, user]);

  const { data: habits, isLoading } = useCollection<Habit>(habitsQuery);

  const handleAddHabit = async () => {
    if (newHabitName.trim() && user) {
      await addHabit(user.uid, newHabitName.trim(), newReminderTime);
      setNewHabitName('');
      setNewReminderTime('');
      setIsDialogOpen(false);
    }
  };

  const handleCheckIn = async (habit: Habit) => {
    if (user) {
        await checkInHabit(user.uid, habit);
    }
  };
  
  const handleEditHabit = async (id: string, data: Partial<Habit>) => {
      if (user) {
          await updateHabit(user.uid, id, data);
      }
  }

  const displayHabits = summary ? habits?.slice(0, 3) : habits;

  if (isLoading) {
    return <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div>
      <div className="space-y-4">
        <AnimatePresence>
          {displayHabits && displayHabits.length > 0 ? (
            displayHabits.map(habit => (
              <HabitItem key={habit.id} habit={habit} onCheckIn={handleCheckIn} onEdit={handleEditHabit} />
            ))
          ) : (
            <p className="text-center text-muted-foreground p-4">No habits yet. Let's build some!</p>
          )}
        </AnimatePresence>
      </div>

      {!summary && (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button className="mt-4 w-full">
                    <Plus className="mr-2 h-4 w-4" />
                    Add New Habit
                </Button>
            </DialogTrigger>
            <DialogContent>
            <DialogHeader>
                <DialogTitle>Add a new habit</DialogTitle>
                <DialogDescription>
                  What new habit do you want to build? You can also add an optional time reminder.
                </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="habit-name" className="text-right">Habit</Label>
                    <Input
                        id="habit-name"
                        placeholder="e.g., Morning meditation"
                        value={newHabitName}
                        onChange={(e) => setNewHabitName(e.target.value)}
                        className="col-span-3"
                        autoFocus
                    />
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="reminder-time" className="text-right">Reminder</Label>
                    <Input
                        id="reminder-time"
                        type="time"
                        value={newReminderTime}
                        onChange={(e) => setNewReminderTime(e.target.value)}
                        className="col-span-3"
                    />
                </div>
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button variant="ghost">Cancel</Button>
                </DialogClose>
                <Button onClick={handleAddHabit}>Add Habit</Button>
            </DialogFooter>
            </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
