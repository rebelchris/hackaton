"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, KeyRound } from "lucide-react";
import { ComparisonChart } from "@/components/comparison-chart";
import { Button } from "@/components/ui/button";
import { useApiFetch, useApiKey } from "@/components/api-key-provider";
import { CURATED_TAGS } from "@/lib/tags";
import { formatPct } from "@/lib/utils";
import type { ComparisonResult, TrendSnapshot } from "@/types";

type State =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; result: ComparisonResult };

function labelFor(value: string): string {
  return CURATED_TAGS.find((t) => t.value === value)?.label ?? value;
}

export function ComparisonResultView({ a, b }: { a: string; b: string }) {
  const { apiKey, ready, promptForKey } = useApiKey();
  const apiFetch = useApiFetch();
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    if (!ready || !apiKey) return;
    let cancelled = false;
    setState({ kind: "loading" });
    apiFetch(`/api/compare?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return (await res.json()) as ComparisonResult;
      })
      .then((result) => {
        if (!cancelled) setState({ kind: "ready", result });
      })
      .catch((err) => {
        if (!cancelled) setState({ kind: "error", message: (err as Error).message });
      });
    return () => {
      cancelled = true;
    };
  }, [a, apiFetch, apiKey, b, ready]);

  if (!ready) return null;

  if (!apiKey) {
    return (
      <Empty
        title="Connect your daily.dev key"
        body="Comparisons pull live data from daily.dev — add your key to load this matchup."
        action={
          <Button onClick={promptForKey} variant="primary" size="sm">
            <KeyRound className="h-3.5 w-3.5" /> Add key
          </Button>
        }
      />
    );
  }

  if (state.kind === "loading") {
    return (
      <div className="mt-14 space-y-4">
        <div className="h-44 animate-pulse rounded-2xl border border-white/[0.06] bg-bg-card/50" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="h-56 animate-pulse rounded-2xl border border-white/[0.06] bg-bg-card/50" />
          <div className="h-56 animate-pulse rounded-2xl border border-white/[0.06] bg-bg-card/50" />
        </div>
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <Empty
        title="Couldn't load the comparison"
        body={state.message}
        action={
          <Button onClick={promptForKey} variant="outline" size="sm">
            Update key
          </Button>
        }
      />
    );
  }

  const { result } = state;
  const aLabel = labelFor(a);
  const bLabel = labelFor(b);
  const winnerSnap = result.winner === "a" ? result.a : result.winner === "b" ? result.b : null;

  return (
    <div className="mt-14">
      <div className="rounded-2xl border border-white/[0.06] bg-bg-card/70 p-6 backdrop-blur-xl">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-ink-dim">verdict</div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">
              {winnerSnap ? (
                <>
                  <span className="text-gradient-accent">{winnerSnap.topic}</span>{" "}
                  <span className="text-ink-muted">is winning the narrative</span>
                </>
              ) : (
                <span className="text-gradient-accent">Too close to call</span>
              )}
            </h2>
            <p className="mt-2 max-w-3xl text-ink-muted">{result.verdict}</p>
          </div>
        </div>

        <div className="mt-6">
          <ComparisonChart result={result} labelA={aLabel} labelB={bLabel} />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <SideCard snap={result.a} color="from-accent to-accent-cyan" highlighted={result.winner === "a"} />
        <SideCard snap={result.b} color="from-accent-cyan to-accent-lime" highlighted={result.winner === "b"} />
      </div>
    </div>
  );
}

function SideCard({
  snap,
  color,
  highlighted,
}: {
  snap: TrendSnapshot;
  color: string;
  highlighted: boolean;
}) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border ${highlighted ? "border-accent/30" : "border-white/[0.06]"} bg-bg-card/70 p-5 backdrop-blur-xl`}>
      {highlighted && (
        <div className={`absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br ${color} opacity-20 blur-2xl`} />
      )}
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-widest text-ink-dim">topic</div>
          <h3 className="mt-1 text-2xl font-semibold tracking-tight capitalize">{snap.topic}</h3>
        </div>
        {highlighted && (
          <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[10px] font-mono text-accent">
            winner
          </span>
        )}
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3">
        <Stat label="Volume" value={`${snap.velocity.toFixed(0)}/mo`} />
        <Stat label="QoQ" value={formatPct(snap.acceleration, { signed: true })} />
        <Stat label="Sentiment" value={snap.sentiment.toFixed(2)} />
      </div>
      <div className="mt-4 text-sm text-ink-muted">{snap.insights[0]?.body}</div>
      <div className="mt-4">
        <Link
          href={`/timeline/${encodeURIComponent(snap.topic.toLowerCase())}`}
          className="text-xs text-ink-muted hover:text-ink inline-flex items-center gap-1.5"
        >
          See full timeline <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/[0.04] bg-white/[0.02] p-3">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim">{label}</div>
      <div className="mt-0.5 text-base font-medium">{value}</div>
    </div>
  );
}

function Empty({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action: React.ReactNode;
}) {
  return (
    <div className="mx-auto mt-14 max-w-xl rounded-2xl border border-white/[0.08] bg-bg-card/70 p-8 text-center backdrop-blur-xl">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-cyan text-white">
        <KeyRound className="h-5 w-5" />
      </div>
      <h2 className="mt-4 text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 text-sm text-ink-muted">{body}</p>
      <div className="mt-5 flex justify-center">{action}</div>
    </div>
  );
}
