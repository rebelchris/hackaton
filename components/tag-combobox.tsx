"use client";

import * as React from "react";
import { Command } from "cmdk";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Check, Hash, Sparkles, X } from "lucide-react";
import type { Tag } from "@/lib/tags";
import { cn } from "@/lib/utils";

const CATEGORY_LABEL: Record<Tag["category"], string> = {
  ai: "AI & agents",
  frameworks: "Frameworks",
  languages: "Languages",
  platforms: "Platforms",
  tools: "Tools",
  concepts: "Concepts",
};
const CATEGORY_ORDER: Tag["category"][] = ["ai", "frameworks", "languages", "platforms", "tools", "concepts"];

type Props = {
  tags: Tag[];
  value: Tag | null;
  onChange: (tag: Tag | null) => void;
  placeholder?: string;
  /** input id to allow form labels */
  id?: string;
  /** auto-focus the input on mount */
  autoFocus?: boolean;
};

export function TagCombobox({ tags, value, onChange, placeholder = "Pick a topic…", id, autoFocus }: Props) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Close on outside click.
  React.useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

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

  const display = value ? value.label : query;

  return (
    <div ref={containerRef} className="relative">
      <div
        className={cn(
          "group relative flex items-center gap-2 rounded-xl border bg-bg-card/80 backdrop-blur-xl transition",
          open ? "border-accent/50 shadow-glow" : "border-white/10 hover:border-white/20",
        )}
      >
        <Search className="ml-3 h-4 w-4 shrink-0 text-ink-dim" />
        {value ? (
          <button
            type="button"
            onClick={() => {
              onChange(null);
              setQuery("");
              setOpen(true);
              setTimeout(() => inputRef.current?.focus(), 0);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-sm text-accent hover:bg-accent/15"
          >
            <Hash className="h-3 w-3" />
            {value.label}
            <X className="h-3 w-3 opacity-70" />
          </button>
        ) : null}
        <input
          ref={inputRef}
          id={id}
          autoFocus={autoFocus}
          value={value ? "" : display}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={value ? "" : placeholder}
          className="h-11 flex-1 bg-transparent text-base text-ink placeholder:text-ink-dim outline-none"
        />
        <div className="mr-3 hidden text-[10px] font-mono uppercase tracking-widest text-ink-dim sm:block">
          daily.dev tags
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-xl border border-white/10 bg-bg-elev/95 shadow-2xl shadow-black/50 backdrop-blur-xl"
          >
            <Command
              loop
              filter={(value, search) => {
                if (!search) return 1;
                const v = value.toLowerCase();
                const s = search.toLowerCase();
                if (v.startsWith(s)) return 1;
                if (v.includes(s)) return 0.6;
                return 0;
              }}
            >
              <Command.Input value={query} onValueChange={setQuery} className="hidden" />
              <Command.List className="max-h-80 overflow-y-auto p-2">
                <Command.Empty className="px-4 py-6 text-center text-sm text-ink-dim">
                  No daily.dev tag matched. Try “rust” or “mcp”.
                </Command.Empty>

                {grouped.map(({ category, items }) => (
                  <Command.Group
                    key={category}
                    heading={CATEGORY_LABEL[category]}
                    className="text-[10px] uppercase tracking-widest text-ink-dim px-2 pt-2 pb-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
                  >
                    {items.map((t) => (
                      <Command.Item
                        key={t.value}
                        value={`${t.value} ${t.label}`}
                        onSelect={() => {
                          onChange(t);
                          setQuery("");
                          setOpen(false);
                        }}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm text-ink-muted aria-selected:bg-white/[0.06] aria-selected:text-ink"
                      >
                        <span className="flex items-center gap-2">
                          <Hash className="h-3.5 w-3.5 text-ink-dim" />
                          <span>{t.label}</span>
                          {t.rank === 1 && (
                            <span className="ml-1 inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 px-1.5 py-0 text-[9px] font-mono uppercase text-accent">
                              <Sparkles className="h-2.5 w-2.5" /> hot
                            </span>
                          )}
                        </span>
                        {value?.value === t.value && <Check className="h-3.5 w-3.5 text-accent" />}
                      </Command.Item>
                    ))}
                  </Command.Group>
                ))}
              </Command.List>
            </Command>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
