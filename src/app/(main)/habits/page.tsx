import HabitTracker from '@/components/habit-tracker';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function HabitsPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4">
      <header className="py-4">
        <h1 className="font-headline text-3xl md:text-4xl">Your Habits</h1>
        <p className="text-muted-foreground">Consistency is key. Keep up the good work!</p>
      </header>
      
      <Card>
        <CardHeader>
          <CardTitle>All Habits</CardTitle>
          <CardDescription>Check in daily to build your streaks.</CardDescription>
        </CardHeader>
        <CardContent>
          <HabitTracker />
        </CardContent>
      </Card>
    </div>
  );
}
