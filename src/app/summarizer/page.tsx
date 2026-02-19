"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SummarizerForm } from "./summarizer-form";
import { Code, FileText, BrainCircuit, HelpCircle, Target, CheckCircle, Copy, Layers, Repeat } from "lucide-react";
import { Suspense, useEffect } from "react";
import { QuizForm } from "./quiz-form";
import { FlashcardForm } from "./flashcard-form";


function SummarizerFeatures() {
  return (
    <div className="py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold font-headline">More Than Just a Summarizer</h2>
          <p className="mt-4 text-lg text-muted-foreground">Discover what our AI can understand and process for you.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl">
            <CardHeader>
              <div className="mx-auto bg-primary/10 text-primary rounded-full w-16 h-16 flex items-center justify-center">
                <FileText className="w-8 h-8" />
              </div>
              <CardTitle className="mt-4 font-headline">Complex Documents</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Our AI is trained to handle dense and complex information. Whether it's a lengthy academic paper, detailed lecture notes, or extensive meeting minutes, it can identify and distill the most critical information, giving you the core concepts without the fluff.
              </p>
            </CardContent>
          </Card>
          <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl">
            <CardHeader>
              <div className="mx-auto bg-primary/10 text-primary rounded-full w-16 h-16 flex items-center justify-center">
                <Code className="w-8 h-8" />
              </div>
              <CardTitle className="mt-4 font-headline">Code & Technical Docs</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Don't just summarize text. Paste in code snippets from languages like Python, JavaScript, or C++, and our AI will provide a high-level explanation of the code's functionality and purpose. It's perfect for quickly understanding complex algorithms or technical documentation.
              </p>
            </CardContent>
          </Card>
          <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl">
            <CardHeader>
              <div className="mx-auto bg-primary/10 text-primary rounded-full w-16 h-16 flex items-center justify-center">
                <BrainCircuit className="w-8 h-8" />
              </div>
              <CardTitle className="mt-4 font-headline">Key Concept Extraction</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Beyond just creating a paragraph, the AI intelligently identifies and pulls out key terms, names, topics, and definitions from your text. This allows you to quickly scan the most important ideas and figures at a glance, making your study sessions more effective.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function QuizFeatures() {
  return (
    <div className="bg-muted/50 py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold font-headline">Test Your Knowledge with SmartQuiz</h2>
          <p className="mt-4 text-lg text-muted-foreground">Reinforce your learning and master your subjects.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl">
            <CardHeader>
              <div className="mx-auto bg-secondary/10 text-secondary rounded-full w-16 h-16 flex items-center justify-center">
                <HelpCircle className="w-8 h-8" />
              </div>
              <CardTitle className="mt-4 font-headline">Interactive Learning</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Actively engage with your study material. Generating questions helps you think critically and identify gaps in your understanding, turning passive reading into an active learning session.
              </p>
            </CardContent>
          </Card>
          <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl">
            <CardHeader>
              <div className="mx-auto bg-secondary/10 text-secondary rounded-full w-16 h-16 flex items-center justify-center">
                <Target className="w-8 h-8" />
              </div>
              <CardTitle className="mt-4 font-headline">Customizable Content</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                The quiz is generated directly from your notes. This means every question is relevant to what you're studying, helping you focus on the key concepts that will appear on your exams.
              </p>
            </CardContent>
          </Card>
          <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl">
            <CardHeader>
              <div className="mx-auto bg-secondary/10 text-secondary rounded-full w-16 h-16 flex items-center justify-center">
                <CheckCircle className="w-8 h-8" />
              </div>
              <CardTitle className="mt-4 font-headline">Instant Feedback</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Get immediate feedback on your answers to see what you know and where you need to improve. Reviewing the correct answers helps reinforce memory and solidify your knowledge.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function FlashcardFeatures() {
  return (
    <div className="py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold font-headline">Memorize Faster with AI Flashcards</h2>
          <p className="mt-4 text-lg text-muted-foreground">Turn your notes into a powerful study tool.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl">
            <CardHeader>
              <div className="mx-auto bg-primary/10 text-primary rounded-full w-16 h-16 flex items-center justify-center">
                <Layers className="w-8 h-8" />
              </div>
              <CardTitle className="mt-4 font-headline">Active Recall</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Flashcards force you to actively retrieve information from memory, which is scientifically proven to be one of the most effective ways to learn and retain knowledge for the long term.
              </p>
            </CardContent>
          </Card>
          <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl">
            <CardHeader>
              <div className="mx-auto bg-primary/10 text-primary rounded-full w-16 h-16 flex items-center justify-center">
                <Repeat className="w-8 h-8" />
              </div>
              <CardTitle className="mt-4 font-headline">Spaced Repetition</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                By reviewing flashcards over increasing intervals, you can combat the forgetting curve. Our AI identifies the most critical concepts, creating the perfect deck for effective studying.
              </p>
            </CardContent>
          </Card>
          <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl">
            <CardHeader>
              <div className="mx-auto bg-primary/10 text-primary rounded-full w-16 h-16 flex items-center justify-center">
                <Copy className="w-8 h-8" />
              </div>
              <CardTitle className="mt-4 font-headline">Focused Studying</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                The AI extracts the most important terms and definitions from your notes, ensuring that you focus your study time on what really matters, without getting lost in the details.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default function SummarizerPage() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold font-headline tracking-tight bg-gradient-to-r from-[#00BFFF] via-[#8A4FFF] via-40% to-[#FF5A7D] to-90% bg-clip-text text-transparent">AI Study Tools</h1>
        <p className="mt-2 text-lg text-muted-foreground max-w-3xl mx-auto">
          Paste your notes or even code snippets from Python, JavaScript, and C++, etc below to get a quick summary, generate a quiz, or create flashcards. Our AI can also provide high-level explanations for technical documentation.
        </p>
      </header>
      <div className="max-w-6xl mx-auto space-y-8">
        <SummarizerForm />
        <QuizForm />
        <FlashcardForm />
      </div>

      <Suspense fallback={<div>Loading features...</div>}>
        <SummarizerFeatures />
        <QuizFeatures />
        <FlashcardFeatures />
      </Suspense>
    </div>
  );
}
