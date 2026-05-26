"use client";

import Link from "next/link";
import { useState } from "react";
import { Command, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCommandPalette } from "./command-palette";
import { ApiKeyButton } from "./api-key-button";
import { cn } from "@/lib/utils";

export function SiteNav() {
  const { open } = useCommandPalette();
  const [hovered, setHovered] = useState<string | null>(null);
  const links: { href: string; label: string; id: string }[] = [
    { href: "/explore", label: "Explore", id: "explore" },
    { href: "/compare", label: "Compare", id: "compare" },
    { href: "/capsule/2021", label: "Time Capsule", id: "capsule" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="absolute inset-0 backdrop-blur-xl bg-bg/60 border-b border-white/[0.05]" />
      <div className="relative mx-auto flex h-14 max-w-7xl items-center justify-between px-5">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="relative h-6 w-6">
            <div className="absolute inset-0 rounded-md bg-gradient-to-br from-accent via-accent-cyan to-accent-lime opacity-90 group-hover:opacity-100 transition" />
            <div className="absolute inset-[2px] rounded-[5px] bg-bg flex items-center justify-center">
              <div className="h-1 w-3 rounded-full bg-gradient-to-r from-accent to-accent-cyan" />
            </div>
          </div>
          <span className="text-sm font-semibold tracking-tight">Dev Time Machine</span>
          <span className="hidden sm:inline text-[10px] text-ink-dim font-mono uppercase tracking-widest border border-white/10 rounded px-1.5 py-0.5">beta</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1" onMouseLeave={() => setHovered(null)}>
          {links.map((l) => (
            <Link
              key={l.id}
              href={l.href}
              onMouseEnter={() => setHovered(l.id)}
              className={cn(
                "relative rounded-md px-3 py-1.5 text-xs text-ink-muted hover:text-ink transition-colors",
                hovered === l.id && "text-ink",
              )}
            >
              {hovered === l.id && (
                <span className="absolute inset-0 -z-10 rounded-md bg-white/[0.06]" />
              )}
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ApiKeyButton />
          <button
            onClick={open}
            className="hidden sm:inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs text-ink-dim hover:text-ink hover:border-white/20 transition"
          >
            <Command className="h-3 w-3" />
            <span className="font-mono">K</span>
          </button>
          <Button asChild size="sm" variant="primary">
            <Link href="/explore">
              Start exploring <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
