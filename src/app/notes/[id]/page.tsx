
'use client'

import { notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bookmark, Flag } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import React, { useState, useEffect } from "react";
import { DownloadSection } from "./download-section";
import Loading from "@/app/loading";
import { useAuth } from "@/context/auth-context";
import axios from 'axios';
import { ReportDialog } from "@/components/ReportDialog";

interface Note {
  _id: string;
  id: string;
  course: string;
  semester: string;
  subject: string;
  uploadDate: string;
  unitNumber: string;
  content: string;
  additionalInfo?: string;
  fileId?: string;
  uploaderUid: string;
  uploaderName: string;
  createdAt: string;
  reportCount: number;
}


export default function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = React.use(params);
  const { id } = resolvedParams;
  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);

  const { toast } = useToast();
  const { user } = useAuth();

  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchNote = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`http://localhost:5000/api/notes/${id}`);
        if (response.data) {
          setNote(response.data);
        } else {
          notFound();
        }
      } catch (error) {
        console.error("Failed to fetch note:", error);
        notFound();
      }
      setLoading(false);
    };

    fetchNote();
  }, [id]);

  if (loading) {
    return <Loading />;
  }

  if (!note) {
    return notFound();
  }

  const handleBookmark = () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "You need to be logged in to bookmark notes.",
        variant: "destructive",
      });
      return;
    }
    // This is a UI-only toggle for now.
    // A real implementation would save this to a user's collection in the DB.
    setIsBookmarked(!isBookmarked);
    if (!isBookmarked) {
      toast({
        title: "Note Bookmarked!",
        description: `'${note.subject}' has been saved to your notes.`,
      });
    } else {
      toast({
        title: "Bookmark Removed",
        description: `'${note.subject}' has been removed from your saved notes.`,
      });
    }
  }




  const formattedDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-4xl font-headline">{note.subject}</CardTitle>
            <CardDescription className="text-lg">{note.course} - Sem {note.semester} - Unit {note.unitNumber}</CardDescription>
            <div className="flex flex-wrap justify-between items-center pt-2 text-sm text-muted-foreground gap-x-4 gap-y-2">
              <span>Uploaded by: {note.uploaderName}</span>
              <span>Date: {formattedDate(note.uploadDate)}</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose dark:prose-invert max-w-none mb-6">
              <p>{note.content}</p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Button
                onClick={handleBookmark}
                className="transition-all duration-300 hover:shadow-lg bg-green-600 hover:bg-green-700 text-white"
              >
                <Bookmark className={cn("mr-2 h-4 w-4", isBookmarked && "fill-current")} />
                {isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </Button>
              <ReportDialog noteId={note._id} noteTitle={note.subject} />
            </div>
          </CardContent>
        </Card>

        <DownloadSection currentCourse={note.course} currentSubject={note.subject} currentNoteId={note._id} />

      </div>
    </div>
  );
}