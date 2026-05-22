"use client";

import { motion } from "framer-motion";
import { Sparkles, Lightbulb, ShieldCheck } from "lucide-react";
import type { Insight, Prediction } from "@/types";

export function InsightPanel({ insights, predictions }: { insights: Insight[]; predictions: Prediction[] }) {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-ink-dim">
          <Lightbulb className="h-3.5 w-3.5 text-accent" /> Insights
        </div>
        <div className="mt-3 space-y-3">
          {insights.map((i, idx) => (
            <motion.div
              key={i.headline}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="rounded-xl border border-white/[0.06] bg-bg-card/70 p-4 backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm font-medium leading-snug">{i.headline}</div>
                <ConfidencePill v={i.confidence} />
              </div>
              <div className="mt-1.5 text-sm text-ink-muted leading-relaxed">{i.body}</div>
              {i.themes.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {i.themes.map((t) => (
                    <span key={t} className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-ink-muted">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-ink-dim">
          <Sparkles className="h-3.5 w-3.5 text-accent-cyan" /> Predictions
        </div>
        <div className="mt-3 space-y-3">
          {predictions.map((p, idx) => (
            <motion.div
              key={p.text}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 + idx * 0.06 }}
              className="relative overflow-hidden rounded-xl border border-accent-cyan/15 bg-gradient-to-br from-accent-cyan/[0.04] to-transparent p-4"
            >
              <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-accent-cyan/10 blur-2xl" />
              <div className="relative flex items-start justify-between gap-2">
                <div className="text-sm leading-relaxed">{p.text}</div>
                <ConfidencePill v={p.confidence} />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ConfidencePill({ v }: { v: number }) {
  const pct = Math.round(v * 100);
  const color =
    v > 0.7 ? "text-accent-lime border-accent-lime/30 bg-accent-lime/10" :
    v > 0.5 ? "text-accent-cyan border-accent-cyan/30 bg-accent-cyan/10" :
    "text-ink-muted border-white/10 bg-white/[0.03]";
  return (
    <span className={`shrink-0 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-mono ${color}`}>
      <ShieldCheck className="h-3 w-3" />
      {pct}%
    </span>
  );
}
