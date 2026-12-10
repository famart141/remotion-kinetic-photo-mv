# 4-Act Multi-Style Kinetic MV Choreography Blueprint

This blueprint synthesizes 8 classic kinetic typography styles into one cohesive 45–60 second vertical (`1080×1920 @ 60fps`) music video structure that pairs 50/50 with personal photography.

## Energy & Contrast Arc (Dark ↔ Light Editorial Rhythm)

| Act | Song Section | Surface Tone | Visual Styles Used | Motion Feel |
| :--- | :--- | :--- | :--- | :--- |
| **Act 1A** | Soft Intro / Bridge Start | Dark Moody | Atmospheric Cinema Titles (`Cinzel` + Italic Serif) + Hand-Drawn SVG Doodles | Slow hypnotic Ken Burns + subtle 3D tilt |
| **Act 1B** | Pre-Chorus / Build 1 | Dark Obsidian | 3D Floating Framed Cards + `FollowCam3D` tracking `KineticWord3D` | Smooth gimbal push/pan from word to word |
| **Act 2A** | Build 2 (Editorial Twist) | Warm Ivory Paper (`#EFE8DC`) | Framed Gallery Wall + **-90° Barrel Roll** + **Zoom-Through-`"O"` Portal** | Dynamic 3D rotation into full-bleed reveal |
| **Act 2B** | Pre-Drop Escalation | Deep Starry Night (`#06070C`) | Multi-Plane 3D Typography World + **+90° Wing Roll** + Pre-Drop Slam | Escalating Z-push climaxing into Chorus |
| **Act 3** | **Chorus Drop (Peak)** | Dark ↔ Ivory Split | `TextBehindSubjectStage` + `StackedEchoText` + `OrbitingTextBox` + `OrbitingTextRing` (360° behind subject) + `ConcentricEchoTunnel` + Cross-Dissolve Hero Portraits + `SplitPhotoKnockout` | High-impact 3D depth parallax & kinetic cuts |
| **Act 4** | Verse/Chorus 2 → Finale | Moody Film → Grand Finale | `CutoutTapeWord` ransom-note strips on `FollowCam3D` → `TextBehindSubjectStage` (foreground + background dual text) → Monumental `OrbitingTextRing` + `StackedEchoText` closing bookend | Energetic whip-ins resolving into timeless cinema fade |

## Critical Framing & Readability Rules

1. **Never Cover Faces:** On portrait photos, inspect where the subject's eyes sit:
   - If the photo has clean upper headroom/sky, place bold 3D typography in the upper third (`y = -420` to `-460`) over a subtle top gradient scrim.
   - If the subject fills the upper half, place typography cleanly over the torso/lower third (`y = +80` to `+420`) over a bottom gradient scrim.
2. **Smooth Photo-to-Photo Cross-Dissolves (No Black Blink):**
   - When switching between two full-bleed photos mid-phrase (e.g., `"I THINK"` → `"I WANNA"`), keep Photo 1 mounted underneath for 8–10 frames while Photo 2 dissolves from `opacity: 0 → 1` directly on top of it. Never unmount Photo 1 on the exact frame Photo 2 starts fading in from a black background.
3. **Dual-Layer Visibility on Text-Behind-Subject:**
   - When giant `StackedEchoText` sits behind a couple's heads, raise `yOffset` (e.g. `-555`) so the top row remains legible above the crown, AND pair it with crisp foreground `KineticWord3D` over a bottom gradient scrim so no lyric is ever hidden behind the subjects.
4. **90° Rotated Camera Framing Check:**
   - Remember that inside `FollowCam3D`, `translate3d(x, y, z)` runs *before* `rotateZ(rz)`. After a `-90deg` roll, adjust `cam.x` and `scale` (typically `0.85–0.92`) so wide headlines never clip the left/right 1080px screen edges.
