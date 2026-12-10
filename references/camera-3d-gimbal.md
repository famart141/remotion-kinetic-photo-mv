# Zero-Shake 3D Gimbal Camera & Smooth Typography Guide

A common failure mode in Remotion music videos is **photo jitter / camera shaking** caused by raw 60fps audio reactivity, low-damping springs, or multi-harmonic handheld noise.

## The 3 Root Causes of Shaking (and How This Engine Eliminates Them)

| Root Cause | What Goes Wrong | V3 Zero-Shake Solution |
| :--- | :--- | :--- |
| **Raw `bassData[frame]`** | Unsmoothed 1-frame bass values jump rapidly at 60fps, causing visible photo vibration when mapped to `translateZ` or `scale`. | Pass every bass value through `getSmoothBass(bassData, globalFrame)` — a **20-frame Gaussian low-pass filter** (`exp(-k²/28)`). Keep Z-breath gentle (`<= 14px`) and photo scale breath `<= 0.008`. |
| **10fps Wobble on Photos** | Applying `useSketchWobble` to photo containers makes photos look jerky/stuttering. | Use `useSketchWobble` **only** on hand-drawn SVG chalk doodles (`HandDrawnHeart`, `HandDrawnRing`). Keep all photo frames on pure monotonic eased curves (`EASE_SMOOTH`). |
| **Bouncy Springs & Multi-Harmonic Drift** | `damping: 12–14` causes visible overshoot/oscillation on text; high-frequency `sin(sec * 2.3)` handheld noise looks shaky. | Use critically-damped springs (`damping: 20–22`) on `KineticWord3D`, `StackedEchoText`, `ConcentricEchoTunnel`, and `CutoutTapeWord`. Restrict `FollowCam3D` float to a single ultra-low-frequency Steadicam drift (`sin(sec * 0.62) * 3px`). |

## Preventing 3D Parallax Edge Leaks (`TextBehindSubjectStage`)

When tilting a 3-layer Z-depth scene (`rotateY(±3.8deg)`, `rotateX(±1.4deg)`):
1. **Background Photo (`translateZ(-55px)`):** Must be overscaled (`bgScale * 1.16`, minimum `bgScale >= 1.18`) so corners never pull inside the `1080×1920` viewport.
2. **Dimming Overlay:** If placed inside the rotated `translateZ(-55px)` layer, **scale it by `1.65`** (`transform: "scale(1.65)"`) — otherwise its unscaled 1080×1920 rectangle edges appear as a faint box frame inside the video!
3. **Foreground Cutout (`translateZ(+36px)`):** Use `fgScale = bgScale * 1.025` and keep vertical pan subtle (`panY: [6, -6]`) so the bottom/side edges of the transparent subject PNG never lift into view.
4. **Background inside `FollowCam3D`:** Any full-bleed backdrop recessed at `translateZ(-90px)` inside a tilting `FollowCam3D` should use `scale(1.52)` or higher.
