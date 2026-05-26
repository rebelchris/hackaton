"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, TrendingUp, TrendingDown, Minus, Hash, KeyRound } from "lucide-react";
import { TimelineChart, SentimentLine } from "@/components/timeline-chart";
import { MilestoneCard } from "@/components/milestone-card";
import { InsightPanel } from "@/components/insight-panel";
import { ShareCard } from "@/components/share-card";
import { MoodIndex } from "@/components/mood-index";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApiFetch, useApiKey } from "@/components/api-key-provider";
import { CURATED_TAGS } from "@/lib/tags";
import type { Tag } from "@/lib/tags";
import type { TrendSnapshot } from "@/types";
import { formatNumber, formatPct } from "@/lib/utils";

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; snap: TrendSnapshot };

export function TimelineView({ topic, label }: { topic: string; label: string }) {
  const { apiKey, ready, promptForKey } = useApiKey();
  const apiFetch = useApiFetch();
  const [state, setState] = useState<State>({ kind: "idle" });

  useEffect(() => {
    if (!ready || !apiKey) return;
    let cancelled = false;
    setState({ kind: "loading" });
    apiFetch(`/api/timeline?topic=${encodeURIComponent(topic)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return (await res.json()) as TrendSnapshot;
      })
      .then((snap) => {
        if (!cancelled) setState({ kind: "ready", snap });
      })
      .catch((err) => {
        if (!cancelled) setState({ kind: "error", message: (err as Error).message });
      });
    return () => {
      cancelled = true;
    };
  }, [apiFetch, apiKey, ready, topic]);

  if (!ready || (!apiKey && state.kind === "idle")) {
    return (
      <EmptyState
        title="Connect your daily.dev key"
        body="The timeline loads after you add your API key for this session."
        action={
          <Button onClick={promptForKey} variant="primary" size="sm">
            <KeyRound className="h-3.5 w-3.5" /> Add key
          </Button>
        }
      />
    );
  }

  if (state.kind === "loading" || state.kind === "idle") {
    return <SkeletonState label={label} />;
  }

  if (state.kind === "error") {
    return (
      <EmptyState
        title="We couldn't load this timeline"
        body={state.message}
        action={
          <Button onClick={promptForKey} variant="outline" size="sm">
            Update key
          </Button>
        }
      />
    );
  }

  return <TimelineReady label={label} snap={state.snap} />;
}

function TimelineReady({ label, snap }: { label: string; snap: TrendSnapshot }) {
  const adjacentTags = useMemo(() => {
    const tagByValue = new Map<string, Tag>(CURATED_TAGS.map((t) => [t.value, t]));
    const tagByLabelLower = new Map<string, Tag>(
      CURATED_TAGS.map((t) => [t.label.toLowerCase(), t]),
    );
    return snap.relatedTags
      .map((r) => {
        const norm = r.tag.toLowerCase().replace(/\s+/g, "-");
        const match = tagByValue.get(norm) ?? tagByLabelLower.get(r.tag.toLowerCase());
        return match && match.label !== label ? { tag: match, weight: r.weight } : null;
      })
      .filter((x): x is { tag: Tag; weight: number } => x !== null)
      .slice(0, 10);
  }, [label, snap.relatedTags]);

  const trendIcon =
    snap.acceleration > 0.1 ? (
      <TrendingUp className="h-3.5 w-3.5 text-accent-lime" />
    ) : snap.acceleration < -0.1 ? (
      <TrendingDown className="h-3.5 w-3.5 text-accent-pink" />
    ) : (
      <Minus className="h-3.5 w-3.5 text-ink-muted" />
    );

  return (
    <>
      {/* HEADER */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-xs text-ink-dim">
          <Link href="/explore" className="hover:text-ink">Explore</Link>
          <span>·</span>
          <span>timeline</span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-5xl font-semibold tracking-tight text-gradient">{label}</h1>
            <p className="mt-2 text-ink-muted max-w-2xl">
              {snap.insights[0]?.body ?? `A timeline of how ${label} evolved.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>
              {trendIcon} {formatPct(snap.acceleration, { signed: true })} QoQ
            </Badge>
            <Badge>{formatNumber(snap.total)} articles</Badge>
            <Badge>velocity {snap.velocity.toFixed(1)}/mo</Badge>
          </div>
        </div>
      </div>

      {/* TOP ROW: chart + mood */}
      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-white/[0.06] bg-bg-card/70 p-5 backdrop-blur-xl">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-ink-dim">Article volume</div>
              <div className="mt-1 text-sm text-ink-muted">monthly count, milestones highlighted</div>
            </div>
            <div className="hidden sm:flex items-center gap-3 text-[10px] uppercase tracking-widest text-ink-dim">
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-accent" /> volume</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-accent-pink" /> milestones</span>
            </div>
          </div>
          <TimelineChart volume={snap.volume} milestones={snap.milestones} />
          <div className="mt-2 -mx-1 border-t border-white/[0.05] pt-2">
            <div className="px-1 text-[10px] uppercase tracking-widest text-ink-dim mb-1">Sentiment</div>
            <SentimentLine volume={snap.volume} />
          </div>
        </div>
        <div className="space-y-5">
          <MoodIndex snap={snap} />
          <div className="rounded-2xl border border-white/[0.06] bg-bg-card/70 p-5 backdrop-blur-xl">
            <div className="text-[11px] uppercase tracking-widest text-ink-dim">Adjacent tech</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {adjacentTags.length === 0 && (
                <div className="text-xs text-ink-dim">No adjacent tags matched the daily.dev library.</div>
              )}
              {adjacentTags.map((entry) => (
                <Link
                  key={entry.tag.value}
                  href={`/timeline/${entry.tag.value}`}
                  className="group inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-ink-muted hover:text-ink hover:border-white/25 transition"
                >
                  <Hash className="h-3 w-3 text-ink-dim" />
                  {entry.tag.label}
                  <span className="text-[10px] text-ink-dim font-mono">{entry.weight}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MILESTONES + INSIGHTS */}
      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-xl font-semibold tracking-tight">Milestones</h2>
            <span className="text-xs text-ink-dim">moments when volume spiked above baseline</span>
          </div>
          {snap.milestones.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-ink-dim">
              No clear breakout moments detected in this window.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {snap.milestones.map((m, i) => (
                <MilestoneCard key={m.id} milestone={m} index={i} />
              ))}
            </div>
          )}
        </div>
        <div>
          <h2 className="text-xl font-semibold tracking-tight mb-4">What it means</h2>
          <InsightPanel insights={snap.insights} predictions={snap.predictions} />
        </div>
      </div>

      {/* SHARE CARD */}
      <div className="mt-14">
        <h2 className="text-xl font-semibold tracking-tight mb-4">Share the story</h2>
        <ShareCard snap={snap} />
      </div>

      {/* RECENT ARTICLES */}
      <div className="mt-14">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-xl font-semibold tracking-tight">Recent reads</h2>
          <span className="text-xs text-ink-dim">freshest articles on daily.dev</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {snap.articles.slice(0, 12).map((a) => (
            <a
              key={a.id}
              href={a.permalink}
              target="_blank"
              rel="noreferrer"
              className="group flex items-start justify-between gap-3 rounded-xl border border-white/[0.06] bg-bg-card/60 p-3.5 transition hover:border-white/15"
            >
              <div className="min-w-0">
                <div className="line-clamp-2 text-sm text-ink">{a.title}</div>
                <div className="mt-1 text-[11px] text-ink-dim">
                  {new Date(a.createdAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
                  {a.source?.name ? ` · ${a.source.name}` : ""}
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1 text-ink-dim">
                <span className="font-mono text-xs">▲ {a.upvotes ?? 0}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:text-ink group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </>
  );
}

function SkeletonState({ label }: { label: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 text-xs text-ink-dim">
        <Link href="/explore" className="hover:text-ink">Explore</Link>
        <span>·</span>
        <span>timeline</span>
      </div>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight text-gradient">{label}</h1>
      <p className="mt-2 text-ink-muted">Fetching the timeline from daily.dev…</p>
      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 h-72 animate-pulse rounded-2xl border border-white/[0.06] bg-bg-card/50" />
        <div className="h-72 animate-pulse rounded-2xl border border-white/[0.06] bg-bg-card/50" />
      </div>
    </div>
  );
}

function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-white/[0.08] bg-bg-card/70 p-8 text-center backdrop-blur-xl">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-cyan text-white">
        <KeyRound className="h-5 w-5" />
      </div>
      <h2 className="mt-4 text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 text-sm text-ink-muted">{body}</p>
      <div className="mt-5 flex justify-center">{action}</div>
    </div>
  );
}
