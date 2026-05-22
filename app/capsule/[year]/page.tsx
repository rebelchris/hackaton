import Link from "next/link";
import { Clock, ArrowLeft, ArrowRight, Flame, Sparkles } from "lucide-react";
import { mockSearch } from "@/lib/mock";
import { buildTrendSnapshot, scoreSentiment } from "@/lib/analyze";
import { SUGGESTED_TOPICS } from "@/lib/topics";
import { Badge } from "@/components/ui/badge";
import { formatNumber, slugify } from "@/lib/utils";
import { CapsuleIntro } from "./capsule-intro";

export const revalidate = 1800;

const YEAR_THEMES: Record<string, { headline: string; vibe: string; accent: string }> = {
  "2018": { headline: "The hooks revolution", vibe: "React was rewriting itself, Kubernetes graduated, jQuery was already old.", accent: "from-orange-500/20 to-amber-300/10" },
  "2019": { headline: "TypeScript becomes default", vibe: "TS won the type debate, Rust started looking less academic, Vue 3 was on the horizon.", accent: "from-blue-500/20 to-indigo-400/10" },
  "2020": { headline: "Remote-first everything", vibe: "GPT-3 dropped. Devs went home and stayed there. Edge runtimes started mattering.", accent: "from-emerald-400/20 to-teal-400/10" },
  "2021": { headline: "The framework wars", vibe: "Next.js, Remix, Astro. Server components teased. Web3 made noise we mostly ignored.", accent: "from-violet-500/20 to-fuchsia-500/10" },
  "2022": { headline: "ChatGPT changes the prompt", vibe: "RSCs shipped. Bun arrived. ChatGPT broke our brains in November.", accent: "from-pink-400/20 to-rose-300/10" },
  "2023": { headline: "Rewrite it in Rust era", vibe: "GPT-4 set the ceiling. Memory safety went mainstream. K8s fatigue peaked.", accent: "from-amber-400/20 to-orange-300/10" },
  "2024": { headline: "Agents take the wheel", vibe: "AI coding agents went from demo to default. Devin, Cursor, Claude Code. MCP shipped.", accent: "from-cyan-400/20 to-sky-400/10" },
  "2025": { headline: "Vibe coding & MCP", vibe: "Karpathy named the new posture. Every tool became an MCP server. AI fluency = baseline.", accent: "from-fuchsia-500/20 to-pink-400/10" },
};

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  return {
    title: `Web development in ${year} · Dev Time Machine`,
    description: `Step inside ${year} — top technologies, debates, and the vibe of the year.`,
  };
}

