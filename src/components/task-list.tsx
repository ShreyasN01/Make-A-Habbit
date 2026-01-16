'use client';

import { useState } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { addTask, deleteTask, updateTask } from '@/lib/firestore';
import type { Task } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Loader2, Plus, Trash2, Edit, Bell, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Label } from './ui/label';

function TaskItem({ task, onToggle, onDelete, onEdit }: { task: Task, onToggle: (id: string, completed: boolean) => void, onDelete: (id: string) => void, onEdit: (id: string, data: Partial<Task>) => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(task.name);
  const [editedTime, setEditedTime] = useState(task.reminderTime || '');

  const handleSave = () => {
    if (isEditing) {
      onEdit(task.id, { name: editedName, reminderTime: editedTime });
      setIsEditing(false);
    } else {
      setIsEditing(true);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2 }}
      className="flex items-center gap-4 rounded-md p-2 hover:bg-muted"
    >
      <Checkbox
        id={`task-${task.id}`}
        checked={task.isCompleted}
        onCheckedChange={(checked) => onToggle(task.id, !!checked)}
        aria-label={`Mark ${task.name} as ${task.isCompleted ? 'incomplete' : 'complete'}`}
      />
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
            <div className="flex flex-col">
              <label
                htmlFor={`task-${task.id}`}
                className={`cursor-pointer ${task.isCompleted ? 'text-muted-foreground line-through' : ''}`}
              >
                {task.name}
              </label>
              {task.reminderTime && !task.isCompleted && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Bell className="h-3 w-3" />
                      <span>{task.reminderTime}</span>
                  </div>
              )}
            </div>
        )}
      </div>
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" onClick={handleSave} aria-label={isEditing ? 'Save task' : 'Edit task'}>
          {isEditing ? <Check className="h-4 w-4" /> : <Edit className="h-4 w-4" />}
        </Button>
        <Button variant="ghost" size="icon" onClick={() => onDelete(task.id)} className="text-destructive" aria-label="Delete task">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}

export default function TaskList() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [newTaskName, setNewTaskName] = useState('');
  const [newReminderTime, setNewReminderTime] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const tasksQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, `users/${user.uid}/tasks`), orderBy('createdAt', 'desc')) : null
  , [firestore, user]);
  
  const { data: tasks, isLoading } = useCollection<Task>(tasksQuery);


  const handleAddTask = async () => {
    if (newTaskName.trim() && user) {
      await addTask(user.uid, newTaskName.trim(), newReminderTime);
      setNewTaskName('');
      setNewReminderTime('');
      setIsDialogOpen(false);
    }
  };

  const handleToggleTask = async (id: string, isCompleted: boolean) => {
    if (user) await updateTask(user.uid, id, { isCompleted });
  };

  const handleDeleteTask = async (id: string) => {
    if (user) await deleteTask(user.uid, id);
  };
  
  const handleEditTask = async (id: string, data: Partial<Task>) => {
    if (user) await updateTask(user.uid, id, data);
  };

  if (isLoading) {
    return <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div>
      <div className="space-y-2">
        <AnimatePresence>
          {tasks && tasks.length > 0 ? (
            tasks.map(task => (
              <TaskItem key={task.id} task={task} onToggle={handleToggleTask} onDelete={handleDeleteTask} onEdit={handleEditTask} />
            ))
          ) : (
            <p className="text-center text-muted-foreground p-4">No tasks yet. Add one to get started!</p>
          )}
        </AnimatePresence>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button className="mt-4 w-full">
            <Plus className="mr-2 h-4 w-4" />
            Add New Task
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a new task</DialogTitle>
            <DialogDescription>
              What do you want to accomplish? You can also add an optional time reminder.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="task-name" className="text-right">Task</Label>
                <Input
                id="task-name"
                placeholder="e.g., Read a chapter of a book"
                value={newTaskName}
                onChange={(e) => setNewTaskName(e.target.value)}
                className="col-span-3"
                onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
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
            <Button onClick={handleAddTask}>Add Task</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
