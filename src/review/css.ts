import { parseHex, relativeLuminance, rgbToHex, rgbToHsl } from "../color/convert.js";
import type { Rgb } from "../color/types.js";

export type CssRule = {
  selector: string;
  decls: Record<string, string>;
};

export type ParsedCss = {
  vars: Record<string, string>;
  rules: CssRule[];
};

const NAMED: Record<string, Rgb> = {
  white: { r: 255, g: 255, b: 255 },
  black: { r: 0, g: 0, b: 0 },
  transparent: { r: 0, g: 0, b: 0 },
};

export function extractStyleBlocks(html: string): string {
  const blocks: string[] = [];
  const re = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html))) {
    blocks.push(match[1] ?? "");
  }
  return blocks.join("\n");
}

export function extractLinkedStylesheets(html: string): string[] {
  const hrefs: string[] = [];
  const re = /<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html))) {
    const href = /href=["']([^"']+)["']/i.exec(match[0] ?? "");
    if (href?.[1]) hrefs.push(href[1]);
  }
  return hrefs;
}

export function extractInlineStyles(html: string): string[] {
  const styles: string[] = [];
  const re = /\sstyle=["']([^"']+)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html))) {
    styles.push(match[1] ?? "");
  }
  return styles;
}

export function parseCss(css: string): ParsedCss {
  const cleaned = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const vars: Record<string, string> = {};
  const rules: CssRule[] = [];
  const flat = cleaned.replace(/@media[^{]+\{([\s\S]*?)\}/g, "$1");
  const blockRe = /([^{}]+)\{([^{}]+)\}/g;
  let match: RegExpExecArray | null;
  while ((match = blockRe.exec(flat))) {
    const selector = (match[1] ?? "").trim();
    const decls = parseDecls(match[2] ?? "");
    if (!selector) continue;
    if (selector === ":root" || selector === "html" || selector === ":root, html") {
      for (const [key, value] of Object.entries(decls)) {
        if (key.startsWith("--")) vars[key] = value;
      }
    }
    for (const [key, value] of Object.entries(decls)) {
      if (key.startsWith("--")) vars[key] = value;
    }
    rules.push({ selector, decls });
  }
  return { vars, rules };
}

function parseDecls(block: string): Record<string, string> {
  const decls: Record<string, string> = {};
  for (const part of block.split(";")) {
    const idx = part.indexOf(":");
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim().toLowerCase();
    const value = part.slice(idx + 1).trim();
    if (key) decls[key] = value;
  }
  return decls;
}

export function resolveValue(value: string, vars: Record<string, string>, depth = 0): string {
  if (depth > 8) return value;
  return value.replace(/var\(\s*(--[a-zA-Z0-9-_]+)\s*(?:,\s*([^)]+))?\)/g, (_, name: string, fallback?: string) => {
    const next = vars[name] ?? fallback ?? "";
    return resolveValue(next, vars, depth + 1);
  });
}

export function parseColor(input: string): Rgb | null {
  const raw = input.trim().toLowerCase();
  if (!raw || raw === "transparent" || raw === "inherit" || raw === "currentcolor") return null;
  if (NAMED[raw] && raw !== "transparent") return NAMED[raw];
  try {
    return parseHex(raw);
  } catch {
    // continue
  }
  const rgb = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(raw);
  if (rgb) {
    return {
      r: Math.round(Number(rgb[1])),
      g: Math.round(Number(rgb[2])),
      b: Math.round(Number(rgb[3])),
    };
  }
  return null;
}

export function contrastRatio(a: Rgb, b: Rgb): number {
  const L1 = relativeLuminance(a);
  const L2 = relativeLuminance(b);
  const [hi, lo] = L1 > L2 ? [L1, L2] : [L2, L1];
  return (hi + 0.05) / (lo + 0.05);
}

export function colorHex(rgb: Rgb): string {
  return rgbToHex(rgb);
}

export function isNeutral(rgb: Rgb): boolean {
  return rgbToHsl(rgb).s < 18;
}

export function hueOf(rgb: Rgb): number {
  return rgbToHsl(rgb).h;
}

export function saturationOf(rgb: Rgb): number {
  return rgbToHsl(rgb).s;
}

export function lightnessOf(rgb: Rgb): number {
  return rgbToHsl(rgb).l;
}

export function pxValues(value: string): number[] {
  const out: number[] = [];
  const re = /(-?[\d.]+)(px|rem|em)\b/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(value))) {
    const n = Number(match[1]);
    const unit = (match[2] ?? "px").toLowerCase();
    if (!Number.isFinite(n)) continue;
    out.push(unit === "px" ? n : n * 16);
  }
  return out;
}

export function firstPx(value: string | undefined): number | null {
  if (!value) return null;
  const values = pxValues(value);
  return values[0] ?? null;
}

export function fontSizePx(decls: Record<string, string>, vars: Record<string, string>): number | null {
  const raw = decls["font-size"];
  if (!raw) return null;
  return firstPx(resolveValue(raw, vars));
}

export function fontWeight(decls: Record<string, string>): number {
  const raw = decls["font-weight"];
  if (!raw) return 400;
  if (raw === "bold") return 700;
  const n = Number(raw);
  return Number.isFinite(n) ? n : 400;
}

export function isLargeText(sizePx: number | null, weight: number): boolean {
  if (sizePx === null) return false;
  if (sizePx >= 24) return true;
  return sizePx >= 18.66 && weight >= 700;
}

export function looksLikeTextSelector(selector: string): boolean {
  return /(^|[\s,>+~])(body|p|h[1-6]|a|li|label|button|span|small|strong|em|code|textarea|input|td|th|figcaption|\.kicker|\.lede|\.note|\.chip)([\s,.:#\[]|$)/i.test(
    selector,
  );
}

export function looksLikeBackgroundSelector(selector: string): boolean {
  return /(^|[\s,])(html|body|main|\.page|\.card|\.panel|\.hero-copy|\.swatch|button|\.chip|input|textarea|\.token)([\s,.:#\[]|$)/i.test(
    selector,
  );
}
