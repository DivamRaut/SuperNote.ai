
'use client'

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileX, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import axios from 'axios';

interface Note {
    _id: string;
    course: string;
    semester: string;
    subject: string;
    unitNumber: string;
    fileId?: string;
    [key: string]: any;
}

interface DownloadSectionProps {
    currentCourse: string;
    currentSubject: string;
    currentNoteId: string;
}


export function DownloadSection({ currentCourse, currentSubject, currentNoteId }: DownloadSectionProps) {
    const { toast } = useToast();
    const [notesByUnit, setNotesByUnit] = useState<Record<string, Note[]>>({});
    const [loading, setLoading] = useState(true);
    const TOTAL_UNITS = 5;

    useEffect(() => {
        const fetchDownloadableNotes = async () => {
            setLoading(true);
            try {
                const response = await axios.get(`http://localhost:5000/api/notes`, {
                    params: {
                        course: currentCourse,
                        subject: currentSubject,
                    }
                });

                const notes: Note[] = response.data;

                const groupedNotes = notes.reduce((acc, note) => {
                    const unit = note.unitNumber || 'Uncategorized';
                    if (!acc[unit]) {
                        acc[unit] = [];
                    }
                    acc[unit].push(note);
                    return acc;
                }, {} as Record<string, Note[]>);

                setNotesByUnit(groupedNotes);
            } catch (error) {
                console.error("Failed to fetch downloadable notes:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDownloadableNotes();
    }, [currentCourse, currentSubject]);


    const handleDownload = async (noteId: string, filename: string) => {
        try {
            const response = await axios.get(`http://localhost:5000/api/notes/${noteId}/download`, {
                responseType: 'blob', // Important for file downloads
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;

            // Use a fallback filename if the header is not present
            const contentDisposition = response.headers['content-disposition'];
            let finalFilename = filename;
            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
                if (filenameMatch.length > 1) {
                    finalFilename = filenameMatch[1];
                }
            }
            link.setAttribute('download', finalFilename);

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            toast({
                title: "Download Started!",
                description: `Your file ${finalFilename} is downloading.`,
            });
        } catch (error) {
            console.error('Error downloading file:', error);
            toast({
                title: "Download Failed",
                description: "Could not download the file. Please try again.",
                variant: "destructive",
            });
        }
    };

    if (loading) {
        return (
            <Card className="mt-8">
                <CardHeader>
                    <CardTitle>Available Downloads</CardTitle>
                    <CardDescription>Loading other units...</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <div className="h-8 bg-muted rounded-md animate-pulse w-1/4"></div>
                        <div className="h-24 bg-muted rounded-md animate-pulse"></div>
                    </div>
                </CardContent>
            </Card>
        )
    }

    // Logic removed to allow current note to be displayed if it has a file
    // const otherNotes = Object.values(notesByUnit).flat().filter(note => note._id !== currentNoteId);

    // if (otherNotes.length === 0) {
    //    return null;
    // }

    return (
        <Card className="mt-8">
            <CardHeader>
                <CardTitle>Available Downloads</CardTitle>
                <CardDescription>
                    Download original files for different units of this subject.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {Array.from({ length: TOTAL_UNITS }, (_, i) => i + 1).map(unitNumber => {
                    const unitAsString = String(unitNumber);
                    const notesForUnit = notesByUnit[unitAsString] || [];
                    const downloadableNote = notesForUnit.find(note => note.fileId);

                    return (
                        <div key={unitNumber}>
                            <h3 className="text-lg font-semibold mb-2">Unit {unitNumber}</h3>
                            {downloadableNote ? (
                                <Card className="p-4 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                                    <div className="flex flex-col sm:flex-row justify-between sm:items-center">
                                        <div className='flex items-center gap-3'>
                                            <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-500" />
                                            <p className="font-semibold text-green-800 dark:text-green-300">File is available for this unit.</p>
                                        </div>
                                        <Button
                                            onClick={() => handleDownload(downloadableNote._id, `Unit_${unitNumber}_note.pdf`)}
                                            variant="outline"
                                            className="w-full sm:w-auto mt-3 sm:mt-0 bg-white dark:bg-green-900/50 border-green-300 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-900"
                                        >
                                            <Download className="mr-2 h-4 w-4" />
                                            Download Now
                                        </Button>
                                    </div>
                                </Card>
                            ) : (
                                <Card className="flex flex-col justify-center items-center p-4 text-center border-dashed bg-muted/50 text-muted-foreground">
                                    <FileX className="h-8 w-8 mx-auto mb-2" />
                                    <p className="text-sm">No downloadable file has been uploaded yet for this unit.</p>
                                </Card>
                            )}
                        </div>
                    )
                })}
            </CardContent>
        </Card>
    );
}