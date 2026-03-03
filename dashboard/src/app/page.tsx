"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import SplashScreen from "@/components/ui/splash-screen";
import AuroraBackground from "@/components/ui/aurora-background";
import SpotlightCard from "@/components/ui/spotlight-card";
import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Shield, Cloud, Lock, ArrowRight } from "lucide-react";

export default function Home() {
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <AuroraBackground className="min-h-screen">
      <main className="relative z-10 w-full max-w-6xl mx-auto px-6 py-20 flex flex-col items-center">
        {/* Navigation */}
        <nav className="w-full flex justify-between items-center mb-32 animate-in fade-in slide-in-from-top-4 duration-1000">
          <div className="flex items-center gap-2 group">
            <div className="h-8 w-8 rounded-lg bg-white flex items-center justify-center group-hover:rotate-12 transition-transform">
              <div className="h-4 w-4 rounded-sm bg-black" />
            </div>
            <span className="font-bold tracking-tighter text-xl">SHINKAI</span>
          </div>
          <Link href="/login">
            <Button variant="ghost" className="text-white hover:bg-white/10 transition-colors">
              Admin Console
            </Button>
          </Link>
        </nav>

        {/* Hero Section */}
        <div className="text-center space-y-8 max-w-3xl mb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 mb-6 px-4 py-1">
              End-to-End Encryption
            </Badge>
            <h1 className="text-6xl md:text-8xl font-bold tracking-tight mb-8">
              Privacy First. <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
                Data Sovereignty.
              </span>
            </h1>
            <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
              Your personal multi-account vault and backup suite. Secure snapshots
              mirrored to Cloudflare R2 with military-grade local encryption.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link href="/login">
              <Button size="lg" className="h-14 px-8 bg-purple-600 text-white hover:bg-purple-700 text-md font-bold group">
                Enter Dashboard
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="h-14 px-8 border-white/20 text-white hover:text-white hover:bg-white/10 bg-transparent text-md">
              Learn Technical Flow
            </Button>
          </motion.div>
        </div>

        {/* Features Preview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mb-32">
          <SpotlightCard className="p-8 group">
            <Shield className="w-10 h-10 text-purple-500 mb-6 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold mb-2">Immutable Vault</h3>
            <p className="text-gray-500 text-sm">
              Local AES-256 encryption ensures even the owner can't read your R2 data.
            </p>
          </SpotlightCard>
          <SpotlightCard className="p-8 group">
            <Cloud className="w-10 h-10 text-blue-500 mb-6 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold mb-2">Hybrid Sync</h3>
            <p className="text-gray-500 text-sm">
              Synchronize settings via R2 metadata while keeping payload on Google Drive.
            </p>
          </SpotlightCard>
          <SpotlightCard className="p-8 group">
            <Lock className="w-10 h-10 text-green-500 mb-6 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold mb-2">Hidden Trigger</h3>
            <p className="text-gray-500 text-sm">
              Biometric plus gesture-based entry into your most sensitive data sectors.
            </p>
          </SpotlightCard>
        </div>

        {/* Bottom Logo Scroll */}
        <div className="w-full pt-12 border-t border-white/5 text-center">
          <p className="text-xs font-mono text-gray-600 tracking-widest uppercase mb-4">Secured by</p>
          <div className="flex flex-wrap justify-center gap-8 opacity-40 grayscale">
            <span className="font-bold text-lg">Firebase Admin</span>
            <span className="font-bold text-lg">Cloudflare R2</span>
            <span className="font-bold text-lg">AES-256</span>
            <span className="font-bold text-lg">Next.js 15</span>
          </div>
        </div>
      </main>
    </AuroraBackground>
  );
}

function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className}`}>
      {children}
    </span>
  );
}
