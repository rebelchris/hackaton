"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { motion } from "framer-motion";
import type { ComparisonResult } from "@/types";
import { monthLabel } from "@/lib/utils";

export function ComparisonChart({
  result,
  labelA,
  labelB,
}: {
  result: ComparisonResult;
  labelA: string;
  labelB: string;
}) {
  const data = result.series.map((p) => ({
    label: monthLabel(p.date),
    [labelA]: p.a,
    [labelB]: p.b,
  }));
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="h-[360px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 24, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis
            dataKey="label"
            interval={Math.max(0, Math.floor(data.length / 8))}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#5a6172", fontSize: 11 }}
          />
          <YAxis tickLine={false} axisLine={false} width={32} tick={{ fill: "#5a6172", fontSize: 11 }} />
          <Tooltip
            cursor={{ stroke: "rgba(255,255,255,0.1)" }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              return (
                <div className="rounded-lg border border-white/10 bg-bg-elev/95 px-3 py-2 text-xs backdrop-blur-xl">
                  <div className="text-ink-dim">{label}</div>
                  {payload.map((p) => (
                    <div key={p.dataKey as string} className="mt-1 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
                      <span>{p.dataKey as string}: {p.value}</span>
                    </div>
                  ))}
                </div>
              );
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
            iconType="circle"
            formatter={(v) => <span className="text-ink-muted">{v}</span>}
          />
          <Line type="monotone" dataKey={labelA} stroke="#7c5cff" strokeWidth={2} dot={false} animationDuration={1100} />
          <Line type="monotone" dataKey={labelB} stroke="#22d3ee" strokeWidth={2} dot={false} animationDuration={1100} />
        </LineChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
