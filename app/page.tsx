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
  Plus,
  Trash2,
  ShieldCheck,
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
import { EntryLabLogo } from "@/components/EntryLabLogo";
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
      // keep local
    }
  };

  const deletePreset = async (id: string) => {
    soundEngine.play("exit");
    setPresets((prev) => prev.filter((p) => p.id !== id));
    try {
      await fetch(`${API_BASE}/api/presets/${id}`, { method: "DELETE" });
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Animated Apple Liquid Glass Mesh Backdrop */}
      <div className="liquid-backdrop">
        <div className="liquid-orb-1" />
        <div className="liquid-orb-2" />
      </div>

      {/* Floating Dynamic-Capsule Glass Header */}
      <header className="sticky top-4 z-40 mx-auto w-full max-w-6xl px-4">
        <div className="liquid-glass-strong flex flex-wrap items-center justify-between gap-3 rounded-full px-4 py-2.5">
          <div className="flex items-center gap-3">
            <EntryLabLogo size={36} />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight">EntryLab</span>
                <span className="apple-mono rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                  Liquid Glass · TS
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink-muted)]">
                @starting-style · allow-discrete · interpolate-size
              </p>
            </div>
          </div>

          {/* Center Component Switcher Dock */}
          <div className="hidden md:flex items-center gap-1 rounded-full border border-white/60 bg-white/40 p-1 dark:border-white/10 dark:bg-white/5">
            {KIND_ITEMS.map((item) => {
              const active = config.kind === item.kind;
              return (
                <button
                  key={item.kind}
                  type="button"
                  onClick={() => selectKind(item.kind)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-[#0071E3] text-white shadow-sm"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:inline-flex rounded-full border border-white/60 bg-white/40 p-0.5 dark:border-white/10 dark:bg-white/5">
              {[0.25, 0.5, 1].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => {
                    soundEngine.play("toggle");
                    setSlowMo(speed);
                  }}
                  className={`apple-mono rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    slowMo === speed
                      ? "bg-[#0071E3] text-white"
                      : "text-[var(--ink-muted)]"
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>

            <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/45 px-3 py-1 text-[11px] font-medium dark:border-white/10 dark:bg-white/5">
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
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/50 transition hover:scale-105 dark:border-white/10 dark:bg-white/10"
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
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/50 transition hover:scale-105 dark:border-white/10 dark:bg-white/10"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Immersive Glass Workspace */}
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 pt-8 pb-6">
        {/* Hero Stage First */}
        <SpatialEntryStage
          config={config}
          slowMoFactor={slowMo}
          isOpen={isOpen}
          onToggleOpen={setIsOpen}
        />

        {/* Glass Bento Workbench Below Stage */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Controls + Presets */}
          <div className="space-y-6 lg:col-span-5">
            <div className="liquid-glass rounded-[28px] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold tracking-tight">
                    CSS Primitive Controls
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Toggle native rules to observe live behavior
                  </p>
                </div>
                <button
                  type="button"
                  onClick={savePresetToApi}
                  className="inline-flex items-center gap-1 rounded-full bg-[#0071E3] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:brightness-110"
                >
                  <Plus className="h-3 w-3" />
                  Save
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/60 bg-white/45 px-3.5 py-2.5 text-xs dark:border-white/10 dark:bg-white/5">
                  <span className="apple-mono font-medium">@starting-style</span>
                  <input
                    type="checkbox"
                    checked={config.startingStyle}
                    onChange={(e) => {
                      soundEngine.play("toggle");
                      setConfig((c) => ({ ...c, startingStyle: e.target.checked }));
                    }}
                    className="h-4 w-4 accent-[#0071E3]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/60 bg-white/45 px-3.5 py-2.5 text-xs dark:border-white/10 dark:bg-white/5">
                  <span className="apple-mono font-medium">
                    transition-behavior: allow-discrete
                  </span>
                  <input
                    type="checkbox"
                    checked={config.allowDiscrete}
                    onChange={(e) => {
                      soundEngine.play("toggle");
                      setConfig((c) => ({ ...c, allowDiscrete: e.target.checked }));
                    }}
                    className="h-4 w-4 accent-[#0071E3]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/60 bg-white/45 px-3.5 py-2.5 text-xs dark:border-white/10 dark:bg-white/5">
                  <span className="apple-mono font-medium">
                    interpolate-size: allow-keywords
                  </span>
                  <input
                    type="checkbox"
                    checked={config.interpolateSize}
                    onChange={(e) => {
                      soundEngine.play("toggle");
                      setConfig((c) => ({ ...c, interpolateSize: e.target.checked }));
                    }}
                    className="h-4 w-4 accent-[#0071E3]"
                  />
                </label>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-900/10 pt-4 text-xs dark:border-white/10">
                <div>
                  <div className="flex justify-between font-medium">
                    <span>Enter</span>
                    <span className="apple-mono">{config.durationMs}ms</span>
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
                    className="mt-1.5 w-full accent-[#0071E3]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-medium">
                    <span>Exit</span>
                    <span className="apple-mono">{config.exitDurationMs}ms</span>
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
                    className="mt-1.5 w-full accent-[#0071E3]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-medium">
                    <span>Offset Y</span>
                    <span className="apple-mono">{config.startTranslateY}px</span>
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
                    className="mt-1.5 w-full accent-[#0071E3]"
                  />
                </div>

                <div>
                  <label className="block font-medium">Easing</label>
                  <select
                    value={config.easing}
                    onChange={(e) =>
                      setConfig((c) => ({
                        ...c,
                        easing: e.target.value as EasingPreset,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-white/60 bg-white/60 px-2.5 py-1.5 text-xs font-medium dark:border-white/10 dark:bg-white/10"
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

            {/* Presets Glass Card */}
            <div className="liquid-glass rounded-[28px] p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Saved Glass Presets</h3>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter..."
                  className="w-32 rounded-full border border-white/60 bg-white/50 px-3 py-1 text-xs outline-none dark:border-white/10 dark:bg-white/5"
                />
              </div>

              <div className="mt-3 space-y-2">
                {filteredPresets.map((p) => (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between rounded-2xl border px-3.5 py-2 text-xs transition ${
                      config.id === p.id
                        ? "border-[#0071E3] bg-sky-500/15 font-semibold"
                        : "border-white/50 bg-white/35 hover:bg-white/60 dark:border-white/10 dark:bg-white/5"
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
                      <span className="apple-mono ml-2 text-[10px] text-[var(--ink-muted)]">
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

          {/* Right Column: Telemetry, Spec Audit & Code Export */}
          <div className="space-y-6 lg:col-span-7">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <EntryTimelineChart points={timeline} />

              <div className="liquid-glass rounded-[28px] p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold tracking-tight">
                      Spec Audit
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {passCount}/{findings.length} checks passing
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {auditScore}%
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {findings.map((f) => (
                    <div
                      key={f.id}
                      className="rounded-2xl border border-white/60 bg-white/45 p-3 text-xs dark:border-white/10 dark:bg-white/5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="apple-mono font-semibold">{f.rule}</span>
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

            <EntryCodeExport bundle={codeBundle} />
          </div>
        </section>
      </main>

      {/* Refractive Liquid Glass Footer */}
      <footer className="mt-10 border-t border-white/50 bg-white/30 backdrop-blur-2xl pt-10 dark:border-white/10 dark:bg-slate-950/35">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid grid-cols-2 gap-8 pb-8 sm:grid-cols-4">
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2.5 font-semibold">
                <EntryLabLogo size={28} />
                EntryLab
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                Apple Liquid Glass workbench for native CSS{" "}
                <code className="apple-mono">@starting-style</code>,{" "}
                <code className="apple-mono">allow-discrete</code> &amp;{" "}
                <code className="apple-mono">interpolate-size</code>.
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
                Architecture
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>Next.js 15 + TypeScript</li>
                <li>SF Pro System Typography</li>
                <li>MIT Open Source</li>
              </ul>
            </div>
          </div>

          <div className="overflow-hidden border-t border-white/40 pt-6 text-center dark:border-white/10">
            <div className="liquid-wordmark select-none text-[clamp(3.5rem,14vw,11rem)] font-black leading-[0.88] tracking-tighter">
              ENTRYLAB
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
