"use client";

import React, { useState } from "react";
import { Check, Copy, Code2 } from "lucide-react";
import type { GeneratedCodeBundle } from "@/lib/entryEngine";
import { soundEngine } from "@/lib/renderjoy/sound-engine";

interface EntryCodeExportProps {
  bundle: GeneratedCodeBundle;
}

export function EntryCodeExport({ bundle }: EntryCodeExportProps) {
  const [tab, setTab] = useState<"css" | "react" | "tailwind">("css");
  const [copied, setCopied] = useState(false);

  const activeCode = bundle[tab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      soundEngine.play("copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="liquid-glass rounded-[28px] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-[#0071E3] dark:text-sky-400" />
          <h3 className="text-sm font-semibold tracking-tight">
            Zero-Runtime Code Export
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full border border-white/60 bg-white/50 p-1 dark:border-white/10 dark:bg-white/5">
            {(["css", "react", "tailwind"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  soundEngine.play("click");
                  setTab(key);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  tab === key
                    ? "bg-[#0071E3] text-white shadow-sm"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {key === "css" ? "Native CSS" : key === "react" ? "React JSX" : "Tailwind v4"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="liquid-glass-strong inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition hover:scale-[1.02]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      <pre className="apple-mono mt-4 max-h-72 overflow-auto rounded-2xl border border-white/15 bg-slate-950/90 p-4 text-xs leading-relaxed text-sky-50 shadow-inner">
        <code>{activeCode}</code>
      </pre>
    </div>
  );
}
