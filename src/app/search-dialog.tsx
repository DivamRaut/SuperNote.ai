
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { FileText, Search } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import axios from 'axios';

interface Note {
  _id: string;
  subject: string;
  course: string;
  semester: string;
  [key: string]: any;
}


interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}


export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Note[]>([]);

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
        const response = await axios.get(`http://localhost:5000/api/notes/search`, {
          params: { q: query }
        });
        setResults(response.data);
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
        <div className='p-2'>
          {query.trim() !== '' ? (
            <ScrollArea className="h-[400px]">
              <div className="p-4 space-y-2">
                {results.length > 0 ? (
                  results.map(note => (
                    <Link
                      key={note._id}
                      href={`/notes/${note._id}`}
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
                  <div className="text-center py-10 text-muted-foreground">
                    <p>No results found for "{query}"</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
              <p>Start typing to search for notes.</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}