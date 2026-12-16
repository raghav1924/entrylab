"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, CheckCircle2, AlertTriangle, Sparkles } from "lucide-react";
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
  const [pointer, setPointer] = useState({ x: 50, y: 35 });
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
    }, Math.max(200, effectiveExitMs + 90));
  };

  const activeDuration = isOpen ? effectiveEnterMs : effectiveExitMs;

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
      className="liquid-glass relative overflow-hidden rounded-[32px] p-6"
    >
      {/* Pointer-tracked specular liquid highlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(520px circle at ${pointer.x}% ${pointer.y}%, rgba(56, 189, 248, 0.18), rgba(129, 140, 248, 0.08) 40%, transparent 72%)`,
        }}
      />

      {/* Stage Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
              <Sparkles className="h-3 w-3" />
              RenderJet Liquid Stage
            </span>
            <span className="apple-mono text-[11px] text-[var(--ink-muted)]">
              {slowMoFactor}x · Enter {effectiveEnterMs}ms / Exit {effectiveExitMs}ms
            </span>
          </div>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
            {config.name}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="liquid-glass-strong apple-mono inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold">
            <span
              className={`h-2 w-2 rounded-full ${
                phaseLabel === "open"
                  ? "bg-emerald-500"
                  : phaseLabel === "idle"
                    ? "bg-slate-400"
                    : "bg-sky-500 animate-ping"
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
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-110 active:scale-[0.98]"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {isOpen ? "Trigger Exit" : "Trigger Enter"}
          </button>

          <button
            type="button"
            onClick={replayCycle}
            className="liquid-glass-strong inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition hover:scale-[1.02] active:scale-[0.98]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay Cycle
          </button>
        </div>
      </div>

      {/* Immersive Glass Stage Canvas */}
      <div className="relative flex min-h-[290px] items-center justify-center overflow-hidden rounded-[24px] border border-white/60 bg-gradient-to-br from-sky-100/70 via-white/40 to-indigo-100/60 p-8 dark:border-white/10 dark:from-sky-950/40 dark:via-slate-900/50 dark:to-indigo-950/40">
        {config.kind === "accordion" ? (
          <div className="liquid-glass-strong w-full max-w-lg rounded-[24px] p-5">
            <button
              type="button"
              onClick={() => {
                const next = !accordionExpanded;
                setAccordionExpanded(next);
                onToggleOpen(next);
                soundEngine.play(next ? "enter" : "exit");
              }}
              className="flex w-full items-center justify-between text-left"
            >
              <div>
                <span className="apple-mono text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                  interpolate-size: allow-keywords
                </span>
                <div className="mt-0.5 text-base font-semibold tracking-tight">
                  Intrinsic Auto-Height Disclosure
                </div>
              </div>
              <span className="apple-mono rounded-full bg-[#0071E3] px-3 py-1 text-[11px] font-semibold text-white">
                {accordionExpanded ? "height: auto" : "height: 0px"}
              </span>
            </button>

            <div
              style={{
                maxHeight: accordionExpanded ? "220px" : "0px",
                opacity: accordionExpanded ? 1 : 0,
                paddingTop: accordionExpanded ? `${14 + config.calcSizeOffsetPx}px` : "0px",
                overflow: "hidden",
                transition: config.interpolateSize
                  ? `max-height ${activeDuration}ms ${config.easing}, opacity ${activeDuration}ms ${config.easing}, padding-top ${activeDuration}ms ${config.easing}`
                  : "none",
              }}
            >
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                Native CSS <code className="apple-mono text-xs">interpolate-size: allow-keywords</code>{" "}
                smoothly interpolates from <code className="apple-mono text-xs">0px</code> to{" "}
                <code className="apple-mono text-xs">auto</code> without JavaScript ResizeObserver
                measurement. Offset:{" "}
                <code className="apple-mono text-xs">+{config.calcSizeOffsetPx}px</code>.
              </p>
            </div>
          </div>
        ) : (
          <div
            style={visibleStyle}
            className="liquid-glass-strong w-full max-w-lg rounded-[26px] p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="apple-mono inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-3 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                  {config.kind.toUpperCase()} · :popover-open
                </span>
                <h2 className="mt-2.5 text-lg font-semibold tracking-tight">
                  {config.name}
                </h2>
              </div>
              <span className="apple-mono rounded-full border border-white/60 bg-white/50 px-3 py-1 text-[11px] font-medium dark:border-white/15 dark:bg-white/10">
                {config.allowDiscrete ? "allow-discrete" : "snap-exit"}
              </span>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
              Animating directly from <code className="apple-mono text-xs">display: none</code>{" "}
              using <code className="apple-mono text-xs">@starting-style</code> and{" "}
              <code className="apple-mono text-xs">transition-behavior: allow-discrete</code>.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-900/10 pt-3.5 text-xs dark:border-white/10">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${
                  config.startingStyle
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                }`}
              >
                {config.startingStyle ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" />
                )}
                @starting-style {config.startingStyle ? "ON" : "OFF"}
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${
                  config.allowDiscrete
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                }`}
              >
                {config.allowDiscrete ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" />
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
