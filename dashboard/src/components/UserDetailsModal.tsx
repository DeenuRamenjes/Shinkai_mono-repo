"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Lock, FileText, Trash2, Copy } from "lucide-react";

interface Note {
  _id: string;
  title: string;
  content: string;
  isSecret: boolean;
  isPinned: boolean;
  tags?: string[];
  color?: string;
  group?: string;
  createdAt: string;
  updatedAt: string;
}

interface NoteGroup {
  _id: string;
  name: string;
  color: string;
  isSecret: boolean;
  createdAt: string;
}

interface User {
  _id: string;
  email: string;
  name?: string;
  role: string;
  createdAt: string;
  lastLogin: string;
}

interface UserDetailsModalProps {
  userId: string;
  onClose: () => void;
}

export default function UserDetailsModal({ userId, onClose }: UserDetailsModalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [groups, setGroups] = useState<NoteGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchUserDetails();
  }, [userId]);

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("adminToken");

      // Fetch user details
      const userRes = await fetch(
        `http://localhost:8000/api/admin/users/${userId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const userData = await userRes.json();
      setUser(userData);

      // Fetch user's notes
      const notesRes = await fetch(
        `http://localhost:8000/api/admin/users/${userId}/notes`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const notesData = await notesRes.json();
      setNotes(notesData || []);

      // Fetch user's groups
      const groupsRes = await fetch(
        `http://localhost:8000/api/admin/users/${userId}/groups`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const groupsData = await groupsRes.json();
      setGroups(groupsData || []);
    } catch (error) {
      console.error("Error fetching user details:", error);
    } finally {
      setLoading(false);
    }
  };

  const normalNotes = notes.filter((n) => !n.isSecret);
  const secretNotes = notes.filter((n) => n.isSecret);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getNoteGroup = (groupId?: string) => {
    if (!groupId) return null;
    return groups.find((g) => g._id === groupId);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] bg-[#030303] border-white/10 text-white overflow-y-auto">
        <DialogHeader className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-lg bg-linear-to-br from-purple-500/20 to-blue-500/20 border border-white/10 flex items-center justify-center text-2xl font-bold text-purple-300">
              {user?.email?.[0].toUpperCase()}
            </div>
            <div className="flex-1">
              <DialogTitle className="text-2xl">{user?.name || "User Profile"}</DialogTitle>
              <DialogDescription className="text-gray-400 mt-2">
                <div className="space-y-1 mt-2">
                  <p className="text-sm font-mono text-purple-400">{user?.email}</p>
                  <p className="text-xs text-gray-500">
                    Joined: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Unknown"}
                  </p>
                </div>
              </DialogDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="border-white/10 bg-white/5">
                {user?.role.toUpperCase()}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
          </div>
        ) : (
          <Tabs defaultValue="normal" className="w-full">
            <TabsList className="bg-white/5 border border-white/10 w-full">
              <TabsTrigger value="normal" className="flex-1 data-[state=active]:bg-white/10">
                <FileText className="w-4 h-4 mr-2" />
                Notes ({normalNotes.length})
              </TabsTrigger>
              <TabsTrigger value="secret" className="flex-1 data-[state=active]:bg-white/10">
                <Lock className="w-4 h-4 mr-2" />
                Secret Notes ({secretNotes.length})
              </TabsTrigger>
              <TabsTrigger value="groups" className="flex-1 data-[state=active]:bg-white/10">
                Folders ({groups.length})
              </TabsTrigger>
            </TabsList>

            {/* Normal Notes Tab */}
            <TabsContent value="normal" className="space-y-4">
              {normalNotes.length === 0 ? (
                <Card className="bg-white/5 border-white/10 border-dashed h-32 flex items-center justify-center">
                  <p className="text-gray-500 text-sm">No regular notes found</p>
                </Card>
              ) : (
                <ScrollArea className="h-96 pr-4">
                  <div className="space-y-3">
                    {normalNotes.map((note) => (
                      <Card
                        key={note._id}
                        className="bg-white/5 border-white/10 hover:bg-white/10 cursor-pointer transition-colors"
                        onClick={() => setSelectedNote(note)}
                      >
                        <CardContent className="pt-6">
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-semibold text-white flex-1 line-clamp-1">
                                {note.title || "Untitled"}
                              </h3>
                              {note.isPinned && (
                                <Badge variant="outline" className="border-white/10 bg-yellow-500/10 text-yellow-400 text-xs">
                                  Pinned
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-400 line-clamp-2">{note.content}</p>
                            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-white/5">
                              <span className="text-xs text-gray-500">
                                {new Date(note.createdAt).toLocaleDateString()}
                              </span>
                              {getNoteGroup(note.group)?.name && (
                                <Badge variant="outline" className="text-xs border-white/10 bg-white/5">
                                  📁 {getNoteGroup(note.group)?.name}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>

            {/* Secret Notes Tab */}
            <TabsContent value="secret" className="space-y-4">
              {secretNotes.length === 0 ? (
                <Card className="bg-white/5 border-white/10 border-dashed h-32 flex items-center justify-center">
                  <p className="text-gray-500 text-sm">No secret notes found</p>
                </Card>
              ) : (
                <ScrollArea className="h-96 pr-4">
                  <div className="space-y-3">
                    {secretNotes.map((note) => (
                      <Card
                        key={note._id}
                        className="bg-red-500/5 border-red-500/20 hover:bg-red-500/10 cursor-pointer transition-colors"
                        onClick={() => setSelectedNote(note)}
                      >
                        <CardContent className="pt-6">
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2 flex-1">
                                <Lock className="w-4 h-4 text-red-500 flex-shrink-0" />
                                <h3 className="font-semibold text-white flex-1 line-clamp-1">
                                  {note.title || "Untitled"}
                                </h3>
                              </div>
                              {note.isPinned && (
                                <Badge variant="outline" className="border-red-500/20 bg-red-500/10 text-red-400 text-xs">
                                  Pinned
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-400 line-clamp-2">{note.content}</p>
                            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-red-500/10">
                              <span className="text-xs text-gray-500">
                                {new Date(note.createdAt).toLocaleDateString()}
                              </span>
                              {getNoteGroup(note.group)?.name && (
                                <Badge variant="outline" className="text-xs border-red-500/20 bg-red-500/5">
                                  🔒 {getNoteGroup(note.group)?.name}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>

            {/* Groups Tab */}
            <TabsContent value="groups" className="space-y-4">
              {groups.length === 0 ? (
                <Card className="bg-white/5 border-white/10 border-dashed h-32 flex items-center justify-center">
                  <p className="text-gray-500 text-sm">No folders found</p>
                </Card>
              ) : (
                <ScrollArea className="h-96 pr-4">
                  <div className="space-y-3">
                    {groups.map((group) => {
                      const groupNoteCount = notes.filter((n) => n.group === group._id).length;
                      return (
                        <Card
                          key={group._id}
                          className={`
                          ${group.isSecret ? "bg-red-500/5 border-red-500/20 hover:bg-red-500/10" : "bg-white/5 border-white/10 hover:bg-white/10"}
                          transition-colors
                        `}
                        >
                          <CardContent className="pt-6">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-3 flex-1">
                                {group.isSecret && (
                                  <Lock className="w-4 h-4 text-red-500 shrink-0" />
                                )}
                                <div className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: group.color }} />
                                <div className="flex-1">
                                  <h3 className="font-semibold text-white">{group.name}</h3>
                                  <p className="text-xs text-gray-500">{groupNoteCount} note(s)</p>
                                </div>
                              </div>
                              {group.isSecret && (
                                <Badge className="bg-red-500/10 text-red-400 border-red-500/20 text-xs">
                                  SECRET
                                </Badge>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>
          </Tabs>
        )}

        {/* Note Detail Viewer */}
        {selectedNote && (
          <div className="mt-6 p-4 bg-white/5 border border-white/10 rounded-lg space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">{selectedNote.title}</h3>
                <div className="flex gap-2 mt-2">
                  {selectedNote.isSecret && (
                    <Badge className="bg-red-500/10 text-red-400 border-red-500/20">
                      <Lock className="w-3 h-3 mr-1" /> Secret
                    </Badge>
                  )}
                  {selectedNote.isPinned && (
                    <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20">
                      Pinned
                    </Badge>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => copyToClipboard(selectedNote.content)}
                className="hover:bg-white/10"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <div className="bg-black/20 rounded p-3 border border-white/5 max-h-48 overflow-y-auto font-mono text-sm text-gray-300 whitespace-pre-wrap">
              {selectedNote.content}
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Updated: {new Date(selectedNote.updatedAt).toLocaleString()}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedNote(null)}
                className="text-gray-400 hover:text-gray-200"
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
