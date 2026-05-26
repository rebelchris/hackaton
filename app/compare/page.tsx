import Link from "next/link";
import { Swords, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CompareForm } from "./compare-form";
import { ComparisonResultView } from "./compare-view";
import { CURATED_TAGS } from "@/lib/tags";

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

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-14">
      <Badge className="mb-4"><Swords className="h-3 w-3" /> Comparison mode</Badge>
      <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-gradient">
        Pit two technologies against each other.
      </h1>
      <p className="mt-3 max-w-2xl text-ink-muted">
        Compare popularity, sentiment, and trajectory. See who&apos;s winning the narrative — and why.
      </p>

      <div className="mt-8">
        <CompareForm tags={CURATED_TAGS} initialA={a ?? ""} initialB={b ?? ""} />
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

      {hasBoth && <ComparisonResultView a={a!} b={b!} />}
    </div>
  );
}
