'use client';

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import axios from "axios";
import { Flag, Loader2 } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/auth-context";

interface ReportDialogProps {
    noteId: string;
    noteTitle: string;
}

export function ReportDialog({ noteId, noteTitle }: ReportDialogProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!user) {
            toast({
                title: "Authentication Required",
                description: "You must be logged in to report a note.",
                variant: "destructive"
            });
            return;
        }

        if (!reason.trim()) {
            toast({
                title: "Reason Required",
                description: "Please explain why you are reporting this note.",
                variant: "destructive"
            });
            return;
        }

        setSubmitting(true);
        try {
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/reports`, {
                noteId,
                noteTitle,
                reportedBy: user.email, // Using email as requested
                reportReason: reason
            });

            toast({
                title: "Report Submitted",
                description: "Thank you. Our admins will review this shortly."
            });
            setOpen(false);
            setReason("");
        } catch (error) {
            console.error("Report Error:", error);
            toast({
                title: "Submission Failed",
                description: "Could not submit report. Please try again.",
                variant: "destructive"
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="destructive" className="hover:bg-destructive/90">
                    <Flag className="mr-2 h-4 w-4" />
                    Report
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Report Note</DialogTitle>
                    <DialogDescription>
                        Help us keep the platform safe. Why are you reporting "{noteTitle}"?
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <Textarea
                        placeholder="e.g., Inappropriate content, Wrong subject, Spam..."
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        className="min-h-[100px]"
                    />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)} disabled={submitting}>
                        Cancel
                    </Button>
                    <Button variant="destructive" onClick={handleSubmit} disabled={submitting}>
                        {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Submit Report
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
