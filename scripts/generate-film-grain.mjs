#!/usr/bin/env node
/**
 * Kinetic Photo MV — Fast GPU 35mm Film Grain PNG Tile Generator
 *
 * Generates a lightweight 384x384 monochrome 35mm film grain tile PNG with zero external
 * dependencies. Using a pre-rendered PNG tile instead of CPU SVG <feTurbulence> yields
 * ~5x faster 60fps Remotion renders.
 *
 * Usage:
 *   node scripts/generate-film-grain.mjs [public/fx/film-grain.png]
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const outPath = process.argv[2] || path.join("public", "fx", "film-grain.png");
const W = 384;
const H = 384;

// Deterministic PRNG (Mulberry32)
let seed = 0x51a7f329;
const rand = () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Build raw grayscale PNG scanlines (filter byte 0 + W bytes per row)
const raw = Buffer.alloc((W + 1) * H);
for (let y = 0; y < H; y++) {
  const rowOff = y * (W + 1);
  raw[rowOff] = 0;
  for (let x = 0; x < W; x++) {
    // Subtle Gaussian-like 35mm grain centered at mid-gray 128
    const g = (rand() + rand() + rand()) / 3;
    const val = Math.max(0, Math.min(255, Math.round(128 + (g - 0.5) * 190)));
    raw[rowOff + 1 + x] = val;
  }
}

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const tBuf = Buffer.from(type, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([tBuf, data])), 0);
  return Buffer.concat([len, tBuf, data, crc]);
};

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // 8-bit
ihdr[9] = 0; // grayscale

const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
fs.writeFileSync(outPath, png);
console.log(`✅ Generated 35mm film grain tile: ${outPath} (${W}x${H}, ${(png.length / 1024).toFixed(1)} KB)`);
