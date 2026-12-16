"use client";

import React from "react";
import type { TimelinePoint } from "@/lib/entryEngine";

interface EntryTimelineChartProps {
  points: TimelinePoint[];
}

export function EntryTimelineChart({ points }: EntryTimelineChartProps) {
  const width = 560;
  const height = 180;
  const padX = 28;
  const padY = 20;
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
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">
            Enter / Hold / Exit Telemetry
          </h3>
          <p className="text-xs text-[var(--ink-muted)]">
            Opacity &amp; intrinsic height curve across {maxTime}ms lifecycle
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#C7F241]" />
            Opacity
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />
            Height %
          </span>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/50 p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-44 w-full"
          role="img"
          aria-label="Entry and Exit Animation Curve"
        >
          <defs>
            <linearGradient id="entryLimeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C7F241" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#C7F241" stopOpacity="0.02" />
            </linearGradient>
            <pattern
              id="hatchedBg"
              width="8"
              height="8"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="8"
                stroke="currentColor"
                strokeOpacity="0.06"
                strokeWidth="2"
              />
            </pattern>
          </defs>

          <rect
            x={padX}
            y={padY}
            width={innerW}
            height={innerH}
            fill="url(#hatchedBg)"
            rx="8"
          />

          <path d={areaPath} fill="url(#entryLimeGrad)" />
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
            stroke="#111214"
            className="dark:stroke-[#C7F241]"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
