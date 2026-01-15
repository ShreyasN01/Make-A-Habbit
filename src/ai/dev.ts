import { config } from 'dotenv';
config();

import '@/ai/flows/generate-initial-tasks.ts';
import '@/ai/flows/suggest-improvements-to-task-list.ts';
import '@/ai/flows/generate-reminder-audio.ts';
