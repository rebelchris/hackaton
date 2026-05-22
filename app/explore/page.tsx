import Link from "next/link";
import { ArrowRight, Compass, Flame, Sparkles, Hash } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FEATURED_STORIES } from "@/lib/topics";
import { getTopTags } from "@/lib/tags";
import { ExploreSearch } from "./search-client";

export const revalidate = 600;

const CATEGORY_LABELS: Record<string, string> = {
  ai: "AI & agents",
  frameworks: "Frameworks",
  languages: "Languages",
  platforms: "Platforms",
  tools: "Tools",
  concepts: "Concepts",
};

const CATEGORY_HUE: Record<string, string> = {
  ai: "from-violet-500/30 to-fuchsia-500/10",
  frameworks: "from-cyan-400/30 to-sky-400/10",
  languages: "from-orange-500/30 to-amber-400/10",
  platforms: "from-blue-500/30 to-indigo-400/10",
  tools: "from-emerald-400/30 to-teal-400/10",
  concepts: "from-pink-400/30 to-rose-300/10",
};

export default async function ExplorePage() {
  const tags = await getTopTags();

  // Group tags by category for the discovery grid.
  const grouped = new Map<string, typeof tags>();
  for (const t of tags) {
    const list = grouped.get(t.category) ?? [];
    list.push(t);
    grouped.set(t.category, list);
  }

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-14">
      <Badge className="mb-4"><Compass className="h-3 w-3" /> Topic explorer</Badge>
      <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-gradient">
        What story do you want to see?
      </h1>
      <p className="mt-3 max-w-2xl text-ink-muted">
        Inputs are restricted to the daily.dev tag library — that way every story has real data
        behind it. Start typing to filter, or pick from the categories below.
      </p>

      <div className="mt-8">
        <ExploreSearch tags={tags} />
      </div>

      <section className="mt-14">
        <div className="mb-5 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-accent" />
          <h2 className="text-sm uppercase tracking-widest text-ink-muted">Featured stories</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_STORIES.map((s) => {
            const modeLabel =
              s.mode === "compare" ? "Compare" :
              s.mode === "capsule" ? "Capsule" :
              "Timeline";
            const modeClasses =
              s.mode === "compare"
                ? "border-accent-pink/30 bg-accent-pink/10 text-accent-pink"
                : s.mode === "capsule"
                ? "border-accent-amber/30 bg-accent-amber/10 text-accent-amber"
                : "border-accent-cyan/30 bg-accent-cyan/10 text-accent-cyan";
            return (
              <Link
                key={s.title}
                href={s.href}
                className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-bg-card/70 p-5 transition hover:border-white/15 hover:-translate-y-0.5"
              >
                <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br from-accent/15 via-accent-cyan/15 to-transparent blur-2xl opacity-60 transition group-hover:opacity-100" />
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <div className="text-[10px] uppercase tracking-widest text-ink-dim">Story</div>
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider ${modeClasses}`}>
                      {modeLabel}
                    </span>
                  </div>
                  <div className="mt-2 text-lg font-medium leading-snug">{s.title}</div>
                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="text-ink-dim">{s.caption}</span>
                    <ArrowRight className="h-4 w-4 text-ink-dim transition group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-14">
        <div className="mb-5 flex items-center gap-2">
          <Flame className="h-4 w-4 text-accent-amber" />
          <h2 className="text-sm uppercase tracking-widest text-ink-muted">
            Top tags on daily.dev · {tags.length} tracked
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...grouped.entries()].map(([category, items]) => (
            <div
              key={category}
              className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-bg-card/70 p-5 backdrop-blur-xl"
            >
              <div
                className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${CATEGORY_HUE[category] ?? "from-white/10 to-transparent"} blur-2xl`}
              />
              <div className="relative">
                <div className="text-[10px] uppercase tracking-widest text-ink-dim">
                  {CATEGORY_LABELS[category] ?? category}
                </div>
                <div className="mt-1 text-xs text-ink-dim">
                  {items.length} tag{items.length === 1 ? "" : "s"}
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {items.slice(0, 14).map((t) => (
                    <Link
                      key={t.value}
                      href={`/timeline/${t.value}`}
                      className="group inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-ink-muted hover:text-ink hover:border-white/25 transition"
                    >
                      <Hash className="h-3 w-3 text-ink-dim" />
                      {t.label}
                      {t.rank === 1 && (
                        <span className="text-[9px] font-mono uppercase text-accent">★</span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
