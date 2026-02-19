
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { FileText, Search, Book } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

import { allSubjects } from '@/lib/subjects-data';

interface Note {
  id: string;
  title: string;
  subject: string;
  course: string;
  semester: string;
}

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Note[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);

  const filteredSubjects = React.useMemo(() => {
    if (!query.trim()) return subjects;
    return subjects.filter(s => s.toLowerCase().includes(query.toLowerCase()));
  }, [query, subjects]);

  // Flatten all subjects from the static data
  const staticSubjects = React.useMemo(() => {
    const subjectsList: string[] = [];
    allSubjects.forEach(course => {
      Object.values(course.semesters).forEach(semesterSubjects => {
        semesterSubjects.forEach(subject => {
          subjectsList.push(subject.name);
        });
      });
    });
    return subjectsList;
  }, []);

  useEffect(() => {
    if (open) {
      // Start with static subjects
      const combinedSubjects = new Set(staticSubjects);

      fetch('/api/notes/subjects')
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            // Add dynamic subjects (if any new ones exist)
            data.forEach(s => combinedSubjects.add(s));
          }
          // Convert to array and sort
          setSubjects(Array.from(combinedSubjects).sort());
        })
        .catch(err => {
          console.error("Failed to fetch subjects:", err);
          // Fallback to just static subjects on error
          setSubjects(Array.from(combinedSubjects).sort());
        });
    }
  }, [open, staticSubjects]);

  useEffect(() => {
    if (!open) {
      setTimeout(() => setQuery(''), 200);
      return;
    }

    if (query.trim() === '') {
      setResults([]);
      return;
    }

    const searchNotes = async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (response.ok) {
          const data = await response.json();
          setResults(data);
        }
      } catch (error) {
        console.error("Search failed:", error);
      }
    };

    const debounceTimer = setTimeout(() => {
      searchNotes();
    }, 300);

    return () => clearTimeout(debounceTimer);

  }, [query, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[625px] p-0 gap-0">
        <DialogHeader className='p-6 pb-4'>
          <DialogTitle className="text-2xl font-headline">Search Notes</DialogTitle>
        </DialogHeader>
        <div className="px-6 pb-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by subject, course, or topic..."
              className="pl-10 h-12 text-lg"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        <ScrollArea className="h-[400px]">
          <div className="p-6 space-y-6">
            {/* Subjects Section */}
            {(query.trim() === '' || filteredSubjects.length > 0) && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider">
                  {query.trim() === '' ? 'Browse by Subject' : 'Matching Subjects'}
                </h3>
                <div className="space-y-2">
                  {filteredSubjects.map((subject) => (
                    <Link
                      key={subject}
                      href={`/browse?subject=${encodeURIComponent(subject)}`}
                      onClick={() => onOpenChange(false)}
                      className="flex items-center gap-3 p-3 text-sm font-medium border rounded-md hover:bg-secondary hover:text-secondary-foreground transition-colors w-full text-left"
                    >
                      <div className="bg-primary/10 p-2 rounded-full">
                        <Book className="h-4 w-4 text-primary" />
                      </div>
                      {subject}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Note Results Section */}
            {query.trim() !== '' && (
              <div>
                {filteredSubjects.length > 0 && (
                  <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider">
                    Note Results
                  </h3>
                )}
                <div className="space-y-2">
                  {results.length > 0 ? (
                    results.map(note => (
                      <Link
                        key={note.id}
                        href={`/notes/${note.id}`}
                        onClick={() => onOpenChange(false)}
                        className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted transition-colors"
                      >
                        <div className="p-2 bg-primary/10 rounded-md">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold">{note.subject}</p>
                          <p className="text-sm text-muted-foreground">{note.course} - Sem {note.semester}</p>
                        </div>
                      </Link>
                    ))
                  ) : (
                    filteredSubjects.length === 0 && (
                      <div className="text-center py-10 text-muted-foreground">
                        <p>No results found for "{query}"</p>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
