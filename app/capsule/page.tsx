import Link from "next/link";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const YEARS = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];

export default function CapsuleIndex() {
  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-14">
      <Badge className="mb-4"><Clock className="h-3 w-3" /> Time capsule</Badge>
      <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-gradient">
        Take me back to…
      </h1>
      <p className="mt-3 max-w-2xl text-ink-muted">
        Step inside any year and feel the era — the hot frameworks, the loudest debates, the moods that defined dev.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {YEARS.map((y) => (
          <Link
            key={y}
            href={`/capsule/${y}`}
            className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-bg-card/70 p-6 backdrop-blur-xl transition hover:border-white/15 hover:-translate-y-0.5"
          >
            <div className="absolute -right-12 -bottom-12 h-40 w-40 rounded-full bg-gradient-to-br from-accent/15 via-accent-cyan/15 to-transparent blur-2xl opacity-60 transition group-hover:opacity-100" />
            <div className="relative">
              <div className="font-mono text-6xl font-semibold text-gradient leading-none">{y}</div>
              <div className="mt-4 text-sm text-ink-muted">Web development in {y}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
