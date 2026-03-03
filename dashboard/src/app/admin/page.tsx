"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import SpotlightCard from "@/components/ui/spotlight-card";
import { Loader2, Users, HardDrive, ShieldCheck, Trash2, Eye } from "lucide-react";

interface User {
    _id: string;
    email: string;
    role: string;
    name?: string;
    status: string;
    lastLogin: string;
    createdAt: string;
}

export default function AdminPage() {
    const router = useRouter();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await fetch('http://localhost:8000/api/admin/users', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
                },
            });
            const data = await response.json();
            setUsers(data);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 selection:bg-purple-500/30">
            <div className="max-w-6xl mx-auto space-y-8">
                <header className="mb-12">
                    <h1 className="text-4xl font-bold tracking-tighter">Users Directory</h1>
                    <p className="text-gray-400 mt-2">Manage and monitor all user accounts</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="bg-white/5 border-white/10 backdrop-blur-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-100">Total Users</CardTitle>
                            <Users className="w-4 h-4 text-purple-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl text-white font-bold tracking-tighter">{users.length}</div>
                        </CardContent>
                    </Card>
                    <Card className="bg-white/5 border-white/10 backdrop-blur-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-100">Active Nodes</CardTitle>
                            <HardDrive className="w-4 h-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl text-white font-bold tracking-tighter">03</div>
                        </CardContent>
                    </Card>
                    <Card className="bg-white/5 border-white/10 backdrop-blur-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-100">System Status</CardTitle>
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl text-white font-bold tracking-tighter">Nominal</div>
                        </CardContent>
                    </Card>
                </div>

                <SpotlightCard className="p-0 border-white/10 overflow-hidden">
                    <Table>
                        <TableHeader className="bg-white/5">
                            <TableRow className="border-white/10 hover:bg-transparent">
                                <TableHead className="text-gray-400">Profile</TableHead>
                                <TableHead className="text-gray-400">Access Level</TableHead>
                                <TableHead className="text-gray-400">Last Pulse</TableHead>
                                <TableHead className="text-gray-400 text-right">Operations</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-48 text-center border-white/10">
                                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-purple-500" />
                                        <p className="mt-4 text-gray-500 font-mono text-xs uppercase">Initializing Registry...</p>
                                    </TableCell>
                                </TableRow>
                            ) : users.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-48 text-center border-white/10 text-gray-500">
                                        No active sectors found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                users.map((user) => (
                                    <TableRow key={user._id} className="border-white/10 hover:bg-white/5 transition-colors group">
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-linear-to-br from-purple-500/20 to-blue-500/20 border border-white/10 flex items-center justify-center text-xs font-bold text-purple-300">
                                                    {user.email?.[0].toUpperCase()}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-white">{user.name || 'Anonymous'}</span>
                                                    <span className="text-xs text-gray-500 font-mono">{user.email}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={`px-2 py-0 border-white/10 ${user.role === 'owner' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}
                                            >
                                                {user.role.toUpperCase()}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-gray-400 text-sm">
                                            {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'NEVER'}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => router.push(`/admin/notes/${user._id}`)}
                                                    className="hover:bg-purple-500/20 hover:text-purple-400"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="hover:bg-red-500/20 hover:text-red-400"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </SpotlightCard>
            </div>
        </div>
    );
}
