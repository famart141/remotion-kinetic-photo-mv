---
name: kinetic-photo-mv
description: >-
  End-to-end studio workflow for creating 1080x1920 @ 60fps multi-style 3D kinetic
  typography + photo music videos (VT / Reels / TikTok / Shorts) in Remotion.
  Combines zero-shake Steadicam 3D follow-camera choreography, exact Whisper word-level
  lyric sync, dual-model AI Text-Behind-Subject masking (RMBG-1.4 + MODNet), orbiting
  360° typography rings, split-screen photo knockout text, and fast GPU ANGLE rendering.
  Use whenever the user provides photos and a song (or YouTube link) and wants a
  cinematic 3D kinetic lyric + photo music video built in Remotion.
---

# Kinetic Photo MV — 3D Multi-Style Photo + Lyric Video Skill (Remotion)

Create cinema-grade vertical **1080×1920 @ 60fps** music videos that fuse personal photos (wedding, travel, portrait, lifestyle, couple, event) with **3D kinetic typography**, **Text-Behind-Subject depth masking**, **90° camera barrel rolls**, and **word-level Whisper vocal synchronization** in Remotion v4.

> **Core Design Philosophy:** 50/50 harmony between photography and kinetic typography. Every camera move follows the active lyric smoothly like a cinema Steadicam gimbal (zero harsh jitter), every word hits ~40ms ahead of the vocal onset for perceived dead-on sync, and faces are never accidentally covered by text.

---

## Bundled Building Blocks

- **Reusable Remotion 3D Engine (`./resources/`)**:
  - [mvCamera3D.tsx](./resources/mvCamera3D.tsx) — `FollowCam3D` (cinema gimbal 3D camera), `getSmoothBass` (20-frame Gaussian low-pass filter eliminating 60fps shake), `KineticWord3D` (critically-damped 3D extruded typography).
  - [mvPrimitives.tsx](./resources/mvPrimitives.tsx) — `TextBehindSubjectStage` (3-layer Z-depth compositor with full-bleed overscan), `StackedEchoText`, `OrbitingTextRing`, `OrbitingTextBox`, `SplitPhotoKnockout`, `ConcentricEchoTunnel`, `CutoutTapeWord`, `HandDrawnHeart`, `HandDrawnRing`.
  - [mvFonts.ts](./resources/mvFonts.ts) — Verified `@remotion/google-fonts` pairing (`Anton`, `Syne`, `Oswald`, `Cinzel`, `Instrument Serif`, `Caveat`, `Plus Jakarta Sans`, `JetBrains Mono`).
- **CLI Automation Scripts (`./scripts/`)**:
  - [prep-audio-envelope.mjs](./scripts/prep-audio-envelope.mjs) — Slices any audio/video segment into `audio.wav` and generates 60fps `AUDIO_RMS` + `AUDIO_BASS` arrays.
  - [transcribe-whisper.mjs](./scripts/transcribe-whisper.mjs) — Word-level Whisper transcription directly on the trimmed master `audio.wav`.
  - [cutout-subject.mjs](./scripts/cutout-subject.mjs) — Dual-model (`RMBG-1.4` + `MODNet` + flood-fill interior hole filler) alpha-channel subject cutout generator for `TextBehindSubjectStage`.
  - [generate-film-grain.mjs](./scripts/generate-film-grain.mjs) — Generates a fast GPU-friendly `384×384` 35mm PNG film grain tile (5× faster than CPU SVG `feTurbulence`).
  - [verify-frames.mjs](./scripts/verify-frames.mjs) — Multi-checkpoint `renderStill` visual QC runner.
- **Deep-Dive References (`./references/`)**:
  - [4-Act Choreography Blueprint](./references/architecture-4-acts.md)
  - [Zero-Shake 3D Gimbal Camera Guide](./references/camera-3d-gimbal.md)
  - [Dual-Model Subject Cutout Pipeline](./references/subject-cutout-pipeline.md)
  - [Exact Whisper Audio Sync Guide](./references/audio-sync-whisper.md)
  - [Fast GPU Render & Visual QC Guide](./references/render-optimization.md)

---

## Step-by-Step Production Workflow

### Step 1 — Gather Inputs & Curate Media (Never Modify Originals)
1. Confirm the user's **song** (local `.mp3`/`.wav`/`.mp4` or YouTube link via `yt-dlp`) and target **segment** (typically 40–60s: e.g., Bridge + Final Chorus).
2. Confirm the user's **photo folder**. Curate 15–24 high-impact photos telling a chronological emotional arc (atmosphere → key moments → emotional peak → finale).
3. Optimize copies into `public/photos/<slug>/01-name.jpg` ... (resize max side to `2200px`, JPEG `-q:v 2`) so Chromium decodes frames rapidly without ever touching the user's original files.
4. Generate a fast GPU film grain tile once:
   ```bash
   node scripts/generate-film-grain.mjs public/fx/film-grain.png
   ```

