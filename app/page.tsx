"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Layers,
  ChevronsUpDown,
  Bell,
  PanelBottom,
  Gauge,
  ShieldCheck,
  Sparkles,
  Plus,
  Trash2,
} from "lucide-react";
import {
  auditEntryConfig,
  EASING_OPTIONS,
  evaluateEntryTimeline,
  generateEntryCode,
  type ComponentKind,
  type EasingPreset,
  type EntryConfig,
} from "@/lib/entryEngine";
import { BUILTIN_PRESETS } from "@/lib/presets";
import { soundEngine } from "@/lib/renderjoy/sound-engine";
import { SpatialEntryStage } from "@/components/renderjet/SpatialEntryStage";
import { EntryTimelineChart } from "@/components/EntryTimelineChart";
import { EntryCodeExport } from "@/components/EntryCodeExport";

const API_BASE = "http://127.0.0.1:8106";

const KIND_ITEMS: { kind: ComponentKind; label: string; icon: React.ReactNode }[] = [
  { kind: "dialog", label: "Dialog", icon: <Layers className="h-4 w-4" /> },
  { kind: "accordion", label: "Auto Height", icon: <ChevronsUpDown className="h-4 w-4" /> },
  { kind: "toast", label: "Toast Stack", icon: <Bell className="h-4 w-4" /> },
  { kind: "drawer", label: "Drawer", icon: <PanelBottom className="h-4 w-4" /> },
];

