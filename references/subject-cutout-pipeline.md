# Dual-Model AI Subject Cutout Pipeline (Text-Behind-Subject)

True **Text-Behind-Subject** compositing requires pixel-aligned transparent PNG cutouts of your subjects so giant kinetic typography or 360° orbiting rings pass physically *behind* the people while remaining crisp *in front* of the background.

## Why Single-Model Cutouts Often Fail on Wedding / Event Portraits

- **`briaai/RMBG-1.4` alone:** Super crisp around clothing embroidery, flowers, and general objects, **but** can punch translucent holes inside dark black hijabs, black hair, or velvet suits against dark floral backdrops.
- **`Xenova/modnet` alone:** Purpose-trained for human portrait matting (keeps dark hair & hijabs 100% solid!), **but** can soften fine lower-body embroidery or accessories.

## The Studio Solution (`scripts/cutout-subject.mjs`)

Our bundled script runs **both models** locally via `@huggingface/transformers` (ONNX Runtime, works cleanly on Node 20–24 without native `sharp` build issues) and fuses them intelligently:

1. **Model 1 (`briaai/RMBG-1.4`)** produces crisp object/clothing alpha (`r`).
2. **Model 2 (`Xenova/modnet`)** produces solid human head/hair/hijab alpha (`m`). Note: `Xenova/modnet` expects `{ input: pixel_values }`.
3. **Zone-Aware Fusion:**
   - Upper `45%` (head, hijab, hair, shoulders): trusts `MODNet` to eliminate background flower bleed while keeping dark hair/hijabs solid (`m > 160 ? Math.max(m, r) : m`).
   - Lower `55%` (suits, gowns, embroidery): unions both models (`Math.max(m, Math.round(r * 0.92))`).
4. **Border Flood-Fill Interior Hole Filling:** Flood-fills background pixels (`alpha < 120`) inward from all 4 image borders. Any enclosed interior pocket not reachable from the border is filled to `255` solid — guaranteeing zero holes inside dark clothing or headwear.
5. **Subtle Edge Feather + S-Curve Matte:** Applies a 3×3 weighted smoothing kernel and contrast matte curve (`<32 → 0`, `>222 → 255`) to eliminate jagged fringes.

## Usage

Install `@huggingface/transformers` once (in your project or a scratch tool directory), then run:

```bash
node scripts/cutout-subject.mjs public/photos/<slug>/14-hero.jpg public/photos/<slug>/cutouts/14-hero.png
```

Always visually inspect the resulting cutout rendered inside `TextBehindSubjectStage` (using `scripts/verify-frames.mjs`) before running the full MP4 render.
