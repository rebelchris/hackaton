"use client";

import { motion } from "framer-motion";
import { Star, ExternalLink } from "lucide-react";
import type { Milestone } from "@/types";
import { monthLabel } from "@/lib/utils";

export function MilestoneCard({ milestone, index }: { milestone: Milestone; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      className="group relative rounded-2xl border border-white/[0.06] bg-bg-card/70 p-5 backdrop-blur-xl hover:border-white/15 transition"
    >
      <div className="absolute -left-px top-6 h-10 w-[3px] rounded-r bg-gradient-to-b from-accent-pink via-accent to-accent-cyan" />
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-ink-dim">
            <Star className="h-3 w-3 text-accent-pink" />
            milestone · {monthLabel(milestone.date)}
          </div>
          <h3 className="mt-2 text-lg font-medium leading-snug text-ink">{milestone.title}</h3>
        </div>
        <span className="shrink-0 rounded-md border border-accent-pink/30 bg-accent-pink/10 px-2 py-0.5 text-[10px] font-mono text-accent-pink">
          {milestone.spike.toFixed(1)}× spike
        </span>
      </div>

      <p className="mt-3 text-sm text-ink-muted leading-relaxed">{milestone.why}</p>

      {milestone.articles.length > 0 && (
        <div className="mt-4 grid grid-cols-1 gap-1.5">
          {milestone.articles.slice(0, 3).map((a) => (
            <a
              key={a.id}
              href={a.permalink}
              target="_blank"
              rel="noreferrer"
              className="group/article flex items-start justify-between gap-3 rounded-lg border border-white/[0.04] bg-white/[0.02] px-3 py-2 text-xs text-ink-muted hover:text-ink hover:border-white/15 transition"
            >
              <span className="line-clamp-1">{a.title}</span>
              <span className="flex shrink-0 items-center gap-2 text-ink-dim">
                <span className="font-mono">▲ {a.upvotes ?? 0}</span>
                <ExternalLink className="h-3 w-3" />
              </span>
            </a>
          ))}
        </div>
      )}
    </motion.div>
  );
}
