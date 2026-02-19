import Link from "next/link";
import { Suspense } from "react";
import { HomeFeatures } from "@/components/home-features";
import { ScrollReveal } from "@/components/scroll-reveal";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <section className="flex-grow">
        {/* Hero Section */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 text-center">
          <div className="max-w-4xl mx-auto">
            <ScrollReveal>
              <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight text-foreground mb-4">
                Access, Share & Summarize College Notes Instantly
              </h1>
            </ScrollReveal>
            <ScrollReveal delay={0.2}>
              <p className="text-lg md:text-xl text-muted-foreground mb-8">
                Study Smarter with Peer-to-Peer Notes and AI Summaries
              </p>
            </ScrollReveal>
            <ScrollReveal delay={0.4}>
              <Link href="/browse" className="reflection-button no-underline">
                Browse Notes
              </Link>
            </ScrollReveal>
          </div>
        </div>

        <HomeFeatures />

      </section>
    </div>
  );
}
