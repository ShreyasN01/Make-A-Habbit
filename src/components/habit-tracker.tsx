'use client';

import { useState } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, onSnapshot, orderBy, Timestamp } from 'firebase/firestore';
import { addHabit, checkInHabit } from '@/lib/firestore';
import type { Habit } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Loader2, Plus, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';

function isCheckedInToday(lastCheckIn: number | null): boolean {
    if (!lastCheckIn) return false;
    const lastDate = (lastCheckIn as unknown as Timestamp).toDate();
    const today = new Date();
    return lastDate.getDate() === today.getDate() &&
           lastDate.getMonth() === today.getMonth() &&
           lastDate.getFullYear() === today.getFullYear();
}

function HabitItem({ habit, onCheckIn }: { habit: Habit, onCheckIn: (habit: Habit) => void }) {
  const checkedIn = isCheckedInToday(habit.lastCheckIn);

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex items-center justify-between rounded-lg border p-4"
    >
      <div className="flex items-center gap-3">
        <Flame className={cn("h-6 w-6", habit.streak > 0 ? "text-orange-500 fill-current" : "text-muted-foreground")} />
        <div>
          <p className="font-medium">{habit.name}</p>
          <p className="text-sm text-muted-foreground">{habit.streak > 0 ? `${habit.streak} day streak` : 'No streak yet'}</p>
        </div>
      </div>
      <Button variant={checkedIn ? "secondary" : "outline"} size="sm" onClick={() => !checkedIn && onCheckIn(habit)} disabled={checkedIn}>
        {checkedIn ? 'Done!' : 'Check In'}
      </Button>
    </motion.div>
  );
}

export default function HabitTracker({ summary = false }: { summary?: boolean }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [newHabitName, setNewHabitName] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const habitsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, `users/${user.uid}/habits`), orderBy('createdAt', 'desc')) : null
  , [firestore, user]);

  const { data: habits, isLoading } = useCollection<Habit>(habitsQuery);

  const handleAddHabit = async () => {
    if (newHabitName.trim() && user) {
      await addHabit(user.uid, newHabitName.trim());
      setNewHabitName('');
      setIsDialogOpen(false);
    }
  };

  const handleCheckIn = async (habit: Habit) => {
    if (user) {
        await checkInHabit(user.uid, habit);
    }
  };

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
              <HabitItem key={habit.id} habit={habit} onCheckIn={handleCheckIn} />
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
                  What new habit do you want to build?
                </DialogDescription>
            </DialogHeader>
            <div className="py-4">
                <Input
                    placeholder="e.g., Morning meditation"
                    value={newHabitName}
                    onChange={(e) => setNewHabitName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddHabit()}
                    autoFocus
                />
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
