"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Users, FileText, Settings, BarChart3 } from 'lucide-react';

export default function AdminSidebar() {
    const pathname = usePathname();

    const menuItems = [
        {
            label: 'Users',
            href: '/admin',
            icon: Users,
        },
        {
            label: 'Notes',
            href: '/admin/notes',
            icon: FileText,
        },
        {
            label: 'Analytics',
            href: '/admin/analytics',
            icon: BarChart3,
        },
        {
            label: 'Settings',
            href: '/admin/settings',
            icon: Settings,
        },
    ];

    return (
        <aside className="w-64 min-h-screen bg-white/5 border-r border-white/10 p-6 sticky top-0">
            <div className="mb-12">
                <h1 className="text-2xl font-bold text-white tracking-tighter">Admin</h1>
                <p className="text-xs text-gray-500 mt-1">Control Panel</p>
            </div>

            <nav className="space-y-2">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/admin');
                    
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                                isActive
                                    ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                        >
                            <Icon className="w-4 h-4" />
                            <span className="text-sm font-medium">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-12 pt-6 border-t border-white/10">
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-4">Quick Links</p>
                <div className="space-y-2">
                    <a href="/" className="text-xs text-gray-400 hover:text-white transition block px-4 py-2 rounded hover:bg-white/5">
                        Back to Dashboard
                    </a>
                    <a href="/logout" className="text-xs text-red-400 hover:text-red-300 transition block px-4 py-2 rounded hover:bg-red-500/10">
                        Logout
                    </a>
                </div>
            </div>
        </aside>
    );
}