export default async function CapsulePage({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  const theme = YEAR_THEMES[year] ?? { headline: `Web development in ${year}`, vibe: `A snapshot of ${year}.`, accent: "from-violet-500/20 to-cyan-400/10" };

  // Pull a handful of major topics by their daily.dev tag slugs.
  const topics: { tag: string; label: string }[] = [
    { tag: "ai", label: "AI" },
    { tag: "react", label: "React" },
    { tag: "typescript", label: "TypeScript" },
    { tag: "rust", label: "Rust" },
    { tag: "kubernetes", label: "Kubernetes" },
    { tag: "nextjs", label: "Next.js" },
    { tag: "go", label: "Go" },
    { tag: "graphql", label: "GraphQL" },
  ];
  // The live daily.dev feed only reaches back a few weeks; capsule is the
  // historical arc, so synthesise full-history data per topic from our model.
  const snaps = topics.map((t) => {
    const articles = mockSearch(t.label, 300);
    const inYear = articles.filter((a) => a.createdAt.startsWith(year));
    return { topic: t.label, articles: inYear, snap: buildTrendSnapshot(t.label, articles) };
  });

  const ranked = [...snaps]
    .map((s) => ({
      ...s,
      count: s.articles.length,
      avgSent: s.articles.length > 0 ? s.articles.reduce((acc, a) => acc + scoreSentiment(a), 0) / s.articles.length : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const top = ranked.slice(0, 6);
  const hottest = top[0];
  const debates = ranked.filter((r) => Math.abs(r.avgSent) > 0.05 && r.count > 2).slice(0, 3);
  const allArticles = ranked.flatMap((r) => r.articles).sort((a, b) => (b.upvotes ?? 0) - (a.upvotes ?? 0)).slice(0, 9);

  return (
    <div className="relative">
      <CapsuleIntro year={year} headline={theme.headline} />

      {/* HERO */}
      <section className={`relative overflow-hidden border-b border-white/[0.05] py-24`}>
        <div className={`absolute inset-0 bg-gradient-to-br ${theme.accent} pointer-events-none`} />
        <div className="absolute inset-0 bg-grid [background-size:48px_48px] opacity-[0.08] pointer-events-none mask-fade-b" />
        <div className="relative mx-auto max-w-7xl px-6">
          <Badge className="mb-5 border-white/15 bg-white/[0.04]"><Clock className="h-3 w-3" /> Time Capsule</Badge>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="font-mono text-7xl sm:text-9xl font-semibold text-gradient leading-none tracking-tighter">
                {year}
              </div>
              <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-gradient">
                {theme.headline}
              </h1>
              <p className="mt-3 max-w-2xl text-ink-muted">{theme.vibe}</p>
            </div>
            <div className="flex items-center gap-2">
              {Number(year) > 2018 && (
                <Link href={`/capsule/${Number(year) - 1}`} className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-ink-muted hover:text-ink hover:border-white/20 inline-flex items-center gap-2">
                  <ArrowLeft className="h-3 w-3" /> {Number(year) - 1}
                </Link>
              )}
              {Number(year) < 2026 && (
                <Link href={`/capsule/${Number(year) + 1}`} className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-ink-muted hover:text-ink hover:border-white/20 inline-flex items-center gap-2">
                  {Number(year) + 1} <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* TOP TECHS */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-6 flex items-center gap-2">
          <Flame className="h-4 w-4 text-accent-amber" />
          <h2 className="text-sm uppercase tracking-widest text-ink-muted">Most discussed in {year}</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {top.map((r, i) => (
            <Link
              key={r.topic}
              href={`/timeline/${slugify(r.topic)}`}
              className="group relative overflow-hidden rounded-xl border border-white/[0.06] bg-bg-card/70 p-4 backdrop-blur-xl transition hover:border-white/15 hover:-translate-y-0.5"
            >
              <div className="text-[10px] font-mono uppercase tracking-widest text-ink-dim">#{String(i + 1).padStart(2, "0")}</div>
              <div className="mt-2 text-lg font-medium">{r.topic}</div>
              <div className="mt-1 text-[11px] text-ink-dim">{formatNumber(r.count)} articles</div>
              <div className={`mt-3 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-mono ${
                r.avgSent > 0.05 ? "border-accent-lime/30 bg-accent-lime/10 text-accent-lime" :
                r.avgSent < -0.05 ? "border-accent-pink/30 bg-accent-pink/10 text-accent-pink" :
                "border-white/10 text-ink-muted"
              }`}>
                {r.avgSent > 0.05 ? "positive" : r.avgSent < -0.05 ? "critical" : "mixed"} · {r.avgSent.toFixed(2)}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* DEBATES */}
      {debates.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-10">
          <div className="mb-6 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent-cyan" />
            <h2 className="text-sm uppercase tracking-widest text-ink-muted">The debates of {year}</h2>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {debates.map((d) => (
              <div key={d.topic} className="rounded-2xl border border-white/[0.06] bg-bg-card/70 p-5">
                <div className="text-xl font-medium">{d.topic}</div>
                <div className="mt-1 text-[11px] text-ink-dim">{formatNumber(d.count)} posts · sentiment {d.avgSent.toFixed(2)}</div>
                <div className="mt-3 text-sm text-ink-muted">
                  {d.avgSent > 0
                    ? `${d.topic} was riding high — writers leaned in with enthusiasm and case studies.`
                    : `${d.topic} took heat — fatigue and critique outpaced advocacy.`}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TOP ARTICLES */}
      {allArticles.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-10">
          <div className="mb-6 flex items-center gap-2">
            <Clock className="h-4 w-4 text-accent" />
            <h2 className="text-sm uppercase tracking-widest text-ink-muted">Most upvoted reads of {year}</h2>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {allArticles.map((a) => (
              <a
                key={a.id}
                href={a.permalink}
                target="_blank"
                rel="noreferrer"
                className="group rounded-xl border border-white/[0.06] bg-bg-card/60 p-4 transition hover:border-white/15"
              >
                <div className="line-clamp-2 text-sm text-ink">{a.title}</div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-ink-dim">
                  <span>{new Date(a.createdAt).toLocaleDateString("en", { month: "short", day: "numeric" })}{a.source?.name ? ` · ${a.source.name}` : ""}</span>
                  <span className="font-mono">▲ {a.upvotes ?? 0}</span>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* JUMP TO YEAR */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="text-[11px] uppercase tracking-widest text-ink-dim mb-4">Jump to a year</div>
        <div className="flex flex-wrap gap-2">
          {[2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026].map((y) => (
            <Link
              key={y}
              href={`/capsule/${y}`}
              className={`rounded-full px-3 py-1.5 text-xs transition ${
                String(y) === year
                  ? "border border-accent/40 bg-accent/10 text-ink"
                  : "border border-white/10 bg-white/[0.03] text-ink-muted hover:text-ink hover:border-white/25"
              }`}
            >
              {y}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

// silence unused import warning for SUGGESTED_TOPICS (kept for future linking)
void SUGGESTED_TOPICS;
