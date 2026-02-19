
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { BadgeProps } from "@/components/ui/badge";
import { Trash2, Edit, LogOut, FileText } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { User as UserIcon } from "lucide-react";
import axios from 'axios';


interface Note {
  _id: string;
  course: string;
  semester: string;
  subject: string;
  uploadDate: string;
  uploaderName: string;
  status: "Public" | "Private" | "Draft";
}

type NoteStatus = "Public" | "Private" | "Draft";


function MyNotesTabContent() {
  const { user } = useAuth();
  const [myNotes, setMyNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    };

    const fetchMyNotes = async () => {
      setLoading(true);
      try {
        const response = await axios.get('http://localhost:5000/api/notes', {
          params: { uploadedBy: user.uid }
        });
        setMyNotes(response.data);
      } catch (error) {
        console.error("Error fetching my notes:", error);
        toast({ title: "Error", description: "Could not fetch your notes.", variant: "destructive" });
      }
      setLoading(false);
    };

    fetchMyNotes();
  }, [user, toast]);

  const formattedDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-GB');
  }

  const handleDelete = async (noteId: string) => {
    if (!user) return;
    try {
      const token = await user.getIdToken();
      await axios.delete(`http://localhost:5000/api/notes/${noteId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setMyNotes(myNotes.filter(note => note._id !== noteId));
      toast({
        title: "Note Deleted",
        description: "The note has been successfully deleted.",
      });
    } catch (error) {
      console.error("Error deleting note: ", error);
      toast({
        title: "Error",
        description: "Failed to delete the note. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEditClick = (note: Note) => {
    setEditingNote(note);
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNote || !user) return;

    setIsSaving(true);
    try {
      const token = await user.getIdToken();
      const response = await axios.put(`http://localhost:5000/api/notes/${editingNote._id}`, {
        title: editingNote.title || "", // Ensure title is sent if needed, or just status
        status: editingNote.status
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Update local state
      setMyNotes(myNotes.map(n => n._id === editingNote._id ? { ...n, ...response.data.note } : n));

      toast({
        title: "Note Updated",
        description: "Your note has been successfully updated.",
      });
      setEditingNote(null);
    } catch (error: any) {
      console.error("Error updating note:", error);
      toast({
        title: "Update Failed",
        description: error.response?.data?.message || "Failed to update note.",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getBadgeVariant = (status: NoteStatus): BadgeProps['variant'] => {
    switch (status) {
      case 'Public':
        return 'secondary';
      case 'Private':
        return 'destructive';
      case 'Draft':
      default:
        return 'default';
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>My Notes</CardTitle>
        <CardDescription>Manage your uploaded notes and drafts.</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Subject</TableHead>
              <TableHead className="hidden sm:table-cell">Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                  <TableCell className="text-right flex gap-2 justify-end">
                    <Skeleton className="h-8 w-8" />
                    <Skeleton className="h-8 w-8" />
                  </TableCell>
                </TableRow>
              ))
            ) : myNotes.length > 0 ? (
              myNotes.map(note => (
                <TableRow key={note._id}>
                  <TableCell className="font-medium">
                    <div>{note.subject}</div>
                    <div className="text-xs text-muted-foreground md:hidden">{formattedDate(note.uploadDate)}</div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{formattedDate(note.uploadDate)}</TableCell>
                  <TableCell>
                    <Badge variant={getBadgeVariant(note.status || 'Public')} className="bg-opacity-20 text-foreground">
                      {note.status || 'Public'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button variant="ghost" size="icon" aria-label="Edit Note" onClick={() => handleEditClick(note)}>
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label="Delete Note">
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete your note and its associated file.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(note._id)}>Continue</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center h-24">You haven't uploaded any notes yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <Dialog open={!!editingNote} onOpenChange={(open) => !open && setEditingNote(null)}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Edit Note</DialogTitle>
              <DialogDescription>
                Make changes to your note here. Click save when you're done.
              </DialogDescription>
            </DialogHeader>
            {editingNote && (
              <form onSubmit={handleSaveEdit} className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="title" className="text-right">
                    Status
                  </Label>
                  <div className="col-span-3">
                    <Select
                      value={editingNote.status || 'Public'}
                      onValueChange={(value: any) => setEditingNote({ ...editingNote, status: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Public">Public</SelectItem>
                        <SelectItem value="Private">Private</SelectItem>
                        <SelectItem value="Draft">Draft</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {/* More fields could be added here later */}
                <DialogFooter>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? "Saving..." : "Save changes"}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>

      </CardContent>
    </Card>
  );
}


function SavedNotesTabContent() {
  const savedNotes: Note[] = [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bookmarked Notes</CardTitle>
        <CardDescription>All your bookmarked notes in one place.</CardDescription>
      </CardHeader>
      <CardContent>
        {savedNotes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedNotes.map(note => (
              <Card key={note._id} className="flex flex-col transition-shadow duration-300 hover:shadow-lg hover:shadow-primary/20">
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/10 text-primary p-3 rounded-full">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="font-headline text-xl">{note.subject}</CardTitle>
                      <CardDescription>{note.course}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow space-y-2">
                  <p className="text-sm text-muted-foreground">Uploaded by: {note.uploaderName}</p>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full">
                    <Link href={`/notes/${note._id}`}>View Notes</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">You haven't bookmarked any notes yet. Start browsing and bookmark your favorites!</p>
        )}
      </CardContent>
    </Card>
  );
}

function ProfileSettingsTabContent() {
  const router = useRouter();
  const { user, signOut: authSignOut, loading, updateUserDisplayName } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);

  useEffect(() => {
    if (user?.displayName) {
      setName(user.displayName);
    }
  }, [user]);

  const handleLogout = async () => {
    await authSignOut();
    router.push('/');
  };

  const handleUpdateProfile = async () => {
    if (!user) return;
    setIsUpdating(true);
    try {
      await updateUserDisplayName(name);
      toast({
        title: "Profile Updated",
        description: "Your profile name has been successfully updated.",
      });
      setIsEditingName(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: "Error",
        description: "Failed to update profile.",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!user) {
    router.push('/login');
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Manage your account settings.</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <div className="flex gap-2">
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                disabled={!isEditingName}
              />
              {isEditingName ? (
                <Button onClick={handleUpdateProfile} disabled={isUpdating}>
                  {isUpdating ? "Saving..." : "Save"}
                </Button>
              ) : (
                <Button onClick={() => setIsEditingName(true)} variant="outline">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={user.email || ""} readOnly disabled className="bg-muted text-muted-foreground" />
          </div>
        </div>
        <div className="border-t pt-6">
          <button className="btn-logout no-underline flex items-center gap-2" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Log Out
          </button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  if (loading) {
    return <div className="flex justify-center items-center py-20">Loading profile...</div>;
  }

  if (!user) {
    // Only redirect if definitely not loading and no user
    // Return null to prevent flicker
    if (typeof window !== 'undefined') router.push('/login');
    return null;
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <header className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || "User"} />
            <AvatarFallback>
              <UserIcon />
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">Welcome, {user.displayName || "User"}!</h1>
            <p className="mt-2 text-lg text-muted-foreground">Manage your notes and account settings.</p>
          </div>
        </div>
        <Link href="/upload" className="btn-donate no-underline">
          Upload New Note
        </Link>
      </header>

      <Tabs defaultValue="my-notes" className="w-full">
        <TabsList className="grid w-full grid-cols-3 md:w-auto md:max-w-md mb-6">
          <TabsTrigger value="my-notes">My Notes</TabsTrigger>
          <TabsTrigger value="saved">Bookmarks</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="my-notes">
          <MyNotesTabContent />
        </TabsContent>
        <TabsContent value="saved">
          <SavedNotesTabContent />
        </TabsContent>
        <TabsContent value="settings">
          <ProfileSettingsTabContent />
        </TabsContent>
      </Tabs>
    </div>
  );
}