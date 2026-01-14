'use server';

/**
 * @fileOverview A flow to generate initial tasks and habits for a new user based on their goals.
 *
 * - generateInitialTasks - A function that generates initial tasks and habits.
 * - GenerateInitialTasksInput - The input type for the generateInitialTasks function.
 * - GenerateInitialTasksOutput - The return type for the generateInitialTasks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInitialTasksInputSchema = z.object({
  goalDescription: z
    .string()
    .describe('A description of the user\u2019s goals.'),
});
export type GenerateInitialTasksInput = z.infer<typeof GenerateInitialTasksInputSchema>;

const GenerateInitialTasksOutputSchema = z.object({
  tasks: z
    .array(z.string())
    .describe('A list of initial tasks to help the user get started.'),
  habits: z
    .array(z.string())
    .describe('A list of habits to help the user achieve their goals.'),
});
export type GenerateInitialTasksOutput = z.infer<typeof GenerateInitialTasksOutputSchema>;

export async function generateInitialTasks(
  input: GenerateInitialTasksInput
): Promise<GenerateInitialTasksOutput> {
  return generateInitialTasksFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInitialTasksPrompt',
  input: {schema: GenerateInitialTasksInputSchema},
  output: {schema: GenerateInitialTasksOutputSchema},
  prompt: `You are a personal productivity assistant. A new user has provided a description of their goals. Generate a list of initial tasks and habits that will help them get started quickly. Do not be verbose.

Goal Description: {{{goalDescription}}}

Tasks: 
Habits:`,
});

const generateInitialTasksFlow = ai.defineFlow(
  {
    name: 'generateInitialTasksFlow',
    inputSchema: GenerateInitialTasksInputSchema,
    outputSchema: GenerateInitialTasksOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
