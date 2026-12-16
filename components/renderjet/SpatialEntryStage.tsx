"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Sparkles, CheckCircle2, AlertTriangle } from "lucide-react";
import type { EntryConfig } from "@/lib/entryEngine";
import { soundEngine } from "@/lib/renderjoy/sound-engine";

interface SpatialEntryStageProps {
  config: EntryConfig;
  slowMoFactor: number;
  isOpen: boolean;
  onToggleOpen: (next: boolean) => void;
}

export function SpatialEntryStage({
  config,
  slowMoFactor,
  isOpen,
  onToggleOpen,
}: SpatialEntryStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState({ x: 50, y: 50 });
  const [phaseLabel, setPhaseLabel] = useState<"idle" | "entering" | "open" | "exiting">("open");
  const [accordionExpanded, setAccordionExpanded] = useState(true);

  const effectiveEnterMs = Math.round(config.durationMs / slowMoFactor);
  const effectiveExitMs = Math.round(config.exitDurationMs / slowMoFactor);

  useEffect(() => {
    if (isOpen) {
      setPhaseLabel("entering");
      const id = setTimeout(() => setPhaseLabel("open"), effectiveEnterMs);
      return () => clearTimeout(id);
    } else {
      setPhaseLabel("exiting");
      const id = setTimeout(() => setPhaseLabel("idle"), effectiveExitMs);
      return () => clearTimeout(id);
    }
  }, [isOpen, effectiveEnterMs, effectiveExitMs]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setPointer({ x, y });
  };

  const replayCycle = () => {
    soundEngine.play("exit");
    onToggleOpen(false);
    setTimeout(() => {
      soundEngine.play("enter");
      onToggleOpen(true);
    }, Math.max(180, effectiveExitMs + 80));
  };

  const activeDuration = isOpen ? effectiveEnterMs : effectiveExitMs;

  // Simulate exact CSS discrete/starting-style behavior visually so users immediately
  // see why omitting allow-discrete or @starting-style snaps!
  const visibleStyle: React.CSSProperties =
    config.kind === "accordion"
      ? {}
      : isOpen
        ? {
            opacity: 1,
            transform: "translateY(0px) scale(1)",
            filter: "blur(0px)",
            transition: config.startingStyle
              ? `opacity ${activeDuration}ms ${config.easing}, transform ${activeDuration}ms ${config.easing}, filter ${activeDuration}ms ${config.easing}`
              : "none",
          }
        : {
            opacity: 0,
            transform: `translateY(${config.startTranslateY}px) scale(${config.startScale})`,
            filter: `blur(${config.startBlurPx}px)`,
            pointerEvents: "none",
            transition: config.allowDiscrete
              ? `opacity ${activeDuration}ms ${config.easing}, transform ${activeDuration}ms ${config.easing}, filter ${activeDuration}ms ${config.easing}`
              : "none",
          };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-300"
        style={{
          background: `radial-gradient(420px circle at ${pointer.x}% ${pointer.y}%, rgba(199,242,65,0.16), transparent 65%)`,
        }}
      />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#111214] text-[#C7F241] dark:bg-[#C7F241] dark:text-[#111214]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold tracking-tight">
              RenderJet Spatial Entry Stage
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Live {config.kind} state machine · {slowMoFactor}x speed (Enter{" "}
              {effectiveEnterMs}ms / Exit {effectiveExitMs}ms)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1 font-mono text-[11px] font-medium">
            <span
              className={`h-2 w-2 rounded-full ${
                phaseLabel === "open"
                  ? "bg-emerald-500"
                  : phaseLabel === "idle"
                    ? "bg-zinc-400"
                    : "bg-[#C7F241] animate-pulse"
              }`}
            />
            {phaseLabel.toUpperCase()}
          </span>

          <button
            type="button"
            onClick={() => {
              soundEngine.play(isOpen ? "exit" : "enter");
              onToggleOpen(!isOpen);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111214] px-3.5 py-1.5 text-xs font-medium text-white transition hover:opacity-90 dark:bg-[#C7F241] dark:text-[#111214]"
          >
            <Play className="h-3.5 w-3.5" />
            {isOpen ? "Trigger Exit" : "Trigger Enter"}
          </button>

          <button
            type="button"
            onClick={replayCycle}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium transition hover:bg-[var(--surface-muted)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay
          </button>
        </div>
      </div>

      {/* Bounded Stage */}
      <div className="halftone-grid relative mt-4 flex min-h-[300px] items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/70 p-6">
        {config.kind === "accordion" ? (
          <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-md">
            <button
              type="button"
              onClick={() => {
                const next = !accordionExpanded;
                setAccordionExpanded(next);
                onToggleOpen(next);
                soundEngine.play(next ? "enter" : "exit");
              }}
              className="flex w-full items-center justify-between text-left text-sm font-semibold"
            >
              <span>interpolate-size: allow-keywords</span>
              <span className="rounded-full bg-[#C7F241] px-2.5 py-0.5 font-mono text-[11px] text-[#111214]">
                {accordionExpanded ? "height: auto" : "height: 0px"}
              </span>
            </button>
            <div
              style={{
                maxHeight: accordionExpanded ? "220px" : "0px",
                opacity: accordionExpanded ? 1 : 0,
                paddingTop: accordionExpanded ? `${12 + config.calcSizeOffsetPx}px` : "0px",
                overflow: "hidden",
                transition: config.interpolateSize
                  ? `max-height ${activeDuration}ms ${config.easing}, opacity ${activeDuration}ms ${config.easing}, padding-top ${activeDuration}ms ${config.easing}`
                  : "none",
              }}
            >
              <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                Native CSS <code>interpolate-size: allow-keywords</code> lets
                the browser interpolate smoothly between <code>0px</code> and{" "}
                <code>auto</code> without ResizeObserver or JS height hacks.
                Offset: <code>+{config.calcSizeOffsetPx}px</code>.
              </p>
            </div>
          </div>
        ) : (
          <div
            style={visibleStyle}
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#C7F241]/25 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#111214] dark:text-[#C7F241]">
                  {config.kind.toUpperCase()} · :popover-open
                </span>
                <h3 className="mt-2 text-base font-semibold tracking-tight">
                  {config.name}
                </h3>
              </div>
              <span className="rounded-lg border border-[var(--border)] px-2 py-1 font-mono text-[11px]">
                {config.allowDiscrete ? "allow-discrete" : "snap-exit"}
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
              Transitioning directly from <code>display: none</code> using{" "}
              <code>@starting-style</code> and{" "}
              <code>transition-behavior: allow-discrete</code>.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3 text-[11px]">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${
                  config.startingStyle
                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                }`}
              >
                {config.startingStyle ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <AlertTriangle className="h-3 w-3" />
                )}
                @starting-style {config.startingStyle ? "ON" : "OFF"}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${
                  config.allowDiscrete
                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                }`}
              >
                {config.allowDiscrete ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <AlertTriangle className="h-3 w-3" />
                )}
                allow-discrete {config.allowDiscrete ? "ON" : "OFF"}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
