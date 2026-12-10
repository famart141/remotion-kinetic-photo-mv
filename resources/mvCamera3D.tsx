import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface Shot3D {
  /** Time in local seconds where this 3D camera pose lands */
  atSec: number;
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  scale?: number;
  ease?: "whip" | "snap" | "smooth" | "linear";
}

/**
 * 20-frame Gaussian/exponential low-pass filter on bassData so audio-reactivity feels
 * like a silky cinema gimbal breath — ZERO high-frequency frame-to-frame jitter/shaking!
 */
export function getSmoothBass(bassData: number[], frame: number): number {
  if (!bassData || bassData.length === 0) return 0.25;
  let sum = 0;
  let wSum = 0;
  for (let k = -10; k <= 10; k++) {
    const idx = Math.max(0, Math.min(bassData.length - 1, frame + k));
    const w = Math.exp(-(k * k) / 28);
    sum += (bassData[idx] ?? 0) * w;
    wSum += w;
  }
  return wSum > 0 ? sum / wSum : 0.25;
}

const getEase = (mode?: Shot3D["ease"]) => {
  switch (mode) {
    case "whip":
      // Silky cinema glide (dynamic but never harsh/jittery)
      return Easing.bezier(0.55, 0, 0.18, 1);
    case "snap":
      return Easing.bezier(0.2, 1, 0.32, 1);
    case "linear":
      return Easing.linear;
    case "smooth":
    default:
      return Easing.bezier(0.38, 0, 0.22, 1);
  }
};

export function sampleCamera3D(sec: number, shots: Shot3D[]) {
  if (shots.length === 0) {
    return { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, scale: 1, vel: 0 };
  }
  const sorted = [...shots].sort((a, b) => a.atSec - b.atSec);
  if (sec <= sorted[0].atSec) {
    const s = sorted[0];
    return {
      x: s.x ?? 0,
      y: s.y ?? 0,
      z: s.z ?? 0,
      rx: s.rx ?? 0,
      ry: s.ry ?? 0,
      rz: s.rz ?? 0,
      scale: s.scale ?? 1,
      vel: 0,
    };
  }
  const last = sorted[sorted.length - 1];
  if (sec >= last.atSec) {
    return {
      x: last.x ?? 0,
      y: last.y ?? 0,
      z: last.z ?? 0,
      rx: last.rx ?? 0,
      ry: last.ry ?? 0,
      rz: last.rz ?? 0,
      scale: last.scale ?? 1,
      vel: 0,
    };
  }

  let idx = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (sec >= sorted[i].atSec && sec <= sorted[i + 1].atSec) {
      idx = i;
      break;
    }
  }
  const a = sorted[idx];
  const b = sorted[idx + 1];
  const span = Math.max(0.08, b.atSec - a.atSec);
  const rawT = (sec - a.atSec) / span;
  const easing = getEase(b.ease);
  const t = easing(rawT);

  const tPrev = easing(Math.max(0, rawT - 0.04));
  const tNext = easing(Math.min(1, rawT + 0.04));
  const slope = Math.abs(tNext - tPrev) / 0.08;
  const dist =
    Math.hypot((b.x ?? 0) - (a.x ?? 0), (b.y ?? 0) - (a.y ?? 0)) +
    Math.abs((b.z ?? 0) - (a.z ?? 0)) * 0.7 +
    Math.abs((b.rz ?? 0) - (a.rz ?? 0)) * 9 +
    Math.abs((b.ry ?? 0) - (a.ry ?? 0)) * 8;
  const vel = (dist / (span * 60)) * slope;

  return {
    x: interpolate(t, [0, 1], [a.x ?? 0, b.x ?? 0]),
    y: interpolate(t, [0, 1], [a.y ?? 0, b.y ?? 0]),
    z: interpolate(t, [0, 1], [a.z ?? 0, b.z ?? 0]),
    rx: interpolate(t, [0, 1], [a.rx ?? 0, b.rx ?? 0]),
    ry: interpolate(t, [0, 1], [a.ry ?? 0, b.ry ?? 0]),
    rz: interpolate(t, [0, 1], [a.rz ?? 0, b.rz ?? 0]),
    scale: interpolate(t, [0, 1], [a.scale ?? 1, b.scale ?? 1]),
    vel,
  };
}

/**
 * Silky Cinema-Gimbal 3D Follow-Camera.
 * Smoothly tracks text-to-text targets with zero micro-jitter or camera shake.
 */
