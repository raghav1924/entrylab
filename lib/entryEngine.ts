export type ComponentKind = "dialog" | "accordion" | "toast" | "drawer";

export type EasingPreset =
  | "cubic-bezier(0.16, 1, 0.3, 1)"
  | "cubic-bezier(0.34, 1.56, 0.64, 1)"
  | "cubic-bezier(0.4, 0, 0.2, 1)"
  | "ease-out";

export interface EntryConfig {
  id: string;
  name: string;
  kind: ComponentKind;
  durationMs: number;
  exitDurationMs: number;
  easing: EasingPreset;
  allowDiscrete: boolean;
  startingStyle: boolean;
  interpolateSize: boolean;
  calcSizeOffsetPx: number;
  startScale: number;
  startTranslateY: number;
  startBlurPx: number;
}

export interface TimelinePoint {
  timeMs: number;
  phase: "enter" | "hold" | "exit";
  opacity: number;
  heightPct: number;
  displayActive: number;
}

export interface AuditFinding {
  id: string;
  severity: "pass" | "warn" | "error";
  rule: string;
  message: string;
}

export const EASING_OPTIONS: { label: string; value: EasingPreset }[] = [
  { label: "Expo Out (Crisp)", value: "cubic-bezier(0.16, 1, 0.3, 1)" },
  { label: "Spring Overshoot", value: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
  { label: "Standard Material", value: "cubic-bezier(0.4, 0, 0.2, 1)" },
  { label: "Native ease-out", value: "ease-out" },
];

/**
 * Computes normalized Enter -> Hold -> Exit curve points for the SVG telemetry chart.
 * Models why omitting `allow-discrete` causes exit animations to snap at 0ms,
 * and why omitting `@starting-style` causes enter animations to snap on mount.
 */
export function evaluateEntryTimeline(config: EntryConfig): TimelinePoint[] {
  const points: TimelinePoint[] = [];
  const enterEnd = config.durationMs;
  const holdEnd = enterEnd + 160;
  const exitEnd = holdEnd + config.exitDurationMs;
  const steps = 24;

  for (let i = 0; i <= steps; i++) {
    const t = Math.round((exitEnd * i) / steps);
    if (t <= enterEnd) {
      const p = enterEnd === 0 ? 1 : t / enterEnd;
      const eased = 1 - Math.pow(1 - p, 3);
      const opacity = config.startingStyle ? Number(eased.toFixed(3)) : 1;
      const heightPct =
        config.kind === "accordion"
          ? config.interpolateSize
            ? Number((eased * 100).toFixed(1))
            : 100
          : Number((70 + eased * 30).toFixed(1));
      points.push({
        timeMs: t,
        phase: "enter",
        opacity,
        heightPct,
        displayActive: 1,
      });
    } else if (t <= holdEnd) {
      points.push({
        timeMs: t,
        phase: "hold",
        opacity: 1,
        heightPct: 100,
        displayActive: 1,
      });
    } else {
      const p =
        config.exitDurationMs === 0 ? 1 : (t - holdEnd) / config.exitDurationMs;
      const eased = 1 - Math.pow(p, 2);
      const canAnimateExit =
        config.kind === "accordion"
          ? config.interpolateSize
          : config.allowDiscrete;
      const opacity = canAnimateExit ? Number(Math.max(0, eased).toFixed(3)) : 0;
      const heightPct =
        config.kind === "accordion"
          ? config.interpolateSize
            ? Number((Math.max(0, eased) * 100).toFixed(1))
            : 0
          : canAnimateExit
            ? Number((70 + Math.max(0, eased) * 30).toFixed(1))
            : 0;
      points.push({
        timeMs: t,
        phase: "exit",
        opacity,
        heightPct,
        displayActive: canAnimateExit && p < 1 ? 1 : 0,
      });
    }
  }
  return points;
}

/**
 * Audits an EntryConfig for common CSS discrete/intrinsic animation pitfalls.
 */
export function auditEntryConfig(config: EntryConfig): AuditFinding[] {
  const findings: AuditFinding[] = [];

  if (!config.startingStyle && config.kind !== "accordion") {
    findings.push({
      id: "missing-starting-style",
      severity: "error",
      rule: "@starting-style",
      message:
        "Without @starting-style, elements transitioning from display: none have no prior computed style and flash in immediately.",
    });
  } else {
    findings.push({
      id: "starting-style-ok",
      severity: "pass",
      rule: "@starting-style",
      message:
        "Initial entry frame declared cleanly via @starting-style before first paint.",
    });
  }

  if (!config.allowDiscrete && config.kind !== "accordion") {
    findings.push({
      id: "missing-allow-discrete",
      severity: "warn",
      rule: "transition-behavior: allow-discrete",
      message:
        "Exit animation will snap to display: none at 0ms unless transition-behavior: allow-discrete is enabled.",
    });
  } else if (config.kind !== "accordion") {
    findings.push({
      id: "allow-discrete-ok",
      severity: "pass",
      rule: "transition-behavior: allow-discrete",
      message:
        "Display & overlay flip deferred until exit transition completes.",
    });
  }

  if (config.kind === "accordion" && !config.interpolateSize) {
    findings.push({
      id: "missing-interpolate-size",
      severity: "error",
      rule: "interpolate-size: allow-keywords",
      message:
        "Animating height: 0 -> height: auto snaps without interpolate-size: allow-keywords or calc-size().",
    });
  } else if (config.interpolateSize) {
    findings.push({
      id: "interpolate-size-ok",
      severity: "pass",
      rule: "interpolate-size: allow-keywords",
      message: `Intrinsic auto sizing enabled${config.calcSizeOffsetPx !== 0 ? ` with calc-size(auto, size + ${config.calcSizeOffsetPx}px)` : ""}.`,
    });
  }

  return findings;
}

export interface GeneratedCodeBundle {
  css: string;
  react: string;
  tailwind: string;
}

/**
 * Generates copy-ready CSS, React, and Tailwind v4 code snippets.
 */
export function generateEntryCode(config: EntryConfig): GeneratedCodeBundle {
  const dur = `${config.durationMs}ms`;
  const exitDur = `${config.exitDurationMs}ms`;
  const discretePart = config.allowDiscrete
    ? `    display ${exitDur} allow-discrete,\n    overlay ${exitDur} allow-discrete,\n`
    : "";

  const startBlock = config.startingStyle
    ? `\n  @starting-style {\n    opacity: 0;\n    transform: translateY(${config.startTranslateY}px) scale(${config.startScale});${config.startBlurPx > 0 ? `\n    filter: blur(${config.startBlurPx}px);` : ""}\n  }`
    : "";

  const accordionCss = `:root {
  interpolate-size: ${config.interpolateSize ? "allow-keywords" : "numeric-only"};
}

.entry-accordion-panel {
  height: 0;
  opacity: 0;
  overflow: hidden;
  transition:
    height ${dur} ${config.easing},
    opacity ${dur} ${config.easing};
}

.entry-accordion[open] .entry-accordion-panel,
.entry-accordion.is-open .entry-accordion-panel {
  height: ${config.calcSizeOffsetPx !== 0 ? `calc-size(auto, size + ${config.calcSizeOffsetPx}px)` : "auto"};
  opacity: 1;${startBlock}
}

@media (prefers-reduced-motion: reduce) {
  .entry-accordion-panel { transition: none; }
}`;

  const discreteCss = `.entry-${config.kind} {
  display: none;
  opacity: 0;
  transform: translateY(${config.startTranslateY}px) scale(${config.startScale});${config.startBlurPx > 0 ? `\n  filter: blur(${config.startBlurPx}px);` : ""}
  transition:
${discretePart}    opacity ${dur} ${config.easing},
    transform ${dur} ${config.easing}${config.startBlurPx > 0 ? `,\n    filter ${dur} ${config.easing}` : ""};
}

.entry-${config.kind}.is-open,
.entry-${config.kind}:popover-open {
  display: block;
  opacity: 1;
  transform: translateY(0) scale(1);
  filter: blur(0);${startBlock}
}

@media (prefers-reduced-motion: reduce) {
  .entry-${config.kind} { transition: none; }
}`;

  const css = config.kind === "accordion" ? accordionCss : discreteCss;

  const react = `import { useState } from "react";

export function Entry${config.kind.charAt(0).toUpperCase() + config.kind.slice(1)}() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="rounded-full bg-[#111214] px-4 py-2 text-sm font-medium text-white"
      >
        {open ? "Close ${config.kind}" : "Open ${config.kind}"}
      </button>

      <div className={\`entry-${config.kind} \${open ? "is-open" : ""}\`}>
        <p className="text-sm">Zero-JS @starting-style & allow-discrete panel</p>
      </div>
    </div>
  );
}`;

  const tailwind =
    config.kind === "accordion"
      ? `/* Tailwind CSS v4 + interpolate-size */
<div className="[interpolate-size:allow-keywords] overflow-hidden transition-[height,opacity] duration-[${config.durationMs}ms] ${openClassForTailwind(config)}">
  ...
</div>`
      : `/* Tailwind CSS v4 + @starting-style & allow-discrete */
<div
  className="hidden opacity-0 transition-all transition-discrete duration-[${config.durationMs}ms] data-[open=true]:block data-[open=true]:opacity-100 starting:data-[open=true]:opacity-0 starting:data-[open=true]:translate-y-[${config.startTranslateY}px] starting:data-[open=true]:scale-[${config.startScale}]"
  data-open={open}
>
  ...
</div>`;

  return { css, react, tailwind };
}

function openClassForTailwind(config: EntryConfig): string {
  return config.calcSizeOffsetPx !== 0
    ? `h-0 data-[open=true]:[height:calc-size(auto,size+${config.calcSizeOffsetPx}px)]`
    : "h-0 data-[open=true]:h-auto";
}
