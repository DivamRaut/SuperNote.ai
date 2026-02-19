
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Mail, Linkedin, Users, Facebook, ScrollText, Goal, User } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: 'About SuperNote.ai | My College Project',
  description: 'Learn about SuperNote.ai, a college project by Divam Raut designed to help students share and discover study materials to succeed together.',
};

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="max-w-4xl mx-auto">

        {/* Main Title */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold font-headline tracking-tighter text-foreground">
            About SuperNote.ai
          </h1>
          <p className="mt-4 text-xl text-muted-foreground">One student's mission to make studying simpler for everyone.</p>
        </div>

        {/* Story Section */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ScrollText className="h-6 w-6 text-primary" /> The Story Behind the Notes</CardTitle>
          </CardHeader>
          <CardContent className="text-lg text-muted-foreground space-y-6">
            <p>
              SuperNote.ai was born from a common student problem: the frantic search for notes before an exam. As a BSc IT student at the University of Mumbai, I, Divam Raut, knew the struggle of scattered materials, missed lectures, and last-minute cramming all too well. This project is my answer to that chaos.
            </p>
            <p>
              The idea is simple: create a single, organized platform where students can upload, share, and find study material without the usual hassle. Instead of digging through group chats or incomplete folders, SuperNote.ai provides a structured, searchable library for academic success.
            </p>
          </CardContent>
        </Card>

        {/* Mission and Creator Section */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Goal className="h-6 w-6 text-primary" /> Our Mission</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>To empower students by providing a centralized, easy-to-use platform for sharing knowledge.</p>
              <p>We believe that by working together, students can overcome academic challenges and achieve more. SuperNote.ai is the tool to make that collaboration a reality.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><User className="h-6 w-6 text-primary" /> Meet the Creator</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-4">
              <Avatar className="w-20 h-20">
                <AvatarImage src="https://picsum.photos/seed/student/200/200" alt="Divam Raut" data-ai-hint="male student" />
                <AvatarFallback>DR</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-bold text-lg">Divam Raut</h3>
                <p className="text-muted-foreground">
                  BSc IT Student,<br />
                  Shankar Narayan College,<br />
                  University of Mumbai
                </p>
                <div className="flex space-x-3 pt-2">
                  <a href="https://x.com/DivamRaut" target="_blank" rel="noopener noreferrer" aria-label="X (formerly Twitter)" className="text-muted-foreground hover:text-primary transition-colors">
                    <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 20, height: 20 }}>
                      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
                    </svg>
                  </a>
                  <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="text-muted-foreground hover:text-primary transition-colors"><Facebook size={20} /></a>
                  <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-muted-foreground hover:text-primary transition-colors"><Linkedin size={20} /></a>
                  <a href="mailto:contact@supernote.ai" aria-label="Email" className="text-muted-foreground hover:text-primary transition-colors"><Mail size={20} /></a>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <div className="flex justify-center items-center mb-4">
            <Users className="h-8 w-8 text-primary mr-3" />
            <h2 className="text-3xl font-bold font-headline">Ready to Get Started?</h2>
          </div>
          <p className="text-muted-foreground mb-6">Join the community, share your knowledge, and find the notes you need to succeed.</p>
        </div>
      </div>
    </div>
  );
}
