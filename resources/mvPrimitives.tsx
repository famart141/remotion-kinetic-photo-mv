import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MV_FONTS } from "./mvFonts";

export const EASE_WHIP = Easing.bezier(0.76, 0, 0.14, 1);
export const EASE_SNAP = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_SMOOTH = Easing.bezier(0.22, 1, 0.36, 1);

/**
 * Deterministic 10fps hand-drawn "boil/wobble" offset inspired by Coldplay "Something Just Like This"
 * and Alfie Templeman "Run To Tomorrow".
 */
export function useSketchWobble(frame: number, seed = 1, intensity = 1) {
  const step = Math.floor(frame / 6); // 10fps @ 60fps composition
  const s = (step + 1) * 37.13 + seed * 19.7;
  const dx = Math.sin(s * 1.7) * 2.2 * intensity;
  const dy = Math.cos(s * 2.3) * 2.0 * intensity;
  const rot = Math.sin(s * 3.1) * 1.15 * intensity;
  return { dx, dy, rot };
}

/**
 * Ref #8 (SONNY - Overtime): True Text-Behind-Subject 3-Layer Depth Compositor.
 * Layer 1: Full background photo
 * Layer 2: Giant kinetic typography / orbiting ring / stacked echo (BEHIND the couple!)
 * Layer 3: Pixel-aligned transparent subject cutout PNG (IN FRONT of the typography!)
 */
export const TextBehindSubjectStage: React.FC<{
  photoSrc: string;
  cutoutSrc: string;
  focalPoint?: string;
  scaleFrom?: number;
  scaleTo?: number;
  durationFrames: number;
  localFrame: number;
  bassKick?: number;
  colorGrade?: string;
  dimBackground?: number;
  enable3DParallax?: boolean;
  behindContent: React.ReactNode;
  frontOverlay?: React.ReactNode;
}> = ({
  photoSrc,
  cutoutSrc,
  focalPoint = "50% 25%",
  scaleFrom = 1.08,
  scaleTo = 1.15,
  durationFrames,
  localFrame,
  bassKick = 0,
  colorGrade = "contrast(1.08) saturate(1.06)",
  dimBackground = 0.28,
  enable3DParallax = true,
  behindContent,
  frontOverlay,
}) => {
  const p = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames)));
  const eased = EASE_SMOOTH(p);
  // Silky Steadicam glide: pure monotonic ease + ultra-gentle bass breathing (zero shaking!)
  const safeBreath = Math.min(0.008, Math.max(0, bassKick) * 0.006);
  const bgScale = Math.max(1.18, interpolate(eased, [0, 1], [scaleFrom + 0.08, scaleTo + 0.08])) * (1 + safeBreath);
  const fgScale = bgScale * 1.025;
  const panY = interpolate(eased, [0, 1], [6, -6]);
  const camRy = enable3DParallax ? interpolate(eased, [0, 1], [-3.8, 3.8]) : 0;
  const camRx = enable3DParallax ? interpolate(eased, [0, 1], [1.4, -1.4]) : 0;
  const entryFade = interpolate(localFrame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_SMOOTH,
  });
  const entryZ = enable3DParallax
    ? interpolate(localFrame, [0, 18], [-45, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASE_SNAP,
      })
    : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#06070A",
        overflow: "hidden",
        perspective: enable3DParallax ? "1200px" : undefined,
        perspectiveOrigin: "50% 45%",
        opacity: entryFade,
      }}
    >
      <AbsoluteFill
        style={{
          transformStyle: enable3DParallax ? "preserve-3d" : undefined,
          transform: enable3DParallax
            ? `translate3d(0, 0, ${entryZ.toFixed(1)}px) rotateX(${camRx.toFixed(2)}deg) rotateY(${camRy.toFixed(2)}deg)`
            : undefined,
        }}
      >
        {/* Layer 1: Original Full Photo (recessed at Z = -55px) */}
        <AbsoluteFill style={{ transform: enable3DParallax ? "translateZ(-55px)" : undefined }}>
          <Img
            src={staticFile(photoSrc)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: focalPoint,
              transform: `translate3d(0, ${panY.toFixed(2)}px, 0) scale(${(bgScale * 1.16).toFixed(4)})`,
              filter: `${colorGrade} brightness(${(1 - dimBackground * 0.65).toFixed(2)})`,
            }}
          />
          {dimBackground > 0 && (
            <AbsoluteFill
              style={{
                backgroundColor: `rgba(6, 7, 12, ${dimBackground * 0.55})`,
                transform: "scale(1.65)",
              }}
            />
          )}
        </AbsoluteFill>

        {/* Layer 2: Giant Kinetic Typography Placed Physically BEHIND the Subject (Z = -12px) */}
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            transform: enable3DParallax ? "translateZ(-12px)" : undefined,
            transformStyle: "preserve-3d",
          }}
        >
          {behindContent}
        </AbsoluteFill>

        {/* Layer 3: Transparent Subject Cutout PNG (Couple Stands Proud in Front at Z = +36px!) */}
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            transform: enable3DParallax ? "translateZ(36px)" : undefined,
          }}
        >
          <Img
            src={staticFile(cutoutSrc)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: focalPoint,
              transform: `translate3d(0, ${panY.toFixed(2)}px, 0) scale(${fgScale.toFixed(4)})`,
              filter: `${colorGrade} drop-shadow(0 16px 36px rgba(0,0,0,0.58))`,
            }}
          />
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Optional Layer 4: Front Graphic Accents */}
      {frontOverlay && <AbsoluteFill>{frontOverlay}</AbsoluteFill>}
    </AbsoluteFill>
  );
};

