'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { generateInitialTasks } from '@/ai/flows/generate-initial-tasks';
import { addHabit, addTask, getUserGoals, updateUserGoals } from '@/lib/firestore';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const formSchema = z.object({
  goal: z.string().min(10, { message: 'Please describe your goal in at least 10 characters.' }).max(500),
});

export default function WelcomePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingUser, setIsCheckingUser] = useState(true);
  const welcomeImage = PlaceHolderImages.find(img => img.id === 'welcome-hero');

  useEffect(() => {
    if (!authLoading && user) {
      getUserGoals(user.uid).then(goals => {
        if (goals) {
          router.replace('/dashboard');
        } else {
          setIsCheckingUser(false);
        }
      });
    }
    if (!authLoading && !user) {
        router.replace('/login');
    }
  }, [user, authLoading, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      goal: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ variant: 'destructive', title: 'You must be logged in.' });
      return;
    }
    setIsLoading(true);
    try {
      // Update goals in user profile
      await updateUserGoals(user.uid, values.goal);
      
      // Generate tasks and habits with AI
      const { tasks, habits } = await generateInitialTasks({ goalDescription: values.goal });

      // Save them to Firestore
      const taskPromises = tasks.map(taskName => addTask(user.uid, taskName));
      const habitPromises = habits.map(habitName => addHabit(user.uid, habitName));
      await Promise.all([...taskPromises, ...habitPromises]);
      
      toast({
        title: "You're all set!",
        description: "We've created some initial tasks and habits to get you started.",
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Oh no! Something went wrong.',
        description: 'We could not generate your initial tasks. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  if (authLoading || isCheckingUser) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          {welcomeImage && (
            <div className="mx-auto mb-4 h-48 w-full max-w-sm overflow-hidden rounded-lg">
                <Image
                    src={welcomeImage.imageUrl}
                    alt={welcomeImage.description}
                    width={800}
                    height={600}
                    className="h-full w-full object-cover"
                    data-ai-hint={welcomeImage.imageHint}
                />
            </div>
          )}
          <CardTitle className="font-headline text-3xl">Welcome to Make A Habbit!</CardTitle>
          <CardDescription className="text-base">Let's start by setting a primary goal.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="goal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Your Goal</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., 'I want to improve my fitness and read more books.'"
                        className="min-h-[100px] resize-none text-base"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Get Started
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
