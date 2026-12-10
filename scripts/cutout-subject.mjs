#!/usr/bin/env node
/**
 * Kinetic Photo MV — Dual-Model AI Subject Cutout Generator
 *
 * Combines briaai/RMBG-1.4 (crisp clothing/detail edges) + Xenova/modnet
 * (solid portrait matting for dark hair/hijabs/suits) + border flood-fill
 * interior hole filling + subtle edge feathering.
 *
 * Requires: npm install @huggingface/transformers
 *
 * Usage:
 *   node scripts/cutout-subject.mjs <input.jpg> <output.png>
 */
import { AutoModel, AutoProcessor, RawImage, env } from "@huggingface/transformers";
import fs from "node:fs";
import path from "node:path";

env.allowLocalModels = false;

const [srcPath, outPath] = process.argv.slice(2);
if (!srcPath || !outPath) {
  console.error("Usage: node scripts/cutout-subject.mjs <input.jpg> <output.png>");
  process.exit(1);
}

fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });

const image = await RawImage.fromURL(path.resolve(srcPath));
const W = image.width;
const H = image.height;

// 1. briaai/RMBG-1.4 — sharp edges on clothing, accessories & silhouette
console.log("Running briaai/RMBG-1.4...");
const rmbgModel = await AutoModel.from_pretrained("briaai/RMBG-1.4", {
  config: { model_type: "custom" },
});
const rmbgProc = await AutoProcessor.from_pretrained("briaai/RMBG-1.4", {
  config: {
    do_normalize: true,
    do_pad: false,
    do_rescale: true,
    do_resize: true,
    image_mean: [0.5, 0.5, 0.5],
    feature_extractor_type: "ImageFeatureExtractor",
    image_std: [1, 1, 1],
    resample: 2,
    rescale_factor: 0.00392156862745098,
    size: { width: 1024, height: 1024 },
  },
});
const { pixel_values: rmbgInput } = await rmbgProc(image);
const { output: rmbgOut } = await rmbgModel({ input: rmbgInput });
const rmbgMask = await RawImage.fromTensor(rmbgOut[0].mul(255).to("uint8")).resize(W, H);

// 2. Xenova/modnet — specialized human portrait matting (zero holes in dark hair/hijab/suits)
console.log("Running Xenova/modnet...");
const modModel = await AutoModel.from_pretrained("Xenova/modnet", { dtype: "fp32" });
const modProc = await AutoProcessor.from_pretrained("Xenova/modnet");
const { pixel_values: modInput } = await modProc(image);
const { output: modOut } = await modModel({ input: modInput });
const modMask = await RawImage.fromTensor(modOut[0].mul(255).to("uint8")).resize(W, H);

// 3. Zone-aware alpha fusion
const fusedAlpha = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) {
  const m = modMask.data[i];
  const r = rmbgMask.data[i];
  const y = Math.floor(i / W);

  if (y < H * 0.45) {
    // Head & shoulders: prioritize MODNet to prevent holes in dark hair/hijabs
    fusedAlpha[i] = m > 160 ? Math.max(m, r) : m;
  } else {
    // Torso & lower clothing: union for crisp fabric/embroidery detail
    fusedAlpha[i] = Math.max(m, Math.round(r * 0.92));
  }
}

// 4. Border flood-fill interior hole filling (seals any enclosed holes inside subjects)
const bgVisited = new Uint8Array(W * H);
const queue = new Int32Array(W * H);
let qHead = 0;
let qTail = 0;

const pushBg = (idx) => {
  if (!bgVisited[idx] && fusedAlpha[idx] < 120) {
    bgVisited[idx] = 1;
    queue[qTail++] = idx;
  }
};

for (let x = 0; x < W; x++) {
  pushBg(x);
  pushBg((H - 1) * W + x);
}
for (let y = 0; y < H; y++) {
  pushBg(y * W);
  pushBg(y * W + (W - 1));
}

while (qHead < qTail) {
  const cur = queue[qHead++];
  const cx = cur % W;
  const cy = (cur - cx) / W;
  if (cx > 0) pushBg(cur - 1);
  if (cx < W - 1) pushBg(cur + 1);
  if (cy > 0) pushBg(cur - W);
  if (cy < H - 1) pushBg(cur + W);
}

for (let i = 0; i < W * H; i++) {
  if (!bgVisited[i] && fusedAlpha[i] < 240) {
    fusedAlpha[i] = 255;
  }
}

// 5. Subtle 3x3 edge feathering + crisp S-curve matte
const finalAlpha = new Uint8Array(W * H);
for (let y = 1; y < H - 1; y++) {
  for (let x = 1; x < W - 1; x++) {
    const idx = y * W + x;
    const avg =
      (fusedAlpha[idx] * 4 +
        fusedAlpha[idx - 1] +
        fusedAlpha[idx + 1] +
        fusedAlpha[idx - W] +
        fusedAlpha[idx + W]) /
      8;
    finalAlpha[idx] = avg < 32 ? 0 : avg > 222 ? 255 : Math.round(((avg - 32) / 190) * 255);
  }
}

const outRgba = image.rgba();
for (let i = 0; i < W * H; i++) {
  outRgba.data[i * 4 + 3] = finalAlpha[i];
}

await outRgba.save(path.resolve(outPath));
console.log(`✅ Saved razor-clean alpha cutout: ${outPath} (${W}x${H})`);
