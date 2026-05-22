"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TagCombobox } from "@/components/tag-combobox";
import type { Tag } from "@/lib/tags";

export function ExploreSearch({ tags }: { tags: Tag[] }) {
  const [tag, setTag] = useState<Tag | null>(null);
  const router = useRouter();
  const [pending, start] = useTransition();

  const go = (t: Tag) => {
    start(() => router.push(`/timeline/${t.value}`));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tag) go(tag);
  };

  const hotTags = tags.filter((t) => t.rank === 1).slice(0, 6);

  return (
    <div>
      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
        <TagCombobox
          tags={tags}
          value={tag}
          onChange={(t) => {
            setTag(t);
            if (t) go(t);
          }}
          placeholder="Search the daily.dev tag library — try ‘AI agents’, ‘Rust’, ‘MCP’…"
          autoFocus
        />
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={pending || !tag}
          className="px-6 text-base font-semibold"
        >
          {pending ? "Loading…" : "Explore"} <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-ink-dim">
          <Flame className="h-3 w-3 text-accent-amber" /> Hot tags
        </span>
        {hotTags.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => go(t)}
            className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-ink-muted hover:text-ink hover:border-white/25 hover:bg-white/[0.06] transition"
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
