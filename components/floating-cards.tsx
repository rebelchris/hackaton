"use client";

import { motion } from "framer-motion";
import { TrendingUp, Sparkles, Activity } from "lucide-react";

type CardSpec = {
  accent: string;
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  spark: number[];
  rotate: number;
  margin: string;
  delay: number;
  floatDelay: number;
};

const CARDS: CardSpec[] = [
  {
    accent: "from-violet-500 to-fuchsia-500",
    icon: <TrendingUp className="h-3.5 w-3.5" />,
    label: "AI agents",
    value: "+480%",
    sub: "discussion this year",
    spark: [3, 4, 6, 8, 14, 22, 36, 58],
    rotate: -3,
    margin: "ml-0 mr-8",
    delay: 0.35,
    floatDelay: 1.4,
  },
  {
    accent: "from-cyan-400 to-emerald-400",
    icon: <Activity className="h-3.5 w-3.5" />,
    label: "React sentiment",
    value: "0.42",
    sub: "positive · plateauing",
    spark: [14, 18, 22, 20, 24, 26, 22, 24],
    rotate: 4,
    margin: "-mt-4 ml-12 mr-0",
    delay: 0.5,
    floatDelay: 2.2,
  },
  {
    accent: "from-pink-500 to-amber-300",
    icon: <Sparkles className="h-3.5 w-3.5" />,
    label: "Rust vs Go",
    value: "Rust wins",
    sub: "sentiment + velocity",
    spark: [6, 7, 8, 11, 13, 16, 18, 22],
    rotate: -2,
    margin: "-mt-3 ml-4 mr-6",
    delay: 0.65,
    floatDelay: 1.8,
  },
];

export function FloatingCards() {
  return (
    <div className="relative mx-auto h-full w-full max-w-sm">
      {CARDS.map((card) => (
        <FloatingCard key={card.label} card={card} />
      ))}
    </div>
  );
}

function FloatingCard({ card }: { card: CardSpec }) {
  return (
    <motion.div
      // Layout wrapper: handles document flow + entry animation only.
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: card.delay, duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
      className={`relative ${card.margin}`}
      style={{ willChange: "transform, opacity" }}
    >
      <motion.div
        // Continuous float: separate node so the transform never fights entry.
        animate={{ y: [0, -8, 0] }}
        transition={{
          delay: card.floatDelay,
          duration: 6,
          ease: "easeInOut",
          repeat: Infinity,
          repeatType: "loop",
        }}
        style={{ rotate: card.rotate, willChange: "transform" }}
      >
        <MiniCard
          accent={card.accent}
          icon={card.icon}
          label={card.label}
          value={card.value}
          sub={card.sub}
          spark={card.spark}
        />
      </motion.div>
    </motion.div>
  );
}

function MiniCard({
  icon, label, value, sub, accent, spark,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  accent: string;
  spark: number[];
}) {
  const max = Math.max(...spark);
  const min = Math.min(...spark);
  const path = spark
    .map((v, i) => {
      const x = (i / (spark.length - 1)) * 100;
      const y = 30 - ((v - min) / Math.max(max - min, 1)) * 24;
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");
  const id = `sg-${label.replace(/\s+/g, "-")}`;
  return (
    <div className="relative rounded-xl border border-white/10 bg-bg-card/90 p-4 backdrop-blur-xl shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)]">
      <div className={`pointer-events-none absolute -inset-px rounded-xl bg-gradient-to-br ${accent} opacity-25 blur-md -z-10`} />
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-ink-dim">
          <span className={`flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br ${accent} text-white`}>{icon}</span>
          {label}
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-ink-dim font-mono">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-lime animate-pulse" />
          live
        </div>
      </div>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div>
          <div className="text-xl font-semibold tracking-tight">{value}</div>
          <div className="text-[11px] text-ink-muted">{sub}</div>
        </div>
        <svg viewBox="0 0 100 32" className="h-8 w-24">
          <defs>
            <linearGradient id={id} x1="0" x2="1">
              <stop offset="0%" stopColor="#7c5cff" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
          </defs>
          <path d={path} fill="none" stroke={`url(#${id})`} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
