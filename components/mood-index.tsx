"use client";

import { motion } from "framer-motion";
import type { TrendSnapshot } from "@/types";

const MOOD_COLORS: Record<TrendSnapshot["mood"], { fg: string; bg: string; label: string }> = {
  euphoric: { fg: "text-accent-lime", bg: "from-accent-lime/30 to-accent-cyan/10", label: "Euphoric" },
  bullish: { fg: "text-accent-cyan", bg: "from-accent-cyan/30 to-accent/10", label: "Bullish" },
  neutral: { fg: "text-ink-muted", bg: "from-white/10 to-white/[0.02]", label: "Neutral" },
  skeptical: { fg: "text-accent-amber", bg: "from-accent-amber/25 to-accent-pink/10", label: "Skeptical" },
  "burned-out": { fg: "text-accent-pink", bg: "from-accent-pink/30 to-white/[0.02]", label: "Burned out" },
};

export function MoodIndex({ snap }: { snap: TrendSnapshot }) {
  const m = MOOD_COLORS[snap.mood];
  const pct = Math.round(((snap.sentiment + 1) / 2) * 100);
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-bg-card/70 p-5 backdrop-blur-xl">
      <div className={`absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br ${m.bg} blur-2xl`} />
      <div className="relative">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-ink-dim">
          Developer mood
        </div>
        <div className={`mt-3 text-3xl font-semibold tracking-tight ${m.fg}`}>{m.label}</div>
        <div className="mt-1 text-xs text-ink-muted">
          Sentiment {snap.sentiment.toFixed(2)} · velocity {snap.velocity.toFixed(1)}/mo
        </div>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/[0.04]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
            className="h-full bg-gradient-to-r from-accent-pink via-accent to-accent-lime"
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] font-mono uppercase text-ink-dim">
          <span>burned out</span>
          <span>euphoric</span>
        </div>
      </div>
    </div>
  );
}
