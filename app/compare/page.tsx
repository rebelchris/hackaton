import Link from "next/link";
import { Swords, ArrowRight } from "lucide-react";
import { articlesByTag } from "@/lib/dailydev";
import { buildTrendSnapshot, compareSnapshots } from "@/lib/analyze";
import { ComparisonChart } from "@/components/comparison-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CompareForm } from "./compare-form";
import { formatPct } from "@/lib/utils";
import { getTopTags } from "@/lib/tags";

export const revalidate = 600;

const PRESETS = [
  { label: "React vs Vue", a: "react", b: "vue" },
  { label: "Rust vs Go", a: "rust", b: "go" },
  { label: "Bun vs Node", a: "bun", b: "nodejs" },
  { label: "Next.js vs Remix", a: "nextjs", b: "remix" },
];

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const { a, b } = await searchParams;
  const hasBoth = !!a && !!b;
  const tags = await getTopTags();

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-14">
      <Badge className="mb-4"><Swords className="h-3 w-3" /> Comparison mode</Badge>
      <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-gradient">
        Pit two technologies against each other.
      </h1>
      <p className="mt-3 max-w-2xl text-ink-muted">
        Compare popularity, sentiment, and trajectory. See who's winning the narrative — and why.
      </p>

      <div className="mt-8">
        <CompareForm tags={tags} initialA={a ?? ""} initialB={b ?? ""} />
      </div>

      {!hasBoth && (
        <div className="mt-12">
          <div className="text-[11px] uppercase tracking-widest text-ink-dim mb-3">Try one of these</div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <Button key={`${p.a}-${p.b}`} asChild variant="outline" size="sm">
                <Link href={`/compare?a=${p.a}&b=${p.b}`}>
                  {p.label} <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            ))}
          </div>
        </div>
      )}

      {hasBoth && <ComparisonResultSection a={a!} b={b!} />}
    </div>
  );
}

async function ComparisonResultSection({ a, b }: { a: string; b: string }) {
  const tags = await getTopTags();
  const aLabel = tags.find((t) => t.value === a)?.label ?? a;
  const bLabel = tags.find((t) => t.value === b)?.label ?? b;
  const [aArticles, bArticles] = await Promise.all([
    articlesByTag(a, 300),
    articlesByTag(b, 300),
  ]);
  const snapA = buildTrendSnapshot(aLabel, aArticles);
  const snapB = buildTrendSnapshot(bLabel, bArticles);
  const result = compareSnapshots(snapA, snapB);
  const winnerSnap = result.winner === "a" ? snapA : result.winner === "b" ? snapB : null;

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
        <SideCard snap={snapA} color="from-accent to-accent-cyan" highlighted={result.winner === "a"} />
        <SideCard snap={snapB} color="from-accent-cyan to-accent-lime" highlighted={result.winner === "b"} />
      </div>
    </div>
  );
}

function SideCard({
  snap,
  color,
  highlighted,
}: {
  snap: ReturnType<typeof buildTrendSnapshot>;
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
      <div className="mt-4 text-sm text-ink-muted">
        {snap.insights[0]?.body}
      </div>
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
