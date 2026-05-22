"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

// Animated timeline backdrop. The wave + ticks live in a wide-aspect SVG that
// hugs the bottom of the hero. Glowing data nodes are HTML elements (so they
// stay circular at every viewport width) and only appear in the lower band so
// they never overlap the headline.
export function AnimatedTimelineBg() {
  const nodes = useMemo(() => {
    const palette = ["#7c5cff", "#22d3ee", "#a3e635", "#f472b6"];
    return Array.from({ length: 14 }).map((_, i) => ({
      // Horizontal across the band, with mild jitter.
      x: 4 + (i / 13) * 92 + (i % 2 === 0 ? 1.5 : -1.5),
      // Vertical position within the lower band only (60..95).
      y: 65 + Math.sin(i * 0.9) * 14 + (i % 3) * 4,
      // Smaller, more refined dots.
      size: 3 + (i % 3) * 1.5,
      color: palette[i % palette.length],
      delay: i * 0.18,
      duration: 3.4 + (i % 4) * 0.6,
    }));
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Aurora glow concentrated above the wave */}
      <div className="absolute left-1/2 top-1/3 h-[36rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-aurora opacity-[0.07] blur-3xl animate-pulse-slow" />

      {/* Wave + ticks confined to the lower half */}
      <div className="absolute inset-x-0 bottom-0 h-[55%]">
        <svg
          viewBox="0 0 1200 240"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="line-grad" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="rgba(124,92,255,0)" />
              <stop offset="20%" stopColor="rgba(124,92,255,0.5)" />
              <stop offset="55%" stopColor="rgba(34,211,238,0.55)" />
              <stop offset="100%" stopColor="rgba(163,230,53,0)" />
            </linearGradient>
            <linearGradient id="area-grad" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="rgba(124,92,255,0.16)" />
              <stop offset="100%" stopColor="rgba(124,92,255,0)" />
            </linearGradient>
            <filter id="wave-glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Horizon */}
          <line
            x1="0" y1="150" x2="1200" y2="150"
            stroke="rgba(255,255,255,0.06)"
            strokeDasharray="2 6"
            strokeWidth="1"
          />

          {/* Wave area */}
          <motion.path
            d="M 0 150 Q 150 130 240 140 T 480 120 T 720 110 T 960 80 T 1200 60"
            fill="none"
            stroke="url(#line-grad)"
            strokeWidth="2.5"
            filter="url(#wave-glow)"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2.2, ease: "easeInOut" }}
          />
          <motion.path
            d="M 0 150 Q 150 130 240 140 T 480 120 T 720 110 T 960 80 T 1200 60 L 1200 240 L 0 240 Z"
            fill="url(#area-grad)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2, delay: 0.5 }}
          />

          {/* Year tick marks */}
          {Array.from({ length: 9 }).map((_, i) => (
            <line
              key={i}
              x1={50 + i * 140} x2={50 + i * 140}
              y1="146" y2="154"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1"
            />
          ))}
        </svg>
      </div>

      {/* Data nodes as absolutely positioned divs — circular at every width */}
      <div className="absolute inset-0">
        {nodes.map((n, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 0.9, 0.5], scale: [0, 1, 0.85] }}
            transition={{
              duration: n.duration,
              delay: n.delay,
              repeat: Infinity,
              repeatDelay: 2.6 + (i % 5),
              ease: "easeInOut",
            }}
            className="absolute rounded-full"
            style={{
              left: `${n.x}%`,
              top: `${n.y}%`,
              width: `${n.size}px`,
              height: `${n.size}px`,
              background: n.color,
              boxShadow: `0 0 ${n.size * 4}px ${n.color}`,
              opacity: 0.7,
            }}
          />
        ))}
      </div>

      {/* Strong fade from the top so the wave/nodes never compete with the headline */}
      <div className="absolute inset-x-0 top-0 h-[55%] bg-gradient-to-b from-bg via-bg/95 to-transparent" />
    </div>
  );
}