/**
 * Ref #6 (Kensington - Bats) & Ref #8 (SONNY - Overtime):
 * Multi-row Stacked Echo Typography (outline rows above & below a blazing solid center row).
 */
export const StackedEchoText: React.FC<{
  text: string;
  rows?: number;
  fontSize?: number;
  solidColor?: string;
  outlineColor?: string;
  localFrame: number;
  fps: number;
  activeRowIndex?: number;
  letterSpacing?: string;
  yOffset?: number;
}> = ({
  text,
  rows = 5,
  fontSize = 152,
  solidColor = "#FAF7F0",
  outlineColor = "rgba(232, 188, 110, 0.88)",
  localFrame,
  fps,
  activeRowIndex,
  letterSpacing = "0.02em",
  yOffset = -120,
}) => {
  const centerIdx = activeRowIndex ?? Math.floor(rows / 2);
  const slam = spring({
    frame: Math.max(0, localFrame),
    fps,
    config: { damping: 20, stiffness: 190, mass: 0.78 },
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translate3d(0, ${yOffset}px, 0) scale(${interpolate(slam, [0, 1], [1.28, 1]).toFixed(4)})`,
      }}
    >
      {Array.from({ length: rows }).map((_, i) => {
        const dist = Math.abs(i - centerIdx);
        const rowDelay = dist * 4;
        const rowP = spring({
          frame: Math.max(0, localFrame - rowDelay),
          fps,
          config: { damping: 20, stiffness: 175, mass: 0.75 },
        });
        const isSolid = i === centerIdx;
        const spreadY = (i - centerIdx) * interpolate(rowP, [0, 1], [-18, 0]);
        const opacity = Math.min(1, rowP * 1.4) * (isSolid ? 1 : Math.max(0.38, 0.92 - dist * 0.2));

        return (
          <div
            key={i}
            style={{
              fontFamily: MV_FONTS.impact,
              fontSize,
              lineHeight: 0.88,
              letterSpacing,
              textTransform: "uppercase",
              whiteSpace: "nowrap",
              color: isSolid ? solidColor : "transparent",
              WebkitTextStroke: isSolid ? "0px transparent" : `2.5px ${outlineColor}`,
              opacity,
              transform: `translate3d(0, ${spreadY.toFixed(2)}px, 0)`,
              textShadow: isSolid ? "0 10px 36px rgba(0,0,0,0.55)" : "none",
            }}
          >
            {text}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Ref #8 (SONNY - Overtime): Circular Orbiting Ring Typography rotating 360° behind/around subject.
 */
export const OrbitingTextRing: React.FC<{
  text: string;
  radius?: number;
  fontSize?: number;
  color?: string;
  frame: number;
  speedDegPerFrame?: number;
  centerY?: number;
  ringCount?: number;
}> = ({
  text,
  radius = 320,
  fontSize = 44,
  color = "#F3C668",
  frame,
  speedDegPerFrame = 0.85,
  centerY = 690,
  ringCount = 2,
}) => {
  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <defs>
        {Array.from({ length: ringCount }).map((_, idx) => {
          const r = radius - idx * 64;
          return (
            <path
              key={idx}
              id={`orbit-ring-${idx}-${radius}`}
              d={`M 540,${centerY - r} A ${r},${r} 0 1,1 539.9,${centerY - r} Z`}
            />
          );
        })}
      </defs>
      {Array.from({ length: ringCount }).map((_, idx) => {
        const r = radius - idx * 64;
        const circumference = 2 * Math.PI * r;
        const curSize = idx === 0 ? fontSize : Math.round(fontSize * 0.78);
        const unit = `${text}  •  `;
        const estUnitPx = unit.length * curSize * 0.62;
        const reps = Math.max(2, Math.floor((circumference * 0.96) / Math.max(80, estUnitPx)));
        const repeated = unit.repeat(reps).trimEnd();
        const dir = idx % 2 === 0 ? 1 : -1;
        const rot = frame * speedDegPerFrame * dir * (idx === 0 ? 1 : 1.35);
        return (
          <g key={idx} transform={`rotate(${rot.toFixed(2)} 540 ${centerY})`}>
            <text
              fill={idx === 0 ? color : "#FAF7F0"}
              fontFamily={MV_FONTS.condensed}
              fontWeight={700}
              fontSize={curSize}
              letterSpacing="0.14em"
              opacity={idx === 0 ? 0.96 : 0.72}
            >
              <textPath
                href={`#orbit-ring-${idx}-${radius}`}
                startOffset="0%"
                textLength={Math.round(circumference * 0.95)}
                lengthAdjust="spacing"
              >
                {repeated}
              </textPath>
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Ref #8 (SONNY - Overtime): Animated Framing Box Typography crawling around a rectangular photo frame.
 */
export const OrbitingTextBox: React.FC<{
  text: string;
  frame: number;
  color?: string;
  top?: number;
  height?: number;
  insetX?: number;
}> = ({ text, frame, color = "#F3C668", top = 460, height = 740, insetX = 88 }) => {
  const w = 1080 - insetX * 2;
  const h = height;
  const x0 = insetX;
  const y0 = top;
  const offset = (frame * 6) % 800;
  const repeated = `${text}  •  `.repeat(6);

  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <defs>
        <path
          id={`orbit-box-path-${top}`}
          d={`M ${x0},${y0} L ${x0 + w},${y0} L ${x0 + w},${y0 + h} L ${x0},${y0 + h} Z`}
        />
      </defs>
      <rect
        x={x0 - 18}
        y={y0 - 18}
        width={w + 36}
        height={h + 36}
        fill="none"
        stroke={color}
        strokeWidth="2"
        opacity="0.35"
      />
      <text
        fill={color}
        fontFamily={MV_FONTS.impact}
        fontSize="44"
        letterSpacing="0.14em"
      >
        <textPath href={`#orbit-box-path-${top}`} startOffset={`-${offset}px`}>
          {repeated}
        </textPath>
      </text>
    </svg>
  );
};

/**
 * Ref #8 (SONNY - Overtime): Split-Screen Photo-Inside-Text Knockout Mask ("MAN IT'S HARD TO HOLD").
 * Top half shows a crisp photo; bottom half is warm archival white with giant letters filled by a live moving photo!
 */
export const SplitPhotoKnockout: React.FC<{
  topPhotoSrc: string;
  maskPhotoSrc: string;
  lines: string[];
  localFrame: number;
  fps: number;
  splitBg?: string;
}> = ({
  topPhotoSrc,
  maskPhotoSrc,
  lines,
  localFrame,
  fps,
  splitBg = "#F6F1E7",
}) => {
  const reveal = spring({
    frame: Math.max(0, localFrame),
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.85 },
  });
  const topScale = 1.04 + localFrame * 0.0008;
  const maskPan = -40 + localFrame * 0.7;
  const splitSlide = interpolate(reveal, [0, 1], [140, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: splitBg }}>
      {/* Top 46%: Crisp Full-Width Wedding Close-Up */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "47%",
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        }}
      >
        <Img
          src={staticFile(topPhotoSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 35%",
            transform: `scale(${topScale.toFixed(4)})`,
            filter: "contrast(1.06) saturate(1.08)",
          }}
        />
      </div>

      {/* Bottom 53%: Editorial White Surface with Giant Photo-Filled Knockout Letters */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "53%",
          backgroundColor: splitBg,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          transform: `translate3d(0, ${splitSlide.toFixed(2)}px, 0)`,
        }}
      >
        <svg width="1080" height="960" viewBox="0 0 1080 960">
          <defs>
            <clipPath id="knockout-text-clip">
              {lines.map((line, i) => {
                const fontSize = lines.length <= 2 ? 245 : 190;
                const startY = lines.length <= 2 ? 360 : 270;
                const stepY = lines.length <= 2 ? 240 : 195;
                return (
                  <text
                    key={i}
                    x="540"
                    y={startY + i * stepY}
                    textAnchor="middle"
                    fontFamily={MV_FONTS.impact}
                    fontSize={fontSize}
                    letterSpacing="0.01em"
                  >
                    {line.toUpperCase()}
                  </text>
                );
              })}
            </clipPath>
          </defs>

          {/* Moving Wedding Photo Clipped Directly Inside the Giant Typography */}
          <image
            href={staticFile(maskPhotoSrc)}
            x={maskPan}
            y="-40"
            width="1240"
            height="1080"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#knockout-text-clip)"
          />

          {/* Thin subtle outline around knocked-out letters for razor legibility */}
          {lines.map((line, i) => {
            const fontSize = lines.length <= 2 ? 245 : 190;
            const startY = lines.length <= 2 ? 360 : 270;
            const stepY = lines.length <= 2 ? 240 : 195;
            return (
              <text
                key={`stroke-${i}`}
                x="540"
                y={startY + i * stepY}
                textAnchor="middle"
                fontFamily={MV_FONTS.impact}
                fontSize={fontSize}
                letterSpacing="0.01em"
                fill="none"
                stroke="rgba(26,20,16,0.18)"
                strokeWidth="2"
              >
                {line.toUpperCase()}
              </text>
            );
          })}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Ref #6 (Kensington - Bats): Concentric Geometric Echo Tunnel behind a high-impact word.
 */