### Step 2 — Slice Master Audio & Extract Exact Word Timestamps
Read [audio-sync-whisper.md](./references/audio-sync-whisper.md) for full details.
1. Slice the exact song segment and extract 60fps `AUDIO_RMS` + `AUDIO_BASS`:
   ```bash
   node scripts/prep-audio-envelope.mjs <slug> --input "public/audio/<slug>/source.mp3" --start <startSec> --duration <durSec>
   ```
2. **CRITICAL:** Always run Whisper `small` directly on the **final trimmed `public/lyric/<slug>/audio.wav`** (never on an earlier un-trimmed slice, to prevent 0.3s–1.0s drift):
   ```bash
   node scripts/transcribe-whisper.mjs lyric/<slug> --audio audio.wav --model small --lang en
   ```
3. Lock every lyric word's `enterSec` to **`vocalOnsetSec - 0.04`** (30–50ms visual pre-roll so kinetic entrances land dead-on the perceived beat).

### Step 3 — Generate Subject Cutouts for Text-Behind-Subject Hero Shots
Read [subject-cutout-pipeline.md](./references/subject-cutout-pipeline.md) for full details.
1. Pick 4–6 hero portraits (especially for Chorus Drop, Orbiting Ring, and Grand Finale) and generate pixel-aligned transparent PNGs in `public/photos/<slug>/cutouts/`:
   ```bash
   node scripts/cutout-subject.mjs public/photos/<slug>/14-hero.jpg public/photos/<slug>/cutouts/14-hero.png
   ```
2. Visually inspect each cutout (especially dark hair, black hijabs, dark suits, or intricate floral backdrops) before rendering. The dual-model `RMBG-1.4` + `MODNet` + border flood-fill algorithm prevents interior holes automatically.

### Step 4 — Copy the 3D Engine & Choreograph 4 Acts
Read [architecture-4-acts.md](./references/architecture-4-acts.md) and [camera-3d-gimbal.md](./references/camera-3d-gimbal.md).
1. Copy `mvCamera3D.tsx`, `mvPrimitives.tsx`, and `mvFonts.ts` from `./resources/` into `src/projects/<slug>/`.
2. Structure the composition as 4 distinct `<Sequence>` acts matching the song's energy curve:
   - **Act 1 (Atmosphere & Build):** Soft atmospheric intro (`Cinzel` + italic serif + hand-drawn SVG accents) transitioning into a smooth 3D `FollowCam3D` floating photo gallery.
   - **Act 2 (3D Spatial Typography World):** Light-surface 90° barrel-roll gallery → Zoom-Through-`"O"` portal → dark starry 3D multi-plane world with +90° camera roll & climactic pre-drop slam.
   - **Act 3 (Chorus Drop & Depth Showcase):** `TextBehindSubjectStage` with `StackedEchoText`, `OrbitingTextBox`, `OrbitingTextRing` rotating 360° behind the subject, `ConcentricEchoTunnel`, silky photo-to-photo cross-dissolve (never dipping to black mid-phrase), and `SplitPhotoKnockout`.
   - **Act 4 (Ransom Tape & Grand Finale):** 3D `FollowCam3D` + `CutoutTapeWord` whip-ins, high-contrast `TextBehindSubjectStage` (placing foreground text cleanly over a bottom gradient scrim so it never hides behind heads), and a monumental `TextBehindSubjectStage` + `OrbitingTextRing` closing bookend.
3. **Remotion Strict Rules:**
   - Never use CSS `transition` or CSS `animation`; drive 100% of motion from `useCurrentFrame()`.
   - Always load assets via `staticFile()`.
   - Never feed raw unsmoothed `bassData[frame]` into camera Z/scale — always pass `getSmoothBass(bassData, globalFrame)`.
   - Never apply 10fps `useSketchWobble` to photo containers (only to hand-drawn SVG doodles).
   - Keep spring `damping: 20–22` (critically damped) so entrances feel punchy without oscillatory shake.

### Step 5 — Visual QC Checkpoints & Fast GPU Render
Read [render-optimization.md](./references/render-optimization.md) for full details.
1. Run TypeScript check:
   ```bash
   npm run typecheck
   ```
2. Render 6–8 key verification frames (hero cutouts, rotated 90° text margins, face-safe text placement, chorus drop, finale) in ~15–20 seconds:
   ```bash
   node scripts/verify-frames.mjs --comp <CompositionId> --frames 525,960,1682,1790,1985,2214,2250,2945 --out out/qc-frames
   ```
3. Visually inspect every PNG: verify zero face obstruction, zero text edge clipping on 1080px width, razor-sharp cutout edges, and zero 3D background border leaks. Fix and re-check before full render.
4. Render the master `1080×1920 @ 60fps` MP4 with GPU ANGLE acceleration:
   ```bash
   npx remotion render <CompositionId> out/<slug>-mv.mp4 --gl=angle --concurrency=8 --codec=h264 --crf=18 --pixel-format=yuv420p
   ```
5. Verify the rendered MP4 stream metadata with `ffprobe` (`1080×1920`, `60fps`, `h264`, `aac 48000Hz stereo`, exact duration).
