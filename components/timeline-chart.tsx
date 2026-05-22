"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ComposedChart,
} from "recharts";
import { motion } from "framer-motion";
import type { Milestone, VolumePoint } from "@/types";
import { monthLabel } from "@/lib/utils";

export function TimelineChart({
  volume,
  milestones,
}: {
  volume: VolumePoint[];
  milestones: Milestone[];
}) {
  const data = useMemo(
    () =>
      volume.map((v) => ({
        date: v.date,
        label: monthLabel(v.date),
        count: v.count,
        sentiment: v.sentiment,
      })),
    [volume],
  );
  const milestoneByDate = useMemo(
    () => Object.fromEntries(milestones.map((m) => [m.date, m])),
    [milestones],
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="h-[340px] w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 24, right: 16, left: 0, bottom: 8 }}>
          <defs>
            <linearGradient id="volume-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7c5cff" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#7c5cff" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="volume-stroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7c5cff" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            interval={Math.max(0, Math.floor(data.length / 8))}
            tick={{ fill: "#5a6172", fontSize: 11 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={32}
            tick={{ fill: "#5a6172", fontSize: 11 }}
          />
          <Tooltip
            cursor={{ stroke: "rgba(255,255,255,0.1)" }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as typeof data[number] & { sentiment: number };
              const ms = milestoneByDate[p.date];
              return (
                <div className="rounded-lg border border-white/10 bg-bg-elev/95 px-3 py-2 text-xs backdrop-blur-xl">
                  <div className="text-ink-dim">{label}</div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-accent" />
                    <span>{p.count} articles</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-accent-cyan" />
                    <span>sentiment {p.sentiment.toFixed(2)}</span>
                  </div>
                  {ms && (
                    <div className="mt-2 max-w-[16rem] border-t border-white/10 pt-1.5 text-ink-muted">
                      <div className="font-medium text-accent">★ {ms.title}</div>
                    </div>
                  )}
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="count"
            stroke="url(#volume-stroke)"
            strokeWidth={2}
            fill="url(#volume-grad)"
            isAnimationActive
            animationDuration={1100}
          />
          {milestones.map((m) => (
            <ReferenceDot
              key={m.id}
              x={monthLabel(m.date)}
              y={data.find((d) => d.date === m.date)?.count ?? 0}
              r={6}
              fill="#f472b6"
              stroke="#0a0c14"
              strokeWidth={3}
              isFront
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

export function SentimentLine({ volume }: { volume: VolumePoint[] }) {
  const data = volume.map((v) => ({ label: monthLabel(v.date), sentiment: Number(v.sentiment.toFixed(3)) }));
  return (
    <div className="h-32 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis dataKey="label" hide />
          <YAxis domain={[-1, 1]} hide />
          <Tooltip
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              const v = payload[0].value as number;
              const tone = v > 0.15 ? "positive" : v < -0.15 ? "critical" : "mixed";
              return (
                <div className="rounded-lg border border-white/10 bg-bg-elev/95 px-3 py-2 text-xs backdrop-blur-xl">
                  <div className="text-ink-dim">{label}</div>
                  <div className="mt-1">{v.toFixed(2)} · {tone}</div>
                </div>
              );
            }}
          />
          <Line
            type="monotone"
            dataKey="sentiment"
            stroke="#a3e635"
            strokeWidth={1.6}
            dot={false}
            isAnimationActive
            animationDuration={1100}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MiniArea({ data, color = "#7c5cff" }: { data: number[]; color?: string }) {
  const series = data.map((v, i) => ({ i, v }));
  return (
    <div className="h-12 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`mini-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.6} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.4} fill={`url(#mini-${color})`} isAnimationActive />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
