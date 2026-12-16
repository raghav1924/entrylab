"use client";

import React from "react";
import type { TimelinePoint } from "@/lib/entryEngine";

interface EntryTimelineChartProps {
  points: TimelinePoint[];
}

export function EntryTimelineChart({ points }: EntryTimelineChartProps) {
  const width = 560;
  const height = 180;
  const padX = 24;
  const padY = 18;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const maxTime = points[points.length - 1]?.timeMs || 1;

  const opacityCoords = points.map((p) => {
    const x = padX + (p.timeMs / maxTime) * innerW;
    const y = padY + (1 - p.opacity) * innerH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const heightCoords = points.map((p) => {
    const x = padX + (p.timeMs / maxTime) * innerW;
    const y = padY + (1 - p.heightPct / 100) * innerH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const areaPath = `M ${padX},${padY + innerH} L ${opacityCoords.join(" L ")} L ${
    padX + innerW
  },${padY + innerH} Z`;
  const opacityLine = `M ${opacityCoords.join(" L ")}`;
  const heightLine = `M ${heightCoords.join(" L ")}`;

  return (
    <div className="liquid-glass rounded-[28px] p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">
            Lifecycle Curve Telemetry
          </h3>
          <p className="text-xs text-[var(--ink-muted)]">
            Enter, Hold &amp; Exit across {maxTime}ms
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0071E3]" />
            Opacity
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
            Height %
          </span>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-white/50 bg-white/40 p-2 dark:border-white/10 dark:bg-slate-950/30">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-44 w-full"
          role="img"
          aria-label="Entry and Exit Animation Curve"
        >
          <defs>
            <linearGradient id="appleGlassGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0071E3" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          <path d={areaPath} fill="url(#appleGlassGrad)" />
          <path
            d={heightLine}
            fill="none"
            stroke="#6366F1"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <path
            d={opacityLine}
            fill="none"
            stroke="#0071E3"
            className="dark:stroke-[#38BDF8]"
            strokeWidth="2.75"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
