# Kinetic Photo MV — AI Agent Skill for Remotion

> Create cinema-grade **1080×1920 @ 60fps** multi-style **3D kinetic typography + photo music videos** (TikTok, Instagram Reels, YouTube Shorts) directly with your AI coding agent and [Remotion v4](https://remotion.dev).

## What This Skill Builds

Turn any folder of personal photos (wedding, travel, couple, portrait, lifestyle, event) + any song into a smooth, 60fps vertical music video featuring:

- **Zero-Shake Steadicam 3D Follow-Camera (`FollowCam3D`)**: Smoothly tracks 3D spatial typography word-to-word using a 20-frame Gaussian low-pass audio filter (`getSmoothBass`) and critically-damped springs (`damping: 20–22`) — zero harsh jitter or camera shake.
- **True Text-Behind-Subject 3D Depth Masking (`TextBehindSubjectStage`)**: Dual-model AI subject cutout pipeline (**`briaai/RMBG-1.4` + `Xenova/modnet` + border flood-fill hole filler**) keeps dark hair, hijabs, and dark suits 100% solid so giant stacked typography and 360° orbiting rings pass physically *behind* people.
- **Exact Word-Level Whisper Sync**: Transcribes the final trimmed master `audio.wav` with Whisper `small` and locks kinetic entrances with a `40ms` visual pre-roll so every word lands dead-on beat.
- **4-Act Multi-Style Choreography**:
  1. **Act 1 — Atmospheric Cinema & 3D Floating Cards** (`Cinzel`, italic serif, hand-drawn SVG accents, smooth 3D follow-cam)
  2. **Act 2 — 3D Gallery Wall, ±90° Barrel Rolls & Zoom-Through-`"O"` Portal** (warm ivory paper ↔ starry 3D world)
  3. **Act 3 — Chorus Drop Depth Showcase** (`TextBehindSubjectStage`, `StackedEchoText`, `OrbitingTextBox`, 360° `OrbitingTextRing`, `ConcentricEchoTunnel`, smooth photo cross-dissolves, `SplitPhotoKnockout`)
  4. **Act 4 — Ransom Tape Whip-Ins & Grand Finale** (`CutoutTapeWord`, dual-layer foreground/background visibility, closing cinema bookend)
- **Fast GPU Rendering (~5× Speedup)**: Uses a pre-rendered `384×384` PNG 35mm film grain tile instead of CPU SVG `feTurbulence`, `--gl=angle --concurrency=8`, and an 8-point `renderStill` visual QC workflow.

---

## Installation

### Option 1 — Universal Skills CLI
```bash
npx skills add famart141/remotion-kinetic-photo-mv
```

### Option 2 — Antigravity / Workspace Skill
Clone or copy this repository into either:
- **Project workspace:** `.agents/skills/kinetic-photo-mv/`
- **Global Antigravity config:** `~/.gemini/config/skills/kinetic-photo-mv/`

### Option 3 — Claude Code / Cursor / Codex
Copy the folder into your agent's skills directory (e.g. `.claude/skills/kinetic-photo-mv/` or `.cursor/skills/kinetic-photo-mv/`).

---

## Repository Structure

```text
remotion-kinetic-photo-mv/
├── SKILL.md                              # Main Agent Skill instructions & workflow
├── README.md                             # Project overview & installation guide
├── LICENSE                               # MIT License
├── references/                           # Progressive-disclosure technical guides
│   ├── architecture-4-acts.md            # 4-Act multi-style choreography blueprint
│   ├── camera-3d-gimbal.md               # Zero-shake 3D gimbal & overscan rules
│   ├── subject-cutout-pipeline.md        # Dual-model RMBG-1.4 + MODNet cutout guide
│   ├── audio-sync-whisper.md             # Exact word-level Whisper sync & pre-roll
│   └── render-optimization.md            # Fast GPU ANGLE render & 8-point visual QC
├── resources/                            # Drop-in Remotion TypeScript 3D building blocks
│   ├── mvCamera3D.tsx                    # FollowCam3D, getSmoothBass, KineticWord3D
│   ├── mvPrimitives.tsx                  # TextBehindSubjectStage, OrbitingTextRing, SplitPhotoKnockout, etc.
│   └── mvFonts.ts                        # Verified @remotion/google-fonts pairing
└── scripts/                              # Generic CLI helper scripts
    ├── prep-audio-envelope.mjs           # FFmpeg audio slicer + 60fps RMS/Bass extractor
    ├── transcribe-whisper.mjs            # Word-level Whisper transcription
    ├── cutout-subject.mjs                # Dual-model AI alpha cutout CLI
    ├── generate-film-grain.mjs           # Zero-dependency 35mm PNG grain tile generator
    └── verify-frames.mjs                 # Multi-checkpoint renderStill QC runner
```

---

## Prerequisites

- **Node.js 20+** and a **Remotion v4** project (`remotion`, `@remotion/cli`, `@remotion/media`, `@remotion/google-fonts`, `@remotion/captions`, `@remotion/whisper-webgpu`)
- **FFmpeg** & **FFprobe** in `PATH`
- Optional: `@huggingface/transformers` (for local AI subject cutouts via `scripts/cutout-subject.mjs`)

---

## Example Prompts

Once installed, prompt your AI agent naturally:

- *"Use the `kinetic-photo-mv` skill to turn my photos in `./my-photos` and `song.mp3` (from 02:10 to 03:00) into a 1080x1920 @ 60fps 3D kinetic lyric video."*
- *"Buat video lirik foto 3D 60fps pakai skill `kinetic-photo-mv` dengan foto-foto di folder `D:\Photos\Holiday` dan lagu ini, lengkap dengan efek teks di belakang objek dan sinkronisasi lirik presisi."*

---

## License

MIT — free to use, customize, and share.