export const FollowCam3D: React.FC<{
  shots: Shot3D[];
  smoothBass?: number;
  perspective?: number;
  handheld?: number;
  audioPunch?: number;
  maxMotionBlur?: number;
  children: React.ReactNode;
}> = ({
  shots,
  smoothBass = 0.3,
  perspective = 1050,
  handheld = 0.5,
  audioPunch = 0.5,
  maxMotionBlur = 4.2,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const cam = sampleCamera3D(sec, shots);

  // Single ultra-low-frequency Steadicam float — zero jitter/shaking!
  const driftX = Math.sin(sec * 0.62) * 3.0 * handheld;
  const driftY = Math.cos(sec * 0.52) * 2.4 * handheld;
  const driftRx = Math.sin(sec * 0.58) * 0.45 * handheld;
  const driftRy = Math.cos(sec * 0.48) * 0.65 * handheld;
  const driftRz = Math.sin(sec * 0.44) * 0.25 * handheld;

  // Gentle low-passed bass breathing (never jarring!)
  const zBreath = Math.max(0, smoothBass - 0.52) * 14 * audioPunch;
  const motionBlur = Math.min(maxMotionBlur, Math.max(0, (cam.vel - 22) * 0.11));

  return (
    <AbsoluteFill
      style={{
        perspective: `${perspective}px`,
        perspectiveOrigin: "50% 50%",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          transformStyle: "preserve-3d",
          transform: `translate3d(${(cam.x + driftX).toFixed(2)}px, ${(cam.y + driftY).toFixed(2)}px, ${(cam.z + zBreath).toFixed(2)}px) rotateX(${(cam.rx + driftRx).toFixed(2)}deg) rotateY(${(cam.ry + driftRy).toFixed(2)}deg) rotateZ(${(cam.rz + driftRz).toFixed(2)}deg) scale(${cam.scale.toFixed(4)})`,
          filter: motionBlur > 0.35 ? `blur(${motionBlur.toFixed(2)}px)` : undefined,
          willChange: "transform",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * 3D Spatial Kinetic Word with silky critically-damped entrance (zero bouncy jitter),
 * crisp 3D extruded shadow layers, and smooth 3D Z-recede exit.
 */
export const KineticWord3D: React.FC<{
  children: React.ReactNode;
  enterSec: number;
  exitSec?: number;
  mode?: "flip-up" | "swing-left" | "swing-right" | "zoom-slam" | "drop-in";
  x?: number;
  y?: number;
  z?: number;
  baseRotateZ?: number;
  extrudeColor?: string;
  extrudeDepth?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  enterSec,
  exitSec,
  mode = "flip-up",
  x = 0,
  y = 0,
  z = 0,
  baseRotateZ = 0,
  extrudeColor = "rgba(8,8,10,0.88)",
  extrudeDepth = 6,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const localFrame = frame - Math.round(enterSec * fps);

  if (localFrame < -2) return null;

  // Higher damping (22) = silky editorial snap without vibrating/shaking overshoot
  const sp = spring({
    frame: Math.max(0, localFrame),
    fps,
    config: { damping: 22, stiffness: 185, mass: 0.85 },
  });

  const exitP =
    exitSec !== undefined
      ? interpolate(sec, [exitSec - 0.28, exitSec + 0.14], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.55, 0, 0.2, 1),
        })
      : 0;

  if (exitP >= 0.99) return null;

  let dx = 0;
  let dy = 0;
  let dz = 0;
  let rx = 0;
  let ry = 0;
  let sc = 1;

  if (mode === "flip-up") {
    rx = interpolate(sp, [0, 1], [-68, 0]);
    dy = interpolate(sp, [0, 1], [65, 0]);
    dz = interpolate(sp, [0, 1], [-110, 0]);
  } else if (mode === "swing-left") {
    ry = interpolate(sp, [0, 1], [-58, 0]);
    dx = interpolate(sp, [0, 1], [-140, 0]);
    dz = interpolate(sp, [0, 1], [-90, 0]);
  } else if (mode === "swing-right") {
    ry = interpolate(sp, [0, 1], [58, 0]);
    dx = interpolate(sp, [0, 1], [140, 0]);
    dz = interpolate(sp, [0, 1], [-90, 0]);
  } else if (mode === "zoom-slam") {
    dz = interpolate(sp, [0, 1], [240, 0]);
    sc = interpolate(sp, [0, 1], [1.32, 1]);
    rx = interpolate(sp, [0, 1], [16, 0]);
  } else if (mode === "drop-in") {
    dy = interpolate(sp, [0, 1], [-110, 0]);
    rx = interpolate(sp, [0, 1], [56, 0]);
    dz = interpolate(sp, [0, 1], [95, 0]);
  }

  const exZ = exitP * -220;
  const exRx = exitP * 40;
  const exOpacity = Math.min(1, sp * 2.0) * (1 - exitP);
  const enterBlur = localFrame < 8 ? Math.max(0, (1 - localFrame / 8) * 6) : 0;

  const layers: string[] = [];
  for (let d = 1; d <= extrudeDepth; d++) {
    layers.push(`${d * 1.4}px ${d * 1.6}px 0 ${extrudeColor}`);
  }
  layers.push(`0 ${extrudeDepth * 2 + 10}px 32px rgba(0,0,0,0.62)`);

  return (
    <div
      style={{
        position: "absolute",
        transformStyle: "preserve-3d",
        opacity: exOpacity,
        transform: `translate3d(${(x + dx).toFixed(1)}px, ${(y + dy).toFixed(1)}px, ${(z + dz + exZ).toFixed(1)}px) rotateX(${(rx + exRx).toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${baseRotateZ}deg) scale(${sc.toFixed(4)})`,
        textShadow: extrudeDepth > 0 ? layers.join(", ") : undefined,
        filter: enterBlur > 0.35 ? `blur(${enterBlur.toFixed(1)}px)` : undefined,
        willChange: "transform, opacity",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
