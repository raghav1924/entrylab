import test from "node:test";
import assert from "node:assert/strict";
import {
  auditEntryConfig,
  evaluateEntryTimeline,
  generateEntryCode,
} from "../lib/entryEngine.ts";
import { BUILTIN_PRESETS } from "../lib/presets.ts";

test("evaluateEntryTimeline models exit snap when allowDiscrete is false", () => {
  const base = { ...BUILTIN_PRESETS[0], allowDiscrete: false };
  const timeline = evaluateEntryTimeline(base);
  const exitPoints = timeline.filter((p) => p.phase === "exit");
  assert.ok(exitPoints.length > 0);
  assert.equal(exitPoints[0].opacity, 0);
});

test("auditEntryConfig flags missing @starting-style and interpolate-size", () => {
  const brokenDialog = {
    ...BUILTIN_PRESETS[0],
    startingStyle: false,
    allowDiscrete: false,
  };
  const findings = auditEntryConfig(brokenDialog);
  assert.ok(findings.some((f) => f.severity === "error" && f.rule === "@starting-style"));
  assert.ok(
    findings.some(
      (f) => f.severity === "warn" && f.rule === "transition-behavior: allow-discrete"
    )
  );
});

test("generateEntryCode emits @starting-style, allow-discrete, and interpolate-size", () => {
  const dialogBundle = generateEntryCode(BUILTIN_PRESETS[0]);
  assert.match(dialogBundle.css, /@starting-style/);
  assert.match(dialogBundle.css, /allow-discrete/);
  assert.match(dialogBundle.tailwind, /transition-discrete/);

  const accordionBundle = generateEntryCode(BUILTIN_PRESETS[1]);
  assert.match(accordionBundle.css, /interpolate-size:\s*allow-keywords/);
  assert.match(accordionBundle.css, /calc-size\(auto/);
});
