'use server';
/**
 * @fileOverview A Genkit flow to generate a brief audio alert using Text-to-Speech.
 *
 * - generateReminderAudio - A function that returns a data URI for a spoken audio clip.
 * - GenerateReminderAudioOutput - The return type for the generateReminderAudio function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import wav from 'wav';
import { googleAI } from '@genkit-ai/google-genai';

export const GenerateReminderAudioOutputSchema = z.object({
  audio: z
    .string()
    .describe(
      "The generated audio as a data URI. Expected format: 'data:audio/wav;base64,<encoded_data>'."
    ),
});
export type GenerateReminderAudioOutput = z.infer<
  typeof GenerateReminderAudioOutputSchema
>;

export async function generateReminderAudio(): Promise<GenerateReminderAudioOutput> {
    return generateReminderAudioFlow();
}

async function toWav(
    pcmData: Buffer,
    channels = 1,
    rate = 24000,
    sampleWidth = 2
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const writer = new wav.Writer({
        channels,
        sampleRate: rate,
        bitDepth: sampleWidth * 8,
      });
  
      let bufs = [] as any[];
      writer.on('error', reject);
      writer.on('data', function (d) {
        bufs.push(d);
      });
      writer.on('end', function () {
        resolve(Buffer.concat(bufs).toString('base64'));
      });
  
      writer.write(pcmData);
      writer.end();
    });
}

const generateReminderAudioFlow = ai.defineFlow(
  {
    name: 'generateReminderAudioFlow',
    inputSchema: z.void(),
    outputSchema: GenerateReminderAudioOutputSchema,
  },
  async () => {
    const { media } = await ai.generate({
        model: googleAI.model('gemini-2.5-flash-preview-tts'),
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Algenib' },
            },
          },
        },
        prompt: 'Ding ding ding! Time for your reminder!',
      });

      if (!media) {
        throw new Error('No audio was generated.');
      }

      const audioBuffer = Buffer.from(
        media.url.substring(media.url.indexOf(',') + 1),
        'base64'
      );
      
      const wavData = await toWav(audioBuffer);

      return {
          audio: 'data:audio/wav;base64,' + wavData,
      }
  }
);
