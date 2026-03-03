"use client";

import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Download, Database, FileJson, ShieldAlert } from "lucide-react";
import SpotlightCard from "@/components/ui/spotlight-card";

interface BackupInspectorProps {
    userId: string;
    onClose: () => void;
}

export default function BackupInspector({ userId, onClose }: BackupInspectorProps) {
    const [selectedBackup, setSelectedBackup] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const inspectBackup = async (version: string = '1') => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:8000/api/admin/users/${userId}/backup/${version}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
                },
            });
            const data = await response.json();
            setSelectedBackup(data);
        } catch (error) {
            console.error('Error inspecting backup:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-4xl bg-[#0a0a0a] border-white/10 text-white rounded-2xl overflow-hidden p-0">
                <DialogHeader className="p-6 border-b border-white/10 bg-white/5">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                            <Database className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                            <DialogTitle className="text-2xl font-bold tracking-tight">Cloud Inspector</DialogTitle>
                            <DialogDescription className="text-gray-400 font-mono text-xs">
                                NODE_UID: {userId}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="p-8 max-h-[60vh] overflow-y-auto">
                    {!selectedBackup ? (
                        <div className="flex flex-col items-center justify-center py-12 space-y-6">
                            <div className="p-6 rounded-full bg-white/5 border border-white/10">
                                <FileJson className="w-12 h-12 text-gray-600" />
                            </div>
                            <div className="text-center">
                                <h3 className="text-lg font-medium">Ready to query R2</h3>
                                <p className="text-gray-500 text-sm max-w-xs mx-auto">
                                    Fetch the latest JSON snapshot from Cloudflare R2 object storage for inspection.
                                </p>
                            </div>
                            <Button
                                onClick={() => inspectBackup()}
                                disabled={loading}
                                className="bg-purple-600 hover:bg-purple-700 px-8"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Request Data (v1)"}
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="grid grid-cols-2 gap-4">
                                <SpotlightCard className="p-4 bg-white/5 border-white/10">
                                    <h4 className="text-xs font-mono uppercase tracking-widest text-gray-500 mb-1">Notes Count</h4>
                                    <p className="text-2xl font-bold">{selectedBackup.notes?.length || 0}</p>
                                </SpotlightCard>
                                <SpotlightCard className="p-4 bg-white/5 border-white/10">
                                    <h4 className="text-xs font-mono uppercase tracking-widest text-gray-500 mb-1">Vault Status</h4>
                                    <div className="flex items-center gap-2">
                                        <p className="text-2xl font-bold text-red-500">{selectedBackup.vault?.length || 0}</p>
                                        <ShieldAlert className="w-4 h-4 text-red-900" />
                                    </div>
                                </SpotlightCard>
                            </div>

                            <div className="bg-black/50 border border-white/5 rounded-xl p-4 overflow-hidden">
                                <h4 className="text-xs font-mono uppercase tracking-widest text-gray-600 mb-3 ml-1">Raw JSON Payload</h4>
                                <div className="bg-[#050505] rounded-lg p-6 border border-white/5 overflow-auto max-h-80 custom-scrollbar">
                                    <pre className="text-purple-400/80 font-mono text-xs leading-relaxed">
                                        {JSON.stringify(selectedBackup, null, 2)}
                                    </pre>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-white/10 bg-white/5 flex justify-between items-center">
                    <p className="text-xs text-gray-500 italic">
                        Access to user-specific R2 keys is unrestricted for admin-level nodes.
                    </p>
                    <div className="flex gap-3">
                        <Button variant="outline" onClick={onClose} className="border-white/10 hover:bg-white/5">
                            Escort Out
                        </Button>
                        <Button
                            disabled={!selectedBackup}
                            className="bg-green-600 hover:bg-green-700 gap-2"
                            onClick={() => {
                                const blob = new Blob([JSON.stringify(selectedBackup)], { type: 'application/json' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `shinkai_node_${userId}.json`;
                                a.click();
                            }}
                        >
                            <Download className="w-4 h-4" />
                            Mirror Locally
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
