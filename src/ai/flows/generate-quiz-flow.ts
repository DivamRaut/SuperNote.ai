
'use server';

/**
 * @fileOverview A flow to generate a quiz from notes using AI.
 *
 * - generateQuiz - A function that handles the generation of a quiz.
 * - GenerateQuizInput - The input type for the generateQuiz function.
 * - GenerateQuizOutput - The return type for the generateQuiz function.
 * - MCQ - The type for a single multiple-choice question.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateQuizInputSchema = z.object({
  notes: z.string().describe('The notes to generate a quiz from.'),
});
export type GenerateQuizInput = z.infer<typeof GenerateQuizInputSchema>;

const MCQSchema = z.object({
    question: z.string().describe('The multiple-choice question.'),
    options: z.array(z.string()).describe('An array of 4 possible answers.'),
    correctAnswer: z.string().describe('The correct answer from the options array.'),
});

const GenerateQuizOutputSchema = z.object({
  quiz: z.array(MCQSchema).describe('An array of 3 to 5 multiple-choice questions.'),
});
export type GenerateQuizOutput = z.infer<typeof GenerateQuizOutputSchema>;
export type MCQ = z.infer<typeof MCQSchema>;


export async function generateQuiz(input: GenerateQuizInput): Promise<GenerateQuizOutput> {
  return generateQuizFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQuizPrompt',
  input: { schema: GenerateQuizInputSchema },
  output: { schema: GenerateQuizOutputSchema },
  prompt: `You are an expert in creating educational content. Based on the following notes, please generate a multiple-choice quiz with 3 to 5 questions.

Each question should have 4 options, and you must clearly indicate the correct answer. The questions should test the key concepts and information presented in the notes.

Notes:
{{{notes}}}
`,
});

const generateQuizFlow = ai.defineFlow(
  {
    name: 'generateQuizFlow',
    inputSchema: GenerateQuizInputSchema,
    outputSchema: GenerateQuizOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
