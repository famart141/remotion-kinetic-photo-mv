# Exact Word-Level Whisper Audio Synchronization Guide

Perceived synchronization is what separates an amateur lyric video from a studio music video. Even a `0.3s` offset feels noticeably "off-beat".

## Golden Rules for Zero-Drift Sync

1. **Trim First, Transcribe Second (Never Reverse!):**
   - First slice the exact master audio segment with `scripts/prep-audio-envelope.mjs` into `public/lyric/<slug>/audio.wav`.
   - Then run Whisper **`small`** (never `tiny`, which frequently drifts by 0.2s–0.8s on musical backing tracks) **directly on that final `audio.wav`**.
2. **Apply a 30–50ms Visual Pre-Roll (`-0.04s`):**
   - Human vision registers a kinetic spring entrance as "dead-on beat" when the motion begins **30–50 milliseconds before** the acoustic vocal onset (`enterSec = vocalOnsetSec - 0.04`).
   - Example: If Whisper reports `"marry"` at `37.88s` and `"you"` at `38.74s`, trigger `"MARRY"` at `37.84s` and `"YOU"` at `38.70s`.
3. **Progressive Multi-Word Reveals:**
   - Instead of popping a full 4-word line at once, reveal each word or beat-phrase progressively (`JUST` → `SAY` → `I` → `do`, or `SOMETHING` → `DUMB` → `TO DO`, or `MARRY` → `YOU`) matched to exact Whisper word timestamps.
4. **Sync `<Sequence>` Act Boundaries to Exact Musical Downbeats:**
   - Compute exact integer frame boundaries (`Math.round(sec * 60)`) and pass `globalFrom` into each Act component so `getSmoothBass(bassData, globalFrom + frame)` always samples the exact global audio frame.

## Commands

```bash
# 1. Slice audio & generate 60fps AUDIO_RMS + AUDIO_BASS
node scripts/prep-audio-envelope.mjs <slug> --input "public/audio/<slug>/source.mp3" --start 170.2 --duration 56.5 --fps 60

# 2. Run word-level Whisper small on the final trimmed audio.wav
node scripts/transcribe-whisper.mjs lyric/<slug> --audio audio.wav --model small --lang en
```
