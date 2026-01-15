'use server';
/**
 * @fileOverview This file defines a Genkit flow to analyze a user's task list and
 * suggest improvements or additional tasks. It exports the SuggestImprovementsInput
 * and SuggestImprovementsOutput types, as well as the suggestImprovements function
 * to trigger the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestImprovementsInputSchema = z.object({
  taskList: z.array(
    z.object({
      taskName: z.string().describe('The name of the task.'),
      isCompleted: z.boolean().describe('Whether the task is completed.'),
      completionTime: z.number().optional().describe('The time it took to complete the task in minutes, if applicable.'),
    })
  ).describe('The list of tasks to analyze.'),
  userGoals: z.string().describe('The user goals.'),
});
export type SuggestImprovementsInput = z.infer<typeof SuggestImprovementsInputSchema>;

const SuggestImprovementsOutputSchema = z.object({
  suggestions: z.array(
    z.string().describe('A suggested improvement or additional task.')
  ).describe('The list of suggested improvements.'),
});
export type SuggestImprovementsOutput = z.infer<typeof SuggestImprovementsOutputSchema>;

export async function suggestImprovements(input: SuggestImprovementsInput): Promise<SuggestImprovementsOutput> {
  return suggestImprovementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestImprovementsPrompt',
  input: {schema: SuggestImprovementsInputSchema},
  output: {schema: SuggestImprovementsOutputSchema},
  prompt: `You are a productivity expert. Analyze the user's current task list and their stated goals, and suggest improvements or additional tasks that could help them achieve their goals more effectively.

User Goals: {{{userGoals}}}

Task List:
{{#each taskList}}
- {{taskName}} (Completed: {{isCompleted}})
{{#if completionTime}}  (Completion Time: {{completionTime}} minutes)
{{/if}}
{{/each}}

Suggestions:
`,  
});

const suggestImprovementsFlow = ai.defineFlow(
  {
    name: 'suggestImprovementsFlow',
    inputSchema: SuggestImprovementsInputSchema,
    outputSchema: SuggestImprovementsOutputSchema,
    experimental: {
      retry: {
        maxAttempts: 3,
        backoff: {
          initialDelay: 2000,
          maxDelay: 30000,
          multiplier: 2,
        }
      }
    }
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
