#!/usr/bin/env node
/**
 * Kinetic Photo MV — Fast Multi-Checkpoint Visual QC Runner
 *
 * Bundles your Remotion project ONCE and renders still PNGs at key frames (~15-20s total)
 * so you can inspect masking, 3D framing, and face-safe text placement before full MP4 render.
 *
 * Usage:
 *   node scripts/verify-frames.mjs --comp <CompositionId> --frames 525,960,1682,1790,2214 --out out/qc-frames
 */
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const getFlag = (name, fallback) => {
  const idx = args.indexOf(`--${name}`);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
};

const compId = getFlag("comp", "");
const framesArg = getFlag("frames", "60,300,600,900,1200");
const outDir = path.resolve(getFlag("out", path.join("out", "qc-frames")));
const entryPoint = path.resolve(getFlag("entry", path.join("src", "index.ts")));
const publicDir = path.resolve(getFlag("public", "public"));

if (!compId) {
  console.error(
    "Usage: node scripts/verify-frames.mjs --comp <CompositionId> --frames 525,960,1790 [--out out/qc-frames]",
  );
  process.exit(1);
}

const frames = framesArg
  .split(",")
  .map((s) => Number(s.trim()))
  .filter((n) => Number.isFinite(n) && n >= 0);

fs.mkdirSync(outDir, { recursive: true });

console.log(`Bundling once for ${frames.length}-point visual QC (${compId})...`);
const serveUrl = await bundle({ entryPoint, publicDir });
const comp = await selectComposition({ serveUrl, id: compId });

for (let i = 0; i < frames.length; i++) {
  const f = frames[i];
  const name = `qc-${String(i + 1).padStart(2, "0")}-f${String(f).padStart(4, "0")}.png`;
  const output = path.join(outDir, name);
  await renderStill({
    composition: comp,
    serveUrl,
    frame: f,
    output,
    chromiumOptions: { gl: "angle" },
  });
  console.log(`✅ ${name} (frame ${f})`);
}
console.log(`Done! Saved ${frames.length} QC frames to ${outDir}`);
