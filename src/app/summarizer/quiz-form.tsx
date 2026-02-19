
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import React, { useState, useTransition } from 'react';

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand2, Check, X as CloseIcon, RefreshCcw } from 'lucide-react';
import { generateQuiz, type MCQ } from '@/ai/flows/generate-quiz-flow';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const quizFormSchema = z.object({
  notes: z.string().min(50, 'Please enter at least 50 characters to generate a quiz.'),
});

export function QuizForm() {
  const [isQuizPending, startQuizTransition] = useTransition();
  const [quiz, setQuiz] = useState<MCQ[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const { toast } = useToast();

  const quizForm = useForm<z.infer<typeof quizFormSchema>>({
    resolver: zodResolver(quizFormSchema),
    defaultValues: {
      notes: '',
    },
  });

  const onQuizSubmit = (values: z.infer<typeof quizFormSchema>) => {
    setQuiz([]);
    setSelectedAnswers({});
    startQuizTransition(async () => {
      try {
        const result = await generateQuiz({ notes: values.notes });
        if (result.quiz && result.quiz.length > 0) {
          setQuiz(result.quiz);
          toast({
            title: "Quiz Generated!",
            description: "Your AI SmartQuiz is ready below.",
          });
        } else {
          throw new Error("The quiz was empty or could not be generated.");
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Could not generate quiz. Please try again.",
          variant: "destructive",
        });
        console.error(error);
      }
    });
  };

  const handleAnswerSelect = (questionIndex: number, answer: string) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionIndex]: answer,
    }));
  };

  const resetQuiz = () => {
    setQuiz([]);
    setSelectedAnswers({});
    quizForm.reset();
  }

  const getOptionClass = (questionIndex: number, option: string) => {
    const selectedAnswer = selectedAnswers[questionIndex];
    if (!selectedAnswer) return 'hover:bg-muted/50';

    const correctAnswer = quiz[questionIndex].correctAnswer;
    if (option === correctAnswer) {
      return 'bg-green-100 dark:bg-green-900/30 border-green-500 text-green-900 dark:text-green-200';
    }
    if (option === selectedAnswer && option !== correctAnswer) {
      return 'bg-red-100 dark:bg-red-900/30 border-red-500 text-red-900 dark:text-red-200';
    }
    return 'border-transparent';
  };

  return (
    <Card id="quiz-generator">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Wand2 className='text-primary' />
          AI SmartQuiz
        </CardTitle>
        <CardDescription>
          Paste your notes and generate multiple-choice questions to test your knowledge.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...quizForm}>
          <form onSubmit={quizForm.handleSubmit(onQuizSubmit)} className="space-y-6">
            <FormField
              control={quizForm.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Notes for the Quiz</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Paste the notes you want to be quizzed on..."
                      className="min-h-[200px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <button type="submit" className="animated-summarize-button" disabled={isQuizPending}>
              {isQuizPending ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin text" />
                  <span className="text">Generating Quiz...</span>
                </>
              ) : (
                <>
                  <svg height="24" width="24" viewBox="0 0 24 24" data-name="Layer 1" id="Layer_1" className="sparkle">
                    <path d="M10,21.236,6.755,14.745.264,11.5,6.755,8.255,10,1.764l3.245,6.491L19.736,11.5l-6.491,3.245ZM18,21l1.5,3L21,21l3-1.5L21,18l-1.5-3L18,18l-3,1.5ZM19.333,4.667,20.5,7l1.167-2.333L24,3.5,21.667,2.333,20.5,0,19.333,2.333,17,3.5Z"></path>
                  </svg>
                  <span className="text">Generate Quiz</span>
                </>
              )}
            </button>
          </form>
        </Form>

        {quiz.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold font-headline">Your AI-Generated Quiz</h3>
              <Button variant="outline" size="sm" onClick={resetQuiz}><RefreshCcw className='mr-2 h-4 w-4' />Start Over</Button>
            </div>
            <div className="space-y-6">
              {quiz.map((mcq, index) => (
                <Card key={index} className="bg-muted/30">
                  <CardHeader>
                    <CardTitle className="text-lg">Question {index + 1}</CardTitle>
                    <CardDescription className="text-base text-foreground pt-2">{mcq.question}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col gap-3">
                      {mcq.options.map((option, optionIndex) => (
                        <button
                          key={optionIndex}
                          onClick={() => handleAnswerSelect(index, option)}
                          disabled={!!selectedAnswers[index]}
                          className={cn(
                            "flex items-center justify-between text-left p-4 border rounded-lg transition-colors disabled:cursor-not-allowed",
                            getOptionClass(index, option)
                          )}
                        >
                          <span>
                            <span className="font-bold mr-2 text-primary">{String.fromCharCode(65 + optionIndex)}.</span>
                            {option}
                          </span>
                          {selectedAnswers[index] && (
                            <>
                              {option === mcq.correctAnswer && <Check className="h-5 w-5 text-green-600" />}
                              {option === selectedAnswers[index] && option !== mcq.correctAnswer && <CloseIcon className="h-5 w-5 text-red-600" />}
                            </>
                          )}
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
