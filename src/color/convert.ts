import { AtelierError } from "../errors.js";
import type { Hsl, Lab, Rgb, Swatch } from "./types.js";

const HEX_RE = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function roundChannel(value: number): number {
  return clamp(Math.round(value), 0, 255);
}

export function parseHex(input: string): Rgb {
  const raw = input.trim();
  const match = HEX_RE.exec(raw);
  if (!match) {
    throw new AtelierError(
      `这个色值我读不懂：${input}。请用 #RGB 或 #RRGGBB，例如 #C45C4A。`,
    );
  }
  let hex = match[1];
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((ch) => ch + ch)
      .join("");
  }
  return {
    r: Number.parseInt(hex.slice(0, 2), 16),
    g: Number.parseInt(hex.slice(2, 4), 16),
    b: Number.parseInt(hex.slice(4, 6), 16),
  };
}

export function rgbToHex(rgb: Rgb): string {
  const to = (n: number) => roundChannel(n).toString(16).padStart(2, "0");
  return `#${to(rgb.r)}${to(rgb.g)}${to(rgb.b)}`.toUpperCase();
}

export function rgbToHsl(rgb: Rgb): Hsl {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    switch (max) {
      case r:
        h = (g - b) / delta + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / delta + 2;
        break;
      default:
        h = (r - g) / delta + 4;
        break;
    }
    h *= 60;
  }

  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 1000) / 10,
    l: Math.round(l * 1000) / 10,
  };
}

export function hslToRgb(hsl: Hsl): Rgb {
  const h = ((hsl.h % 360) + 360) % 360;
  const s = clamp(hsl.s, 0, 100) / 100;
  const l = clamp(hsl.l, 0, 100) / 100;

  if (s === 0) {
    const v = roundChannel(l * 255);
    return { r: v, g: v, b: v };
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hk = h / 360;
  const channel = (t: number) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };

  return {
    r: roundChannel(channel(hk + 1 / 3) * 255),
    g: roundChannel(channel(hk) * 255),
    b: roundChannel(channel(hk - 1 / 3) * 255),
  };
}

function pivotRgb(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function pivotXyz(value: number): number {
  return value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116;
}

export function rgbToLab(rgb: Rgb): Lab {
  const r = pivotRgb(rgb.r);
  const g = pivotRgb(rgb.g);
  const b = pivotRgb(rgb.b);
  const x = r * 0.4124564 + g * 0.3575761 + b * 0.1804375;
  const y = r * 0.2126729 + g * 0.7151522 + b * 0.072175;
  const z = r * 0.0193339 + g * 0.119192 + b * 0.9503041;
  const fx = pivotXyz(x / 0.95047);
  const fy = pivotXyz(y / 1);
  const fz = pivotXyz(z / 1.08883);
  return {
    l: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

function unpivotXyz(value: number): number {
  const v3 = value ** 3;
  return v3 > 0.008856 ? v3 : (value - 16 / 116) / 7.787;
}

function unpivotRgb(channel: number): number {
  const c =
    channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055;
  return roundChannel(c * 255);
}

export function labToRgb(lab: Lab): Rgb {
  const fy = (lab.l + 16) / 116;
  const fx = lab.a / 500 + fy;
  const fz = fy - lab.b / 200;
  const x = 0.95047 * unpivotXyz(fx);
  const y = 1 * unpivotXyz(fy);
  const z = 1.08883 * unpivotXyz(fz);
  const r = x * 3.2404542 + y * -1.5371385 + z * -0.4985314;
  const g = x * -0.969266 + y * 1.8760108 + z * 0.041556;
  const b = x * 0.0556434 + y * -0.2040259 + z * 1.0572252;
  return { r: unpivotRgb(r), g: unpivotRgb(g), b: unpivotRgb(b) };
}

export function labDistance(a: Lab, b: Lab): number {
  const dl = a.l - b.l;
  const da = a.a - b.a;
  const db = a.b - b.b;
  return dl * dl + da * da + db * db;
}

export function toSwatch(rgb: Rgb): Swatch {
  const rounded = {
    r: roundChannel(rgb.r),
    g: roundChannel(rgb.g),
    b: roundChannel(rgb.b),
  };
  return {
    hex: rgbToHex(rounded),
    rgb: rounded,
    hsl: rgbToHsl(rounded),
  };
}

export function relativeLuminance(rgb: Rgb): number {
  const r = pivotRgb(rgb.r);
  const g = pivotRgb(rgb.g);
  const b = pivotRgb(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

export function wrapHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

export function mixHue(from: number, toward: number, amount: number): number {
  const delta = ((toward - from + 540) % 360) - 180;
  return wrapHue(from + delta * amount);
}
