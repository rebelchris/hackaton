"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MiniArea } from "./timeline-chart";
import { formatPct } from "@/lib/utils";
import type { TrendSnapshot } from "@/types";

export function ShareCard({ snap }: { snap: TrendSnapshot }) {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const sparkData = snap.volume.slice(-24).map((v) => v.count);
  const accelLabel = formatPct(snap.acceleration, { signed: true });
  const moodLabel = snap.mood.replace("-", " ");

  const onExport = async () => {
    if (!ref.current) return;
    setBusy(true);
    try {
      const dataUrl = await toPng(ref.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#05060a",
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `dev-time-machine-${snap.topic.toLowerCase().replace(/\s+/g, "-")}.png`;
      a.click();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="text-[11px] uppercase tracking-widest text-ink-dim flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-accent-amber" /> Shareable card
        </div>
        <Button size="sm" variant="primary" onClick={onExport} disabled={busy}>
          <Download className="h-3.5 w-3.5" />
          {busy ? "Exporting…" : "Export PNG"}
        </Button>
      </div>

      <div
        ref={ref}
        className="relative aspect-[1200/630] w-full overflow-hidden rounded-2xl"
        style={{
          background:
            "radial-gradient(ellipse at top left, rgba(124,92,255,0.25), transparent 60%), radial-gradient(ellipse at bottom right, rgba(34,211,238,0.2), transparent 60%), #05060a",
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            maskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
          }}
        />

        <div className="relative flex h-full flex-col justify-between p-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-md bg-gradient-to-br from-accent via-accent-cyan to-accent-lime" />
              <div className="text-sm font-medium tracking-tight">Dev Time Machine</div>
            </div>
            <div className="text-[10px] uppercase tracking-widest text-ink-dim">via daily.dev</div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-widest text-ink-dim">trend report</div>
            <h1 className="mt-2 text-5xl font-semibold leading-[1.05] tracking-tight">
              <span className="text-gradient-accent">{snap.topic}</span>
            </h1>
            <p className="mt-3 max-w-xl text-base text-ink-muted">
              {snap.insights[0]?.body ?? "A snapshot of how the conversation is evolving."}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-3">
            <Stat label="Volume" value={`${Math.round(snap.velocity)}/mo`} />
            <Stat label="Trend" value={accelLabel} tone={snap.acceleration > 0 ? "up" : snap.acceleration < 0 ? "down" : "flat"} />
            <Stat label="Sentiment" value={snap.sentiment.toFixed(2)} tone={snap.sentiment > 0.05 ? "up" : snap.sentiment < -0.05 ? "down" : "flat"} />
            <Stat label="Mood" value={moodLabel} />
          </div>

          <div className="-mx-2">
            <MiniArea data={sparkData} color="#7c5cff" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "up" | "down" | "flat" }) {
  const color = tone === "up" ? "text-accent-lime" : tone === "down" ? "text-accent-pink" : "text-ink";
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <div className="text-[10px] uppercase tracking-widest text-ink-dim">{label}</div>
      <div className={`mt-1 text-xl font-semibold tracking-tight ${color}`}>{value}</div>
    </div>
  );
}
