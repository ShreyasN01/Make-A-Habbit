'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, orderBy, getDocs } from 'firebase/firestore';
import { addSuggestion, getUserGoals } from '@/lib/firestore';
import { suggestImprovements } from '@/ai/flows/suggest-improvements-to-task-list';
import type { Suggestion, Task } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles, Lightbulb } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AnimatePresence, motion } from 'framer-motion';

export default function AISuggestions() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!user) return;
    setIsLoading(true);
    const dbInstance = db();
    const q = query(collection(dbInstance, `users/${user.uid}/suggestions`), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const suggestionsData: Suggestion[] = [];
      querySnapshot.forEach((doc) => {
        suggestionsData.push({ id: doc.id, ...doc.data() } as Suggestion);
      });
      setSuggestions(suggestionsData);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const handleGenerateSuggestions = async () => {
    if (!user) return;
    setIsGenerating(true);
    try {
      // Fetch tasks and user goals
      const dbInstance = db();
      const tasksSnapshot = await getDocs(collection(dbInstance, `users/${user.uid}/tasks`));
      const taskList = tasksSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Task[];

      const userGoals = await getUserGoals(user.uid);
      
      const formattedTasks = taskList.map(t => ({
          taskName: t.name,
          isCompleted: t.isCompleted
      }))

      // Call AI flow
      const result = await suggestImprovements({
        taskList: formattedTasks,
        userGoals,
      });

      // Save new suggestions
      if (result.suggestions && result.suggestions.length > 0) {
        for (const suggestionText of result.suggestions) {
            await addSuggestion(user.uid, suggestionText);
        }
        toast({ title: 'New suggestions are here!' });
      } else {
        toast({ title: "No new suggestions right now.", description: "You're on a great track!" });
      }

    } catch (error) {
      toast({ variant: 'destructive', title: 'Could not generate suggestions.' });
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-grow space-y-3">
        {suggestions.length > 0 ? (
          <AnimatePresence>
          {suggestions.slice(0, 3).map((suggestion) => (
            <motion.div
              key={suggestion.id}
              layout
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-start gap-3 text-sm"
            >
              <Lightbulb className="h-4 w-4 flex-shrink-0 text-yellow-500 mt-1" />
              <p>{suggestion.text}</p>
            </motion.div>
          ))}
          </AnimatePresence>
        ) : (
          <p className="text-center text-sm text-muted-foreground p-4">Click below to generate your first set of AI suggestions!</p>
        )}
      </div>
      <Button onClick={handleGenerateSuggestions} disabled={isGenerating} size="sm" className="mt-4 w-full">
        {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
        {isGenerating ? 'Analyzing...' : 'Get New Suggestions'}
      </Button>
    </div>
  );
}
