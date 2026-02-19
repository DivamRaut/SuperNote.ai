
'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, ChevronLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { notFound } from "next/navigation";
import axios from "axios";

interface Note {
  _id: string;
  course: string;
  semester: string;
  subject: string;
  uploadDate: string;
  unitNumber: string;
  content: string;
  uploaderName: string;
}

export default function SubjectNotesPage({ params }: { params: Promise<{ subject: string }> }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const resolvedParams = React.use(params);
  const subjectName = decodeURIComponent(resolvedParams.subject);

  const [selectedUnit, setSelectedUnit] = useState('all');

  useEffect(() => {
    const fetchNotes = async () => {
      setLoading(true);
      try {
        const validSubjectName = subjectName.replace(/-/g, ' ');
        const response = await axios.get(`http://localhost:5000/api/notes`, {
          params: { subject: validSubjectName }
        });

        // Sort notes by Unit Number (Ascending)
        const sortedNotes = response.data.sort((a: Note, b: Note) => {
          const unitA = parseInt(a.unitNumber) || 0;
          const unitB = parseInt(b.unitNumber) || 0;
          return unitA - unitB;
        });

        setNotes(sortedNotes);
      } catch (error) {
        console.error("Error fetching notes for subject:", error);
      } finally {
        setLoading(false);
      }
    };

    if (subjectName) {
      fetchNotes();
    }
  }, [subjectName]);

  const filteredNotes = selectedUnit === 'all'
    ? notes
    : notes.filter(note => note.unitNumber === selectedUnit);

  const formattedDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <Link href="/browse" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back to Subjects
        </Link>
        <h1 className="text-4xl font-bold font-headline tracking-tight mt-2 capitalize">
          {subjectName.replace(/-/g, ' ')}
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          All available notes for this subject.
        </p>
      </div>

      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedUnit === 'all' ? "default" : "outline"}
            onClick={() => setSelectedUnit('all')}
            className="rounded-full"
          >
            All Units
          </Button>
          {[1, 2, 3, 4, 5].map((unit) => (
            <Button
              key={unit}
              variant={selectedUnit === String(unit) ? "default" : "outline"}
              onClick={() => setSelectedUnit(String(unit))}
              className="rounded-full"
            >
              Unit {unit}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <Card key={index}>
              <CardHeader>
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-10 w-full" />
              </CardFooter>
            </Card>
          ))
        ) : filteredNotes.length > 0 ? (
          filteredNotes.map(note => (
            <Card key={note._id} className="flex flex-col transition-shadow duration-300 hover:shadow-lg hover:shadow-primary/20">
              <CardHeader className="flex flex-row items-center gap-4">
                <div className="bg-primary/10 text-primary p-3 rounded-full flex-shrink-0">
                  <FileText className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="font-headline">{note.subject}</CardTitle>
                  <CardDescription>{note.course} - Sem {note.semester} - Unit {note.unitNumber}</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="flex-grow space-y-2">
                <p className="text-sm text-muted-foreground">Uploaded by: {note.uploaderName}</p>
                <p className="text-sm text-muted-foreground">Date: {formattedDate(note.uploadDate)}</p>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full">
                  <Link href={`/notes/${note._id}`}>View Note</Link>
                </Button>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-10">
            <p className="text-muted-foreground text-lg">
              {selectedUnit === 'all'
                ? "No notes have been uploaded for this subject yet."
                : `No notes found for Unit ${selectedUnit}.`}
            </p>

            <Button asChild variant="secondary" className="mt-4">
              <Link href="/upload">Be the first to upload!</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}