export const ConcentricEchoTunnel: React.FC<{
  word: string;
  subWord?: string;
  localFrame: number;
  fps: number;
  accentColor?: string;
}> = ({ word, subWord, localFrame, fps, accentColor = "#E8BC6E" }) => {
  const slam = spring({
    frame: Math.max(0, localFrame),
    fps,
    config: { damping: 20, stiffness: 215, mass: 0.75 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07080B",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Concentric Left & Right Echo Arcs expanding with rhythm */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0 }}
      >
        {Array.from({ length: 9 }).map((_, i) => {
          const r = 130 + i * 76 + (localFrame * 2.4) % 76;
          const alpha = Math.max(0.08, 0.72 - i * 0.075);
          return (
            <React.Fragment key={i}>
              <circle
                cx={250 - i * 16}
                cy={960}
                r={r}
                fill="none"
                stroke={i % 2 === 0 ? accentColor : "rgba(255,255,255,0.65)"}
                strokeWidth={i < 3 ? 3 : 1.5}
                opacity={alpha}
              />
              <circle
                cx={830 + i * 16}
                cy={960}
                r={r}
                fill="none"
                stroke={i % 2 === 0 ? accentColor : "rgba(255,255,255,0.65)"}
                strokeWidth={i < 3 ? 3 : 1.5}
                opacity={alpha}
              />
            </React.Fragment>
          );
        })}
      </svg>

      {/* Center Slam Typography */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `scale(${interpolate(slam, [0, 1], [0.45, 1]).toFixed(4)})`,
        }}
      >
        {subWord && (
          <div
            style={{
              fontFamily: MV_FONTS.condensed,
              fontSize: 54,
              letterSpacing: "0.34em",
              color: accentColor,
              textTransform: "uppercase",
              marginBottom: 14,
            }}
          >
            {subWord}
          </div>
        )}
        <div
          style={{
            fontFamily: MV_FONTS.wide,
            fontWeight: 800,
            fontSize: 196,
            lineHeight: 0.92,
            color: "#FFFFFF",
            letterSpacing: "-0.04em",
            textTransform: "uppercase",
            textShadow: `0 0 60px ${accentColor}55`,
          }}
        >
          {word}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Ref #1 (Motion Nations): Ransom Cutout Tape Strip / 3D Extruded Block Word with Whip Motion Blur.
 */
export const CutoutTapeWord: React.FC<{
  text: string;
  localFrame: number;
  startFrame: number;
  fps: number;
  variant?: "tape-light" | "tape-dark" | "tape-gold" | "giant-extruded";
  fontSize?: number;
  rotateDeg?: number;
  fromX?: number;
  fromY?: number;
  x?: number;
  y?: number;
}> = ({
  text,
  localFrame,
  startFrame,
  fps,
  variant = "tape-light",
  fontSize = 112,
  rotateDeg = -4,
  fromX = -420,
  fromY = 0,
  x = 0,
  y = 0,
}) => {
  const f = localFrame - startFrame;
  if (f < -1) return null;

  const sp = spring({
    frame: Math.max(0, f),
    fps,
    config: { damping: 21, stiffness: 230, mass: 0.7 },
  });
  const whipBlur = f < 10 ? Math.max(0, (1 - f / 10) * 14) : 0;
  const curX = interpolate(sp, [0, 1], [fromX, x]);
  const curY = interpolate(sp, [0, 1], [fromY, y]);
  const curScale = interpolate(sp, [0, 1], [1.22, 1]);

  if (variant === "giant-extruded") {
    return (
      <div
        style={{
          position: "absolute",
          fontFamily: MV_FONTS.impact,
          fontSize,
          lineHeight: 0.9,
          textTransform: "uppercase",
          color: "#FAF7F0",
          letterSpacing: "0.02em",
          transform: `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) rotate(${rotateDeg}deg) scale(${curScale.toFixed(4)})`,
          filter: whipBlur > 0.3 ? `blur(${whipBlur.toFixed(1)}px)` : undefined,
          textShadow:
            "5px 5px 0 #0A0B0E, 10px 10px 0 #0A0B0E, 15px 15px 0 #0A0B0E, 22px 24px 34px rgba(0,0,0,0.8)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    );
  }

  const bg =
    variant === "tape-light"
      ? "#F5EFE4"
      : variant === "tape-gold"
        ? "#E8BC6E"
        : "#0B0C10";
  const fg = variant === "tape-dark" ? "#F5EFE4" : "#111010";

  return (
    <div
      style={{
        position: "absolute",
        backgroundColor: bg,
        color: fg,
        padding: `${Math.round(fontSize * 0.14)}px ${Math.round(fontSize * 0.34)}px`,
        fontFamily: MV_FONTS.impact,
        fontSize,
        lineHeight: 0.95,
        textTransform: "uppercase",
        letterSpacing: "0.03em",
        boxShadow: "10px 12px 0 rgba(0,0,0,0.78), 0 22px 46px rgba(0,0,0,0.5)",
        transform: `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) rotate(${rotateDeg}deg) scale(${curScale.toFixed(4)})`,
        filter: whipBlur > 0.3 ? `blur(${whipBlur.toFixed(1)}px)` : undefined,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

/**
 * Ref #4 (Coldplay - Something Just Like This): Hand-drawn SVG Heart & Sparkles with organic stroke-draw + wobble.
 */
export const HandDrawnHeart: React.FC<{
  localFrame: number;
  startFrame: number;
  duration?: number;
  size?: number;
  color?: string;
}> = ({ localFrame, startFrame, duration = 36, size = 190, color = "#F2C97D" }) => {
  const p = interpolate(localFrame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_SMOOTH,
  });
  const wobble = useSketchWobble(localFrame, 7, 1.3);
  if (p <= 0.01) return null;

  const len = 520;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 150"
      style={{
        overflow: "visible",
        transform: `translate3d(${wobble.dx.toFixed(1)}px, ${wobble.dy.toFixed(1)}px, 0) rotate(${wobble.rot.toFixed(2)}deg)`,
      }}
    >
      {/* Double-stroke chalk heart */}
      <path
        d="M80 132 C48 102, 14 78, 16 46 C18 22, 42 12, 62 24 C71 30, 77 38, 80 46 C83 38, 89 30, 98 24 C118 12, 142 22, 144 46 C146 78, 112 102, 80 132 Z"
        fill="none"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - p)}
      />
      <path
        d="M80 122 C54 96, 24 75, 26 49 C28 31, 47 22, 63 32 C72 37, 77 44, 80 51 C83 44, 88 37, 97 32 C113 22, 132 31, 134 49 C136 75, 106 96, 80 122 Z"
        fill="none"
        stroke="#FAF7F0"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - Math.max(0, (p - 0.15) / 0.85))}
        opacity="0.72"
      />
    </svg>
  );
};

/**
 * Ref #4 (Coldplay): Hand-drawn Wedding Ring with sparkle rays.
 */
export const HandDrawnRing: React.FC<{
  localFrame: number;
  startFrame: number;
  duration?: number;
  size?: number;
  color?: string;
}> = ({ localFrame, startFrame, duration = 34, size = 180, color = "#F2C97D" }) => {
  const p = interpolate(localFrame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_SMOOTH,
  });
  const wobble = useSketchWobble(localFrame, 13, 1.1);
  if (p <= 0.01) return null;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 180"
      style={{
        overflow: "visible",
        transform: `translate3d(${wobble.dx.toFixed(1)}px, ${wobble.dy.toFixed(1)}px, 0) rotate(${wobble.rot.toFixed(2)}deg)`,
      }}
    >
      {/* Ring band */}
      <circle
        cx="90"
        cy="108"
        r="48"
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeDasharray={320}
        strokeDashoffset={320 * (1 - p)}
      />
      {/* Diamond crown */}
      <path
        d="M 70 58 L 90 36 L 110 58 L 90 66 Z"
        fill="none"
        stroke="#FAF7F0"
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeDasharray={140}
        strokeDashoffset={140 * (1 - Math.max(0, (p - 0.35) / 0.65))}
      />
      {/* Sparkle rays */}
      {p > 0.65 && (
        <g stroke={color} strokeWidth="3" strokeLinecap="round" opacity={(p - 0.65) / 0.35}>
          <line x1="90" y1="14" x2="90" y2="26" />
          <line x1="56" y1="26" x2="64" y2="36" />
          <line x1="124" y1="26" x2="116" y2="36" />
        </g>
      )}
    </svg>
  );
};