export default function EntryLabPage() {
  const [dark, setDark] = useState(false);
  const [audioOn, setAudioOn] = useState(true);
  const [activeTab, setActiveTab] = useState<"studio" | "audit" | "export">("studio");
  const [slowMo, setSlowMo] = useState<number>(1);
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [presets, setPresets] = useState<EntryConfig[]>(BUILTIN_PRESETS);
  const [config, setConfig] = useState<EntryConfig>(BUILTIN_PRESETS[0]);
  const [apiStatus, setApiStatus] = useState<"online" | "local">("local");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    soundEngine.enabled = audioOn;
  }, [audioOn]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/presets`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setPresets(data);
          setApiStatus("online");
        }
      })
      .catch(() => {
        if (active) setApiStatus("local");
      });
    return () => {
      active = false;
    };
  }, []);

  const timeline = useMemo(() => evaluateEntryTimeline(config), [config]);
  const findings = useMemo(() => auditEntryConfig(config), [config]);
  const codeBundle = useMemo(() => generateEntryCode(config), [config]);

  const passCount = findings.filter((f) => f.severity === "pass").length;
  const auditScore = Math.round((passCount / findings.length) * 100);

  const filteredPresets = presets.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.kind.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectKind = (kind: ComponentKind) => {
    soundEngine.play("click");
    const matching = presets.find((p) => p.kind === kind);
    if (matching) {
      setConfig(matching);
    } else {
      setConfig((prev) => ({ ...prev, kind }));
    }
    setIsOpen(true);
  };

  const savePresetToApi = async () => {
    soundEngine.play("enter");
    const custom: EntryConfig = {
      ...config,
      id: `custom-${Date.now()}`,
      name: `${config.name} Copy`,
    };
    setPresets((prev) => [custom, ...prev]);
    try {
      const res = await fetch(`${API_BASE}/api/presets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(custom),
      });
      if (res.ok) setApiStatus("online");
    } catch {
      // keep local preset
    }
  };

  const deletePreset = async (id: string) => {
    soundEngine.play("exit");
    setPresets((prev) => prev.filter((p) => p.id !== id));
    try {
      await fetch(`${API_BASE}/api/presets/${id}`, { method: "DELETE" });
    } catch {
      // ignore if offline
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top SaaS Pill Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111214] text-[#C7F241] dark:bg-[#C7F241] dark:text-[#111214]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight">EntryLab</span>
                <span className="rounded-full bg-[#C7F241] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#111214]">
                  TS · CSS 2026
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink-muted)]">
                @starting-style · allow-discrete · interpolate-size
              </p>
            </div>
          </div>

          {/* Center Pill Tabs */}
          <nav className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface-muted)] p-1">
            {(["studio", "audit", "export"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  soundEngine.play("click");
                  setActiveTab(tab);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize transition ${
                  activeTab === tab
                    ? "bg-[#111214] text-white dark:bg-[#C7F241] dark:text-[#111214]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:inline-flex rounded-full border border-[var(--border)] bg-[var(--surface-muted)] p-0.5">
              {[0.25, 0.5, 1].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => {
                    soundEngine.play("toggle");
                    setSlowMo(speed);
                  }}
                  className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                    slowMo === speed
                      ? "bg-[#111214] text-white dark:bg-[#C7F241] dark:text-[#111214]"
                      : "text-[var(--ink-muted)]"
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>

            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1 text-[11px] font-medium">
              <span
                className={`h-2 w-2 rounded-full ${
                  apiStatus === "online" ? "bg-emerald-500" : "bg-amber-400"
                }`}
              />
              FastAPI {apiStatus}
            </span>

            <button
              type="button"
              onClick={() => setAudioOn((v) => !v)}
              aria-label="Toggle RenderJoy audio"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] transition hover:bg-[var(--surface-muted)]"
            >
              {audioOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.play("toggle");
                setDark((v) => !v);
              }}
              aria-label="Toggle color theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] transition hover:bg-[var(--surface-muted)]"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace with Slim Icon Rail */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 gap-5 px-4 py-6 sm:px-6">
        {/* Slim Vertical Icon Rail */}
        <aside className="hidden lg:flex flex-col items-center gap-2 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-2 self-start sticky top-20">
          {KIND_ITEMS.map((item) => {
            const active = config.kind === item.kind;
            return (
              <button
                key={item.kind}
                type="button"
                title={item.label}
                onClick={() => selectKind(item.kind)}
                className={`flex h-11 w-11 items-center justify-center rounded-2xl transition ${
                  active
                    ? "bg-[#111214] text-[#C7F241] dark:bg-[#C7F241] dark:text-[#111214]"
                    : "text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {item.icon}
              </button>
            );
          })}
        </aside>

        {/* Content Bento Column */}
        <div className="flex-1 space-y-5">
          {/* 4-Card KPI Strip */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span>Entry Duration</span>
                <Gauge className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight">
                {config.durationMs}ms
              </p>
              <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                Exit: {config.exitDurationMs}ms · {slowMo}x playback
              </p>
            </div>

            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span>Discrete Exit</span>
                <Layers className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight">
                {config.allowDiscrete ? "allow-discrete" : "Snaps 0ms"}
              </p>
              <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                @starting-style: {config.startingStyle ? "Active" : "Disabled"}
              </p>
            </div>

            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span>Intrinsic Sizing</span>
                <ChevronsUpDown className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight">
                {config.interpolateSize ? "allow-keywords" : "numeric-only"}
              </p>
              <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                calc-size offset: +{config.calcSizeOffsetPx}px
              </p>
            </div>

            <div className="rounded-3xl border border-[var(--border)] bg-[#C7F241]/25 p-4 dark:bg-[#C7F241]/15">
              <div className="flex items-center justify-between text-xs font-medium">
                <span>Spec Audit Score</span>
                <ShieldCheck className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight">{auditScore}%</p>
              <p className="mt-1 text-[11px] opacity-80">
                {passCount}/{findings.length} native CSS checks passing
              </p>
            </div>
          </section>

          {/* Studio Grid */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* Left Inspector Panel */}
            <div className="space-y-4 xl:col-span-4">
              <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold tracking-tight">
                    Transition Controls
                  </h2>
                  <button
                    type="button"
                    onClick={savePresetToApi}
                    className="inline-flex items-center gap-1 rounded-full bg-[#111214] px-3 py-1 text-[11px] font-medium text-white transition hover:opacity-90 dark:bg-[#C7F241] dark:text-[#111214]"
                  >
                    <Plus className="h-3 w-3" />
                    Save Preset
                  </button>
                </div>

                {/* Component Kind Pills */}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {KIND_ITEMS.map((item) => (
                    <button
                      key={item.kind}
                      type="button"
                      onClick={() => selectKind(item.kind)}
                      className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs font-medium transition ${
                        config.kind === item.kind
                          ? "border-[#111214] bg-[#111214] text-white dark:border-[#C7F241] dark:bg-[#C7F241] dark:text-[#111214]"
                          : "border-[var(--border)] bg-[var(--surface-muted)]/60 hover:bg-[var(--surface-muted)]"
                      }`}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  ))}
                </div>

                {/* Native CSS Feature Toggles */}
                <div className="mt-4 space-y-2.5 border-t border-[var(--border)] pt-4">
                  <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border)] px-3 py-2 text-xs">
                    <span className="font-medium">@starting-style</span>
                    <input
                      type="checkbox"
                      checked={config.startingStyle}
                      onChange={(e) => {
                        soundEngine.play("toggle");
                        setConfig((c) => ({ ...c, startingStyle: e.target.checked }));
                      }}
                      className="h-4 w-4 accent-[#111214]"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border)] px-3 py-2 text-xs">
                    <span className="font-medium">transition-behavior: allow-discrete</span>
                    <input
                      type="checkbox"
                      checked={config.allowDiscrete}
                      onChange={(e) => {
                        soundEngine.play("toggle");
                        setConfig((c) => ({ ...c, allowDiscrete: e.target.checked }));
                      }}
                      className="h-4 w-4 accent-[#111214]"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border)] px-3 py-2 text-xs">
                    <span className="font-medium">interpolate-size: allow-keywords</span>
                    <input
                      type="checkbox"
                      checked={config.interpolateSize}
                      onChange={(e) => {
                        soundEngine.play("toggle");
                        setConfig((c) => ({ ...c, interpolateSize: e.target.checked }));
                      }}
                      className="h-4 w-4 accent-[#111214]"
                    />
                  </label>
                </div>

                {/* Sliders */}
                <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-4 text-xs">
                  <div>
                    <div className="flex justify-between font-medium">
                      <span>Enter Duration</span>
                      <span className="font-mono">{config.durationMs}ms</span>
                    </div>
                    <input
                      type="range"
                      min={100}
                      max={900}
                      step={20}
                      value={config.durationMs}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, durationMs: Number(e.target.value) }))
                      }
                      className="mt-1.5 w-full accent-[#111214] dark:accent-[#C7F241]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-medium">
                      <span>Exit Duration</span>
                      <span className="font-mono">{config.exitDurationMs}ms</span>
                    </div>
                    <input
                      type="range"
                      min={80}
                      max={800}
                      step={20}
                      value={config.exitDurationMs}
                      onChange={(e) =>
                        setConfig((c) => ({
                          ...c,
                          exitDurationMs: Number(e.target.value),
                        }))
                      }
                      className="mt-1.5 w-full accent-[#111214] dark:accent-[#C7F241]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-medium">
                      <span>Start TranslateY</span>
                      <span className="font-mono">{config.startTranslateY}px</span>
                    </div>
                    <input
                      type="range"
                      min={-24}
                      max={40}
                      step={2}
                      value={config.startTranslateY}
                      onChange={(e) =>
                        setConfig((c) => ({
                          ...c,
                          startTranslateY: Number(e.target.value),
                        }))
                      }
                      className="mt-1.5 w-full accent-[#111214] dark:accent-[#C7F241]"
                    />
                  </div>

                  <div>
                    <label className="block font-medium">Easing Curve</label>
                    <select
                      value={config.easing}
                      onChange={(e) =>
                        setConfig((c) => ({
                          ...c,
                          easing: e.target.value as EasingPreset,
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-medium"
                    >
                      {EASING_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Saved Presets List */}
              <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">Presets</h3>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter..."
                    className="w-32 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1 text-xs outline-none"
                  />
                </div>
                <div className="mt-3 space-y-2">
                  {filteredPresets.map((p) => (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between rounded-2xl border px-3 py-2 text-xs transition ${
                        config.id === p.id
                          ? "border-[#111214] bg-[#C7F241]/25 font-semibold dark:border-[#C7F241]"
                          : "border-[var(--border)] hover:bg-[var(--surface-muted)]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.play("click");
                          setConfig(p);
                        }}
                        className="flex-1 text-left"
                      >
                        <span>{p.name}</span>
                        <span className="ml-2 font-mono text-[10px] text-[var(--ink-muted)]">
                          {p.kind}
                        </span>
                      </button>
                      {p.id.startsWith("custom-") && (
                        <button
                          type="button"
                          onClick={() => deletePreset(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="ml-2 text-[var(--ink-muted)] hover:text-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Stage + Chart + Audit + Export */}
            <div className="space-y-5 xl:col-span-8">
              <SpatialEntryStage
                config={config}
                slowMoFactor={slowMo}
                isOpen={isOpen}
                onToggleOpen={setIsOpen}
              />

              {(activeTab === "studio" || activeTab === "audit") && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <EntryTimelineChart points={timeline} />

                  <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
                    <h3 className="text-sm font-semibold tracking-tight">
                      Spec &amp; Fallback Audit
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Real-time verification against CSS Display &amp; Sizing specs
                    </p>
                    <div className="mt-4 space-y-2.5">
                      {findings.map((f) => (
                        <div
                          key={f.id}
                          className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-semibold">{f.rule}</span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                f.severity === "pass"
                                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                  : f.severity === "warn"
                                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                    : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                              }`}
                            >
                              {f.severity}
                            </span>
                          </div>
                          <p className="mt-1 text-[var(--ink-muted)]">{f.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {(activeTab === "studio" || activeTab === "export") && (
                <EntryCodeExport bundle={codeBundle} />
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Signature Multi-Column Footer with Oversized Animated Brand Wordmark */}
      <footer className="mt-10 border-t border-[var(--border)] bg-[var(--surface)] pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-8 pb-10 sm:grid-cols-4">
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2 font-bold">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#111214] text-[#C7F241] dark:bg-[#C7F241] dark:text-[#111214]">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                EntryLab
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                Native CSS <code>@starting-style</code>,{" "}
                <code>allow-discrete</code> &amp; <code>interpolate-size</code>{" "}
                visual workbench.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Primitives
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>@starting-style</li>
                <li>allow-discrete</li>
                <li>interpolate-size</li>
                <li>calc-size(auto)</li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Packages
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>RenderJet Stage</li>
                <li>RenderJoy Audio</li>
                <li>FastAPI Preset API</li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Ecosystem
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>Next.js 15 + TypeScript</li>
                <li>Tailwind CSS v4 Ready</li>
                <li>MIT Open Source</li>
              </ul>
            </div>
          </div>

          <div className="overflow-hidden border-t border-[var(--border)] pt-6 text-center">
            <div className="animated-wordmark select-none text-[clamp(3.5rem,14vw,11rem)] font-black leading-[0.88] tracking-tighter">
              ENTRYLAB
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
