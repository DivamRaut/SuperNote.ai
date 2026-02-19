
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import React, { useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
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
import { summarizeNotes } from '@/ai/flows/summarize-notes';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Copy } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const summarizerSchema = z.object({
  notes: z.string().min(50, 'Please enter at least 50 characters to summarize.'),
});

export function SummarizerForm() {
  const [isSummarizePending, startSummarizeTransition] = useTransition();
  const [summary, setSummary] = useState('');
  const { toast } = useToast();

  const summarizerForm = useForm<z.infer<typeof summarizerSchema>>({
    resolver: zodResolver(summarizerSchema),
    defaultValues: {
      notes: '',
    },
  });

  const onSummarizeSubmit = (values: z.infer<typeof summarizerSchema>) => {
    setSummary('');
    startSummarizeTransition(async () => {
      try {
        const result = await summarizeNotes({ notes: values.notes });
        if (result.summary) {
          setSummary(result.summary);
          toast({
            title: "Summary Generated!",
            description: "Your notes have been summarized below.",
            variant: "default",
          })
        } else {
          throw new Error("The summary was empty.");
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Could not generate summary. Please try again.",
          variant: "destructive",
        });
        console.error(error);
      }
    });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(summary);
    toast({
      title: "Copied to clipboard!",
      description: "The summary has been copied to your clipboard.",
    });
  };

  return (
    <Card id="summarizer">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">
          Summarize Your Notes
        </CardTitle>
        <CardDescription>
          Paste your notes below to get a quick, AI-generated summary.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...summarizerForm}>
          <form onSubmit={summarizerForm.handleSubmit(onSummarizeSubmit)} className="space-y-6">
            <FormField
              control={summarizerForm.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Paste your long notes here..."
                      className="min-h-[200px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <button type="submit" className="animated-summarize-button" disabled={isSummarizePending}>
              {isSummarizePending ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin text" />
                  <span className="text">Summarizing...</span>
                </>
              ) : <>
                <svg height="24" width="24" viewBox="0 0 24 24" data-name="Layer 1" id="Layer_1" className="sparkle">
                  <path d="M10,21.236,6.755,14.745.264,11.5,6.755,8.255,10,1.764l3.245,6.491L19.736,11.5l-6.491,3.245ZM18,21l1.5,3L21,21l3-1.5L21,18l-1.5-3L18,18l-3,1.5ZM19.333,4.667,20.5,7l1.167-2.333L24,3.5,21.667,2.333,20.5,0,19.333,2.333,17,3.5Z"></path>
                </svg>
                <span className="text">Generate Summary</span>
              </>
              }
            </button>
          </form>
        </Form>

        {summary && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl font-bold font-headline">Summary</h3>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={handleCopy}>
                      <Copy className="h-4 w-4" />
                      <span className="sr-only">Copy summary</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Copy summary</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <Card className="bg-muted/50 border">
              <CardContent className="p-4 text-sm whitespace-pre-wrap">{summary}</CardContent>
            </Card>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
