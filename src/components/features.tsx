import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UploadCloud, FileText, Library } from "lucide-react";
import { ScrollReveal } from "./scroll-reveal";

export function Features() {
  return (
    <div className="bg-muted/50 py-24 mt-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <ScrollReveal>
            <h2 className="text-3xl md:text-4xl font-bold font-headline">Why SuperNote.ai?</h2>
            <p className="mt-4 text-lg text-muted-foreground">Everything you need to excel in your studies.</p>
          </ScrollReveal>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <ScrollReveal delay={0.1}>
            <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl h-full">
              <CardHeader>
                <div className="mx-auto bg-primary/10 text-primary rounded-full w-16 h-16 flex items-center justify-center">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <CardTitle className="mt-4 font-headline">Upload & Organize</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Easily upload your notes in any format and organize them by subject, and semester for quick access.
                </p>
              </CardContent>
            </Card>
          </ScrollReveal>
          <ScrollReveal delay={0.2}>
            <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl h-full">
              <CardHeader>
                <div className="mx-auto bg-primary/10 text-primary rounded-full w-16 h-16 flex items-center justify-center">
                  <FileText className="w-8 h-8" />
                </div>
                <CardTitle className="mt-4 font-headline">AI-Powered Summaries</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Instantly generate concise summaries of long notes with our powerful AI to save time and study smarter.
                </p>
              </CardContent>
            </Card>
          </ScrollReveal>
          <ScrollReveal delay={0.3}>
            <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl h-full">
              <CardHeader>
                <div className="mx-auto bg-primary/10 text-primary rounded-full w-16 h-16 flex items-center justify-center">
                  <Library className="w-8 h-8" />
                </div>
                <CardTitle className="mt-4 font-headline">Community Library</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Access a vast library of notes from students across different colleges and subjects to broaden your knowledge.
                </p>
              </CardContent>
            </Card>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}
