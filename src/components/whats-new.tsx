import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Wand2, Search } from "lucide-react";
import { ScrollReveal } from "./scroll-reveal";

export function WhatsNew() {
    return (
        <div className="py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <ScrollReveal>
                <h2 className="text-3xl md:text-4xl font-bold font-headline">What's New?</h2>
                <p className="mt-4 text-lg text-muted-foreground">Discover the latest AI-powered features.</p>
              </ScrollReveal>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <ScrollReveal delay={0.1}>
                <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl h-full">
                  <CardHeader>
                    <div className="mx-auto bg-secondary/10 text-secondary rounded-full w-16 h-16 flex items-center justify-center">
                      <Sparkles className="w-8 h-8" />
                    </div>
                    <CardTitle className="mt-4 font-headline">Intelligent Summaries</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      Our AI doesn't just shorten text. It understands the core concepts to give you high-quality, relevant summaries.
                    </p>
                  </CardContent>
                </Card>
              </ScrollReveal>
              <ScrollReveal delay={0.2}>
                <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl h-full">
                  <CardHeader>
                    <div className="mx-auto bg-secondary/10 text-secondary rounded-full w-16 h-16 flex items-center justify-center">
                      <Wand2 className="w-8 h-8" />
                    </div>
                    <CardTitle className="mt-4 font-headline">Topic Recognition</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      When you upload, our AI can automatically suggest subjects and topics, making organization a breeze.
                    </p>
                  </CardContent>
                </Card>
              </ScrollReveal>
              <ScrollReveal delay={0.3}>
                <Card className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl h-full">
                  <CardHeader>
                    <div className="mx-auto bg-secondary/10 text-secondary rounded-full w-16 h-16 flex items-center justify-center">
                      <Search className="w-8 h-8" />
                    </div>
                    <CardTitle className="mt-4 font-headline">Semantic Search</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      Find notes by asking questions, not just matching keywords. Search for concepts and ideas effortlessly.
                    </p>
                  </CardContent>
                </Card>
              </ScrollReveal>
            </div>
          </div>
        </div>
    );
}
