'use client';

import { useAuth } from '@/hooks/use-auth';
import TaskList from '@/components/task-list';
import HabitTracker from '@/components/habit-tracker';
import AISuggestions from '@/components/ai-suggestions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export default function DashboardPage() {
  const { user } = useAuth();
  
  return (
    <div className="container mx-auto max-w-3xl px-4">
      <header className="py-4">
        <h1 className="font-headline text-3xl md:text-4xl">
          Hello, {user?.displayName?.split(' ')[0] || 'friend'}!
        </h1>
        <p className="text-muted-foreground">Let's make today productive.</p>
      </header>
      
      <div className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Tasks for Today</CardTitle>
          </CardHeader>
          <CardContent>
            <TaskList />
          </CardContent>
        </Card>
        
        <Separator />
        
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Habit Streaks</CardTitle>
                </CardHeader>
                <CardContent>
                    <HabitTracker summary={true} />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>AI Suggestions</CardTitle>
                </CardHeader>
                <CardContent>
                    <AISuggestions />
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
