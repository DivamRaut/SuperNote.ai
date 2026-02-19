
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
import { Loader2, Layers, RefreshCcw } from 'lucide-react';
import { generateFlashcards, type Flashcard } from '@/ai/flows/generate-flashcards-flow';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const flashcardFormSchema = z.object({
  notes: z.string().min(50, 'Please enter at least 50 characters to generate flashcards.'),
});

function FlashcardViewer({ flashcards }: { flashcards: Flashcard[] }) {
  const [flippedStates, setFlippedStates] = useState<Record<number, boolean>>({});

  const handleFlip = (index: number) => {
    setFlippedStates(prev => ({ ...prev, [index]: !prev[index] }));
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {flashcards.map((card, index) => (
        <div key={index} className="perspective-1000">
          <div
            className={cn(
              "relative w-full h-56 transform-style-preserve-3d transition-transform duration-700 cursor-pointer",
              flippedStates[index] ? 'rotate-y-180' : ''
            )}
            onClick={() => handleFlip(index)}
          >
            {/* Front of the card */}
            <div className="absolute w-full h-full backface-hidden flex items-center justify-center p-6 border rounded-lg bg-card text-card-foreground shadow-lg">
              <p className="text-lg font-semibold text-center">{card.term}</p>
            </div>

            {/* Back of the card */}
            <div className="absolute w-full h-full backface-hidden rotate-y-180 flex items-center justify-center p-6 border rounded-lg bg-secondary text-secondary-foreground shadow-lg">
              <p className="text-sm text-center">{card.definition}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}


export function FlashcardForm() {
  const [isPending, startTransition] = useTransition();
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof flashcardFormSchema>>({
    resolver: zodResolver(flashcardFormSchema),
    defaultValues: {
      notes: '',
    },
  });

  const onSubmit = (values: z.infer<typeof flashcardFormSchema>) => {
    setFlashcards([]);
    startTransition(async () => {
      try {
        const result = await generateFlashcards({ notes: values.notes });
        if (result.flashcards && result.flashcards.length > 0) {
          setFlashcards(result.flashcards);
          toast({
            title: "Flashcards Generated!",
            description: "Your AI flashcards are ready below.",
          });
        } else {
          throw new Error("The flashcards were empty or could not be generated.");
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Could not generate flashcards. Please try again.",
          variant: "destructive",
        });
        console.error(error);
      }
    });
  };

  return (
    <Card id="flashcard-generator">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Layers className='text-primary' />
          AI Flashcard Generator
        </CardTitle>
        <CardDescription>
          Turn your study notes into an interactive deck of flashcards automatically.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Notes for the Flashcards</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Paste the notes you want to turn into flashcards..."
                      className="min-h-[200px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <button type="submit" className="animated-summarize-button" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin text" />
                  <span className="text">Generating Cards...</span>
                </>
              ) : (
                <>
                  <svg height="24" width="24" viewBox="0 0 24 24" data-name="Layer 1" id="Layer_1" className="sparkle">
                    <path d="M10,21.236,6.755,14.745.264,11.5,6.755,8.255,10,1.764l3.245,6.491L19.736,11.5l-6.491,3.245ZM18,21l1.5,3L21,21l3-1.5L21,18l-1.5-3L18,18l-3,1.5ZM19.333,4.667,20.5,7l1.167-2.333L24,3.5,21.667,2.333,20.5,0,19.333,2.333,17,3.5Z"></path>
                  </svg>
                  <span className="text">Generate Flashcards</span>
                </>
              )}
            </button>
          </form>
        </Form>

        {flashcards.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold font-headline">Your AI-Generated Flashcards</h3>
              <Button variant="outline" size="sm" onClick={() => setFlashcards([])}><RefreshCcw className='mr-2 h-4 w-4' />Start Over</Button>
            </div>
            <p className="text-muted-foreground mb-4">Click on any card to flip it over and see the definition.</p>
            <FlashcardViewer flashcards={flashcards} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Add these utility classes to globals.css if they don't exist
/*
.perspective-1000 { perspective: 1000px; }
.transform-style-preserve-3d { transform-style: preserve-3d; }
.rotate-y-180 { transform: rotateY(180deg); }
.backface-hidden { backface-visibility: hidden; }
*/
