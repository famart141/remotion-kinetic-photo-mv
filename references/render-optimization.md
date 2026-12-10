# Fast GPU Render & 8-Point Visual QC Guide

Rendering a 56.5-second `1080×1920 @ 60fps` (3,390 frames) 3D Remotion composition can take ~28 minutes if unoptimized, or **~5 minutes** with these optimizations.

## 1. Replace CPU SVG `feTurbulence` Grain with a Pre-Rendered PNG Tile (~5× Speedup)

- SVG `<feTurbulence>` recomputes Perlin noise on the CPU for every single frame at 1080×1920.
- Instead, generate a lightweight `384×384` grayscale noise PNG once (`node scripts/generate-film-grain.mjs public/fx/film-grain.png`) and tile it via CSS `backgroundImage` + `backgroundRepeat: "repeat"` with a deterministic `backgroundPosition` shift every 2 frames (`grainSeed = Math.floor(frame / 2)`).
- This turns film grain into a virtually free GPU texture blit.

## 2. Optimize Source Photos Before Bundling

- Resize user photos so the longest edge is `<= 2200px` (`-q:v 2` JPEG). Decoding 24MB raw DSLR JPEGs on every frame wastes memory and slows Chromium dramatically.

## 3. Always Run 8-Point Visual QC Before Full Render (~18 seconds)

Use `scripts/verify-frames.mjs` (bundles once via `@remotion/bundler` + `renderStill`) to inspect:
1. Act 1B 3D card + kinetic typography framing
2. Act 2A 90° barrel roll margins (verify wide words do not clip the 1080px edges)
3. Act 2B pre-drop climax hit
4. Act 3A Chorus Drop `TextBehindSubjectStage` cutout mask (zoom in on dark hair/hijab edges)
5. Act 3C `OrbitingTextRing` behind subject (verify zero 3D edge border leaks)
6. Act 3E hero portrait cross-dissolve frames (verify faces are 100% uncovered by text)
7. Act 4A/4B `CutoutTapeWord` whip-in framing
8. Act 4C/4E dual-layer visibility & finale balance

## 4. Recommended Master Render Command

```bash
npx remotion render <CompositionId> out/<slug>-mv.mp4 \
  --gl=angle \
  --concurrency=8 \
  --codec=h264 \
  --crf=18 \
  --pixel-format=yuv420p
```

- `--gl=angle`: Hardware-accelerated WebGL/3D CSS compositing on Windows/macOS.
- `--concurrency=8`: Scales across CPU/GPU threads (lower to `4` on low-RAM machines).
- `--crf=18 --pixel-format=yuv420p`: Visually lossless H.264 with 100% compatibility across TikTok, Instagram Reels, YouTube Shorts, iOS, and Android.

## 5. Final Stream Verification (`ffprobe`)

```bash
ffprobe -v error -show_entries format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels -of default=noprint_wrappers=1 out/<slug>-mv.mp4
```

Confirm: `1080×1920`, `60/1` fps, `h264`, `aac` `48000` Hz stereo (`2` channels), and exact expected duration.
