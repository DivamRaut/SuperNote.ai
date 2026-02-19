'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2, ShieldAlert, LogOut, FileText, Users, BarChart3, List, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Types
interface Report { _id: string; noteId: string; noteTitle: string; reportedBy: string; reportReason: string; createdAt: string; }
interface Note { _id: string; title: string; subject: string; unitNumber: string; uploadedBy: string; uploaderName: string; uploadDate: string; }
interface FlaggedUser { _id: string; email: string; reportCount: number; lastReportDate: string; }
interface Stats { totalUsers: number; totalNotes: number; totalReports: number; mostReportedSubject: string; }

export default function AdminDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('reported');
    const [loading, setLoading] = useState(false);

    // Data States
    const [reports, setReports] = useState<Report[]>([]);
    const [notes, setNotes] = useState<Note[]>([]);
    const [flaggedUsers, setFlaggedUsers] = useState<FlaggedUser[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);

    // Fetchers
    const fetchData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('adminToken');
            const headers = { Authorization: `Bearer ${token}` };
            const apiUrl = process.env.NEXT_PUBLIC_API_URL;

            if (activeTab === 'reported') {
                const res = await axios.get(`${apiUrl}/admin/reports`, { headers });
                setReports(res.data);
            } else if (activeTab === 'users') {
                const res = await axios.get(`${apiUrl}/admin/users/flagged`, { headers });
                setFlaggedUsers(res.data);
            } else if (activeTab === 'notes') {
                const res = await axios.get(`${apiUrl}/admin/notes`, { headers });
                setNotes(res.data);
            } else if (activeTab === 'stats') {
                const res = await axios.get(`${apiUrl}/admin/stats`, { headers });
                setStats(res.data);
            }
        } catch (err) {
            console.error("Fetch Error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    // Actions
    const handleDeleteNote = async (noteId: string, reportId?: string) => {
        if (!confirm("Permanently delete this note? This cannot be undone.")) return;
        try {
            const token = localStorage.getItem('adminToken');
            if (reportId) {
                // Delete via Report Endpoint (cleans up report too)
                await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/reports/${reportId}`, { headers: { Authorization: `Bearer ${token}` } });
                setReports(reports.filter(r => r._id !== reportId));
            } else {
                // Direct Note Delete
                await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/notes/${noteId}`, { headers: { Authorization: `Bearer ${token}` } });
                setNotes(notes.filter(n => n._id !== noteId));
            }
            alert("Note deleted.");
        } catch (err) { console.error(err); alert("Failed to delete."); }
    };

    const handleDismissReport = async (reportId: string) => {
        try {
            const token = localStorage.getItem('adminToken');
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/reports/${reportId}/dismiss`, { headers: { Authorization: `Bearer ${token}` } });
            setReports(reports.filter(r => r._id !== reportId));
            alert("Report dismissed.");
        } catch (err) { console.error(err); alert("Failed to dismiss."); }
    };

    const handleLogout = () => {
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('adminToken');
        router.push('/login');
    };

    return (
        <div className="container mx-auto py-8 px-4 font-sans">
            {/* Header */}
            <div className="flex justify-between items-center mb-8 bg-card p-6 rounded-xl border shadow-sm">
                <div>
                    <h1 className="text-3xl font-bold font-headline flex items-center gap-2 text-destructive">
                        <ShieldAlert /> Admin Command Center
                    </h1>
                    <p className="text-muted-foreground mt-1">Platform Moderation & Management</p>
                </div>
                <Button variant="outline" onClick={handleLogout} className="gap-2">
                    <LogOut size={16} /> Logout
                </Button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex space-x-2 mb-6 border-b pb-1 overflow-x-auto">
                {[
                    { id: 'reported', label: 'Reported Notes', icon: ShieldAlert },
                    { id: 'users', label: 'Flagged Users', icon: Users },
                    { id: 'notes', label: 'All Notes', icon: List },
                    { id: 'stats', label: 'Platform Stats', icon: BarChart3 },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors
                            ${activeTab === tab.id
                                ? 'bg-background border-x border-t text-primary'
                                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                            }`}
                    >
                        <tab.icon size={16} /> {tab.label}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="min-h-[400px]">
                {loading ? (
                    <div className="text-center py-20 text-muted-foreground">Loading data...</div>
                ) : (
                    <>
                        {/* 1. REPORTED NOTES TAB */}
                        {activeTab === 'reported' && (
                            <div className="border rounded-xl overflow-hidden shadow-sm bg-card">
                                {reports.length === 0 ? (
                                    <div className="text-center py-12 text-muted-foreground">No pending reports.</div>
                                ) : (
                                    <table className="w-full text-left">
                                        <thead className="bg-muted/50 text-xs uppercase font-semibold text-muted-foreground">
                                            <tr>
                                                <th className="p-4">Reported</th>
                                                <th className="p-4">Title</th>
                                                <th className="p-4">Reason</th>
                                                <th className="p-4">Whistleblower</th>
                                                <th className="p-4 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {reports.map((report) => (
                                                <tr key={report._id} className="hover:bg-muted/50">
                                                    <td className="p-4 text-sm text-muted-foreground">{new Date(report.createdAt).toLocaleDateString()}</td>
                                                    <td className="p-4 font-medium">{report.noteTitle}</td>
                                                    <td className="p-4 text-destructive">{report.reportReason}</td>
                                                    <td className="p-4 text-sm">{report.reportedBy}</td>
                                                    <td className="p-4 text-right space-x-2">
                                                        <Button variant="outline" size="sm" onClick={() => handleDismissReport(report._id)}>
                                                            Dismiss
                                                        </Button>
                                                        <Button variant="destructive" size="sm" onClick={() => handleDeleteNote(report.noteId, report._id)}>
                                                            Delete
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        )}

                        {/* 2. FLAGGED USERS TAB */}
                        {activeTab === 'users' && (
                            <div className="border rounded-xl overflow-hidden shadow-sm bg-card">
                                {flaggedUsers.length === 0 ? (
                                    <div className="text-center py-12 text-muted-foreground">No flagged users found.</div>
                                ) : (
                                    <table className="w-full text-left">
                                        <thead className="bg-muted/50 text-xs uppercase font-semibold text-muted-foreground">
                                            <tr>
                                                <th className="p-4">User</th>
                                                <th className="p-4">Total Reports Received</th>
                                                <th className="p-4">Last Incident</th>
                                                <th className="p-4 text-right">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {flaggedUsers.map((user) => (
                                                <tr key={user._id} className="hover:bg-muted/50">
                                                    <td className="p-4 font-medium">{user.email || 'Unknown User'}</td>
                                                    <td className="p-4 font-bold text-destructive">{user.reportCount}</td>
                                                    <td className="p-4 text-sm text-muted-foreground">{new Date(user.lastReportDate).toLocaleDateString()}</td>
                                                    <td className="p-4 text-right">
                                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                            Warning
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        )}

                        {/* 3. ALL NOTES TAB */}
                        {activeTab === 'notes' && (
                            <div className="border rounded-xl overflow-hidden shadow-sm bg-card">
                                {notes.length === 0 ? (
                                    <div className="text-center py-12 text-muted-foreground">No notes found.</div>
                                ) : (
                                    <table className="w-full text-left">
                                        <thead className="bg-muted/50 text-xs uppercase font-semibold text-muted-foreground">
                                            <tr>
                                                <th className="p-4">Date</th>
                                                <th className="p-4">Title</th>
                                                <th className="p-4">Subject</th>
                                                <th className="p-4">Unit</th>
                                                <th className="p-4">Uploader</th>
                                                <th className="p-4 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {notes.map((note) => (
                                                <tr key={note._id} className="hover:bg-muted/50">
                                                    <td className="p-4 text-sm text-muted-foreground">{new Date(note.uploadDate).toLocaleDateString()}</td>
                                                    <td className="p-4 font-medium">{note.title}</td>
                                                    <td className="p-4 text-sm">{note.subject}</td>
                                                    <td className="p-4 text-sm">{note.unitNumber}</td>
                                                    <td className="p-4 text-sm">{note.uploaderName}</td>
                                                    <td className="p-4 text-right">
                                                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDeleteNote(note._id)}>
                                                            <Trash2 size={14} />
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        )}

                        {/* 4. STATS TAB */}
                        {activeTab === 'stats' && stats && (
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                                        <Users className="h-4 w-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">{stats.totalUsers}</div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">Total Notes</CardTitle>
                                        <FileText className="h-4 w-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">{stats.totalNotes}</div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">Active Reports</CardTitle>
                                        <ShieldAlert className="h-4 w-4 text-destructive" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold text-destructive">{stats.totalReports}</div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">Top Subject</CardTitle>
                                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold text-primary truncate">{stats.mostReportedSubject}</div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
