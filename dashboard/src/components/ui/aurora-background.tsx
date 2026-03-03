"use client";
import React from "react";

export default function AuroraBackground({
    children,
    className = "",
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={`relative flex flex-col items-center justify-center bg-zinc-950 text-slate-100 transition-bg ${className}`}>
            <div className="absolute inset-0 overflow-hidden">
                <div
                    className={`
            pointer-events-none
            absolute -inset-[10px] opacity-50
            [--white-gradient:linear-gradient(to_bottom,white,transparent)]
            [--aurora:repeating-linear-gradient(100deg,var(--blue-500)_0%,var(--blue-400)_7%,var(--transparent)_10%,var(--transparent)_12%,var(--blue-300)_16%)]
            [background-image:var(--white-gradient),var(--aurora)]
            [background-size:300%,_200%]
            [background-position:50%_50%,50%_50%]
            filter blur-[50px] invert dark:invert-0
            after:content-[""] after:absolute after:inset-0 after:[background-image:var(--white-gradient),var(--aurora)] 
            after:[background-size:200%,_100%] 
            after:animate-aurora after:[background-attachment:fixed]
            mix-blend-difference
          `}
                ></div>
            </div>
            {children}
        </div>
    );
}
