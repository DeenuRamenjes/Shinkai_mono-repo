"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
    const [mounted, setMounted] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setMounted(false);
            setTimeout(onComplete, 500); // Wait for exit animation
        }, 2500);
        return () => clearTimeout(timer);
    }, [onComplete]);

    return (
        <AnimatePresence>
            {mounted && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
                    transition={{ duration: 0.8, ease: "easeInOut" }}
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020202] text-white"
                >
                    <div className="relative">
                        {/* Background Glow */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: [0, 0.4, 0.2], scale: [0.8, 1.2, 1] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute inset-0 bg-purple-600/20 blur-[100px] rounded-full"
                        />

                        <div className="relative flex flex-col items-center">
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ duration: 0.8, ease: "easeOut" }}
                                className="mb-4"
                            >
                                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 flex items-center justify-center p-3 shadow-2xl">
                                    <div className="h-full w-full rounded-lg bg-white" />
                                </div>
                            </motion.div>

                            <motion.h1
                                initial={{ opacity: 0, letterSpacing: "1em" }}
                                animate={{ opacity: 1, letterSpacing: "0.2em" }}
                                transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
                                className="text-4xl font-black uppercase tracking-[0.2em] text-white"
                            >
                                SHINKAI
                            </motion.h1>

                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: "100px" }}
                                transition={{ duration: 1, delay: 1, ease: "easeInOut" }}
                                className="h-[1px] bg-gradient-to-r from-transparent via-purple-500 to-transparent mt-4"
                            />

                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1.5 }}
                                className="mt-4 text-[10px] font-mono tracking-widest text-gray-500 uppercase"
                            >
                                Initializing Secure Channels
                            </motion.p>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
