"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, ArrowLeft, FileText, Lock, Copy, Folder } from "lucide-react";

interface Note {
    _id: string;
    title: string;
    content: string;
    isSecret: boolean;
    groupId?: string;
}

interface NoteGroup {
    _id: string;
    name: string;
    isSecret: boolean;
}

interface UserDetails {
    _id: string;
    email: string;
    name?: string;
    role: string;
}

export default function UserNotesPage() {
    const params = useParams();
    const router = useRouter();
    const userId = params.userId as string;

    const [user, setUser] = useState<UserDetails | null>(null);
    const [notes, setNotes] = useState<Note[]>([]);
    const [groups, setGroups] = useState<NoteGroup[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedNote, setSelectedNote] = useState<Note | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (userId) {
            fetchUserDetails();
        }
    }, [userId]);

    const fetchUserDetails = async () => {
        try {
            const [userRes, notesRes, groupsRes] = await Promise.all([
                fetch(`http://localhost:8000/api/admin/users/${userId}`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` },
                }),
                fetch(`http://localhost:8000/api/admin/users/${userId}/notes`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` },
                }),
                fetch(`http://localhost:8000/api/admin/users/${userId}/groups`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` },
                }),
            ]);

            const userData = await userRes.json();
            const notesData = await notesRes.json();
            const groupsData = await groupsRes.json();

            setUser(userData);
            setNotes(notesData);
            setGroups(groupsData);
        } catch (error) {
            console.error('Error fetching user details:', error);
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (loading) {
        return (
            <div className="p-8 flex items-center justify-center min-h-screen">
                <Loader2 className="w-12 h-12 animate-spin text-purple-500" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="p-8">
                <p className="text-gray-400">User not found</p>
            </div>
        );
    }

    const regularNotes = notes.filter(n => !n.isSecret);
    const secretNotes = notes.filter(n => n.isSecret);

    return (
        <div className="p-8 selection:bg-purple-500/30">
            <div className="max-w-6xl mx-auto space-y-8">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => router.back()}
                        className="hover:bg-white/10"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <div>
                        <h1 className="text-4xl font-bold tracking-tighter">{user.name || 'User Notes'}</h1>
                        <p className="text-gray-400 mt-2">{user.email}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="bg-white/5 border-white/10 backdrop-blur-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-400">Total Notes</CardTitle>
                            <FileText className="w-4 h-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold tracking-tighter text-white">{regularNotes.length}</div>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/5 border-white/10 backdrop-blur-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-400">Secret Notes</CardTitle>
                            <Lock className="w-4 h-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold tracking-tighter text-white">{secretNotes.length}</div>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/5 border-white/10 backdrop-blur-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-400">Folders</CardTitle>
                            <Folder className="w-4 h-4 text-purple-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold tracking-tighter text-white">{groups.length}</div>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/5 border-white/10 backdrop-blur-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-400">Role</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold tracking-tighter uppercase text-white">{user.role}</div>
                        </CardContent>
                    </Card>
                </div>

                <Tabs defaultValue="notes" className="w-full">
                    <TabsList className="bg-white/5 border border-white/10 mb-6">
                        <TabsTrigger value="notes" className="data-[state=active]:bg-white/90 text-white hover:bg-white/90">
                            <FileText className="w-4 h-4 mr-2 text-blue-600" />
                            Notes ({regularNotes.length})
                        </TabsTrigger>
                        <TabsTrigger value="secret" className="data-[state=active]:bg-white/90 text-white hover:bg-white/90">
                            <Lock className="w-4 h-4 mr-2 text-red-500" />
                            Secret Notes ({secretNotes.length})
                        </TabsTrigger>
                        <TabsTrigger value="folders" className="data-[state=active]:bg-white/90 text-white hover:bg-white/90">
                            <Folder className="w-4 h-4 mr-2 text-violet-500" />
                            Folders ({groups.length})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="notes" className="space-y-4">
                        {regularNotes.length === 0 ? (
                            <Card className="bg-white/5 border-white/10 p-8 text-center">
                                <p className="text-gray-400">No regular notes found</p>
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-1">
                                    <ScrollArea className="h-96 border border-white/10 rounded-lg p-4">
                                        <div className="space-y-2">
                                            {regularNotes.map((note) => (
                                                <div
                                                    key={note._id}
                                                    onClick={() => setSelectedNote(note)}
                                                    className={`p-3 rounded-lg cursor-pointer transition-all ${
                                                        selectedNote?._id === note._id
                                                            ? 'bg-purple-500/20 border border-purple-500/30'
                                                            : 'bg-white/5 border border-white/10 hover:bg-white/10'
                                                    }`}
                                                >
                                                    <p className="text-sm font-medium text-white truncate">{note.title}</p>
                                                    <p className="text-xs text-gray-400 truncate mt-1">{note.content.substring(0, 50)}...</p>
                                                </div>
                                            ))}
                                        </div>
                                    </ScrollArea>
                                </div>

                                <div className="lg:col-span-2">
                                    {selectedNote ? (
                                        <Card className="bg-white/5 border-white/10 h-96 flex flex-col">
                                            <CardHeader>
                                                <div className="flex justify-between items-start">
                                                    <CardTitle className="text-white">{selectedNote.title}</CardTitle>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => copyToClipboard(selectedNote.content)}
                                                        className="hover:bg-purple-500/20 hover:text-purple-400"
                                                    >
                                                        <Copy className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </CardHeader>
                                            <CardContent className="flex-1 overflow-y-auto">
                                                <p className="text-gray-300 whitespace-pre-wrap">{selectedNote.content}</p>
                                            </CardContent>
                                            {copied && (
                                                <div className="px-6 py-2 bg-green-500/20 border-t border-white/10 text-green-400 text-sm">
                                                    ✓ Copied to clipboard
                                                </div>
                                            )}
                                        </Card>
                                    ) : (
                                        <Card className="bg-white/5 border-white/10 h-96 flex items-center justify-center text-gray-400">
                                            Select a note to view
                                        </Card>
                                    )}
                                </div>
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="secret" className="space-y-4">
                        {secretNotes.length === 0 ? (
                            <Card className="bg-white/5 border-white/10 p-8 text-center">
                                <p className="text-gray-400">No secret notes found</p>
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-1">
                                    <ScrollArea className="h-96 border border-red-500/20 rounded-lg p-4">
                                        <div className="space-y-2">
                                            {secretNotes.map((note) => (
                                                <div
                                                    key={note._id}
                                                    onClick={() => setSelectedNote(note)}
                                                    className={`p-3 rounded-lg cursor-pointer transition-all ${
                                                        selectedNote?._id === note._id
                                                            ? 'bg-red-500/20 border border-red-500/30'
                                                            : 'bg-red-500/5 border border-red-500/20 hover:bg-red-500/10'
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <Lock className="w-3 h-3 text-red-500 flex-shrink-0" />
                                                        <p className="text-sm font-medium text-red-400 truncate">{note.title}</p>
                                                    </div>
                                                    <p className="text-xs text-red-300/60 truncate mt-1">{note.content.substring(0, 50)}...</p>
                                                </div>
                                            ))}
                                        </div>
                                    </ScrollArea>
                                </div>

                                <div className="lg:col-span-2">
                                    {selectedNote ? (
                                        <Card className="bg-red-500/5 border-red-500/20 h-96 flex flex-col">
                                            <CardHeader>
                                                <div className="flex justify-between items-start">
                                                    <div className="flex items-center gap-2">
                                                        <Lock className="w-4 h-4 text-red-500" />
                                                        <CardTitle className="text-red-500">{selectedNote.title}</CardTitle>
                                                    </div>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => copyToClipboard(selectedNote.content)}
                                                        className="hover:bg-red-500/20 hover:text-red-400"
                                                    >
                                                        <Copy className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </CardHeader>
                                            <CardContent className="flex-1 overflow-y-auto">
                                                <p className="text-red-300 whitespace-pre-wrap">{selectedNote.content}</p>
                                            </CardContent>
                                            {copied && (
                                                <div className="px-6 py-2 bg-green-500/20 border-t border-red-500/20 text-green-400 text-sm">
                                                    ✓ Copied to clipboard
                                                </div>
                                            )}
                                        </Card>
                                    ) : (
                                        <Card className="bg-red-500/5 border-red-500/20 h-96 flex items-center justify-center text-red-400/60">
                                            Select a secret note to view
                                        </Card>
                                    )}
                                </div>
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="folders" className="space-y-4">
                        {groups.length === 0 ? (
                            <Card className="bg-white/5 border-white/10 p-8 text-center">
                                <p className="text-gray-400">No folders found</p>
                            </Card>
                        ) : (
                            <ScrollArea className="h-96 border border-white/10 rounded-lg p-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {groups.map((group) => (
                                        <Card
                                            key={group._id}
                                            className={`${
                                                group.isSecret
                                                    ? 'bg-red-500/5 border-red-500/20'
                                                    : 'bg-white/5 border-white/10'
                                            }`}
                                        >
                                            <CardHeader>
                                                <div className="flex items-center gap-2">
                                                    {group.isSecret ? (
                                                        <Lock className="w-4 h-4 text-red-500" />
                                                    ) : (
                                                        <Folder className="w-4 h-4 text-purple-500" />
                                                    )}
                                                    <CardTitle
                                                        className={`text-sm ${
                                                            group.isSecret ? 'text-red-500' : 'text-white'
                                                        }`}
                                                    >
                                                        {group.name}
                                                    </CardTitle>
                                                </div>
                                            </CardHeader>
                                        </Card>
                                    ))}
                                </div>
                            </ScrollArea>
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
