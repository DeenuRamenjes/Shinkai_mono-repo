"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth, googleProvider } from '@/lib/firebase';
import { signInWithPopup } from 'firebase/auth';
import { Button } from "@/components/ui/button";
import SpotlightCard from "@/components/ui/spotlight-card";
import { Loader2 } from "lucide-react";

export default function AdminLogin() {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleGoogleLogin = async () => {
        setLoading(true);
        setError('');
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const token = await result.user.getIdToken();

            const response = await fetch('http://localhost:8000/api/auth/verify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
            });

            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('adminToken', token);
                if (data.user.role === 'owner' || data.user.role === 'admin') {
                    router.push('/admin');
                } else {
                    setError('Access Denied: You do not have admin privileges.');
                    await auth.signOut();
                }
            } else {
                setError(data.message || 'Login failed');
            }
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Connection error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#030303] selection:bg-purple-500/30">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,50,255,0.1),transparent_50%)]" />

            <SpotlightCard className="w-full max-w-md backdrop-blur-xl border-white/10 z-10">
                <div className="text-center space-y-2 mb-8">
                    <h1 className="text-4xl font-bold tracking-tighter text-white">Shinkai</h1>
                    <p className="text-gray-400 text-sm">Owner & Administrative Gateway</p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-lg mb-6 text-sm text-center animate-in fade-in zoom-in duration-300">
                        {error}
                    </div>
                )}

                <Button
                    variant="outline"
                    size="lg"
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    className="w-full bg-white/5 hover:bg-white/10 text-white border-white/10 h-14 text-md font-medium transition-all group"
                >
                    {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
                    ) : (
                        <>
                            <svg className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                                <path
                                    fill="currentColor"
                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                />
                                <path
                                    fill="currentColor"
                                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                />
                                <path
                                    fill="currentColor"
                                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                                />
                                <path
                                    fill="currentColor"
                                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 12-4.53z"
                                />
                            </svg>
                            Continue with Google
                        </>
                    )}
                </Button>

                <p className="mt-8 text-center text-xs text-gray-500 font-mono tracking-widest uppercase">
                    Authorized Access Only
                </p>
            </SpotlightCard>
        </div>
    );
}
