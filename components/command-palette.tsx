"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Compass, Clock, GitCompare, Sparkles, Hash } from "lucide-react";
import type { Tag } from "@/lib/tags";

type Ctx = { open: () => void; close: () => void; isOpen: boolean };
const CommandPaletteContext = React.createContext<Ctx>({
  open: () => {},
  close: () => {},
  isOpen: false,
});

export function useCommandPalette() {
  return React.useContext(CommandPaletteContext);
}

const CATEGORY_LABEL: Record<Tag["category"], string> = {
  ai: "AI & agents",
  frameworks: "Frameworks",
  languages: "Languages",
  platforms: "Platforms",
  tools: "Tools",
  concepts: "Concepts",
};
const CATEGORY_ORDER: Tag["category"][] = ["ai", "frameworks", "languages", "platforms", "tools", "concepts"];

export function CommandPaletteProvider({
  tags,
  children,
}: {
  tags: Tag[];
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const router = useRouter();

  const open = React.useCallback(() => setIsOpen(true), []);
  const close = React.useCallback(() => setIsOpen(false), []);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((v) => !v);
      }
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = React.useCallback(
    (href: string) => {
      setIsOpen(false);
      router.push(href);
    },
    [router],
  );

  const grouped = React.useMemo(() => {
    const map = new Map<Tag["category"], Tag[]>();
    for (const t of tags) {
      const list = map.get(t.category) ?? [];
      list.push(t);
      map.set(t.category, list);
    }
    return CATEGORY_ORDER
      .filter((c) => map.has(c))
      .map((c) => ({ category: c, items: map.get(c)! }));
  }, [tags]);

  return (
    <CommandPaletteContext.Provider value={{ open, close, isOpen }}>
      {children}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4"
            onClick={close}
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md" />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl rounded-2xl border border-white/10 bg-bg-elev shadow-2xl shadow-black/50 ring-glow"
            >
              <Command className="overflow-hidden rounded-2xl" loop>
                <div className="flex items-center gap-3 border-b border-white/[0.06] px-4">
                  <Search className="h-4 w-4 text-ink-dim" />
                  <Command.Input
                    autoFocus
                    placeholder="Search daily.dev tags, years, modes…"
                    className="flex h-12 w-full bg-transparent text-sm text-ink placeholder:text-ink-dim outline-none"
                  />
                  <kbd className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] font-mono text-ink-dim">ESC</kbd>
                </div>

                <Command.List className="max-h-96 overflow-y-auto p-2">
                  <Command.Empty className="px-4 py-6 text-center text-sm text-ink-dim">
                    Nothing matched. Try "Rust", "React", or "2021".
                  </Command.Empty>

                  <Command.Group heading="Jump to" className="text-[10px] uppercase tracking-widest text-ink-dim px-2 pt-2 pb-1">
                    <PaletteItem icon={<Compass className="h-3.5 w-3.5" />} onSelect={() => go("/explore")}>
                      Explore all topics
                    </PaletteItem>
                    <PaletteItem icon={<GitCompare className="h-3.5 w-3.5" />} onSelect={() => go("/compare")}>
                      Compare two technologies
                    </PaletteItem>
                    <PaletteItem icon={<Clock className="h-3.5 w-3.5" />} onSelect={() => go("/capsule/2021")}>
                      Time capsule
                    </PaletteItem>
                  </Command.Group>

                  {grouped.map(({ category, items }) => (
                    <Command.Group
                      key={category}
                      heading={CATEGORY_LABEL[category]}
                      className="text-[10px] uppercase tracking-widest text-ink-dim px-2 pt-3 pb-1"
                    >
                      {items.map((t) => (
                        <Command.Item
                          key={t.value}
                          value={`${t.value} ${t.label}`}
                          onSelect={() => go(`/timeline/${t.value}`)}
                          className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-muted aria-selected:bg-white/[0.06] aria-selected:text-ink"
                        >
                          <Hash className="h-3.5 w-3.5 text-ink-dim" />
                          {t.label}
                          {t.rank === 1 && (
                            <span className="ml-1 inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 px-1.5 py-0 text-[9px] font-mono uppercase text-accent">
                              <Sparkles className="h-2.5 w-2.5" /> hot
                            </span>
                          )}
                        </Command.Item>
                      ))}
                    </Command.Group>
                  ))}

                  <Command.Group heading="Years" className="text-[10px] uppercase tracking-widest text-ink-dim px-2 pt-3 pb-1">
                    {[2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025].map((y) => (
                      <Command.Item
                        key={y}
                        value={`${y}`}
                        onSelect={() => go(`/capsule/${y}`)}
                        className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-muted aria-selected:bg-white/[0.06] aria-selected:text-ink"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-ink-dim" />
                        Web development in {y}
                      </Command.Item>
                    ))}
                  </Command.Group>
                </Command.List>
              </Command>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </CommandPaletteContext.Provider>
  );
}

function PaletteItem({
  icon,
  children,
  onSelect,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-muted aria-selected:bg-white/[0.06] aria-selected:text-ink"
    >
      <span className="text-ink-dim">{icon}</span>
      {children}
    </Command.Item>
  );
}
