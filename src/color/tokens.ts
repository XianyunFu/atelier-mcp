import { parseHex, relativeLuminance, rgbToHex, toSwatch } from "./convert.js";
import type { Rgb, Swatch } from "./types.js";

export type TokenFormat = "css" | "tailwind" | "obsidian";

export type TokenRole = {
  name: string;
  hex: string;
};

function sortByLightness(colors: Swatch[]): Swatch[] {
  return [...colors].sort(
    (a, b) => relativeLuminance(b.rgb) - relativeLuminance(a.rgb),
  );
}

function pickAccent(colors: Swatch[]): Swatch {
  return [...colors].sort((a, b) => b.hsl.s - a.hsl.s || a.hsl.l - b.hsl.l)[0];
}

function mixRgb(a: Rgb, b: Rgb, amount: number): Rgb {
  return {
    r: Math.round(a.r + (b.r - a.r) * amount),
    g: Math.round(a.g + (b.g - a.g) * amount),
    b: Math.round(a.b + (b.b - a.b) * amount),
  };
}

export function assignRoles(hexes: string[]): {
  swatches: Swatch[];
  roles: TokenRole[];
} {
  const swatches = hexes.map((hex) => toSwatch(parseHex(hex)));
  const byLight = sortByLightness(swatches);
  const accent = pickAccent(swatches);
  const background = byLight[0];
  const darkest = byLight[byLight.length - 1];
  const text =
    relativeLuminance(background.rgb) - relativeLuminance(darkest.rgb) > 0.25
      ? darkest
      : toSwatch({ r: 36, g: 32, b: 30 });
  const surface = toSwatch(mixRgb(background.rgb, text.rgb, 0.05));
  const border = toSwatch(mixRgb(background.rgb, text.rgb, 0.16));
  const muted = toSwatch(mixRgb(text.rgb, background.rgb, 0.38));

  const roles: TokenRole[] = [
    { name: "bg", hex: background.hex },
    { name: "surface", hex: surface.hex },
    { name: "border", hex: border.hex },
    { name: "muted", hex: muted.hex },
    { name: "text", hex: text.hex },
    { name: "accent", hex: accent.hex },
  ];

  swatches.forEach((swatch, index) => {
    roles.push({ name: `swatch-${index + 1}`, hex: swatch.hex });
  });

  return { swatches, roles };
}

function cssBlock(roles: TokenRole[]): string {
  const lines = roles.map((role) => `  --atelier-${role.name}: ${role.hex};`);
  return `:root {\n${lines.join("\n")}\n}`;
}

function tailwindBlock(roles: TokenRole[]): string {
  const jsEntries = roles.map((role) => `    "${role.name}": "${role.hex}"`).join(",\n");
  return [
    "/** Paste into tailwind.config.js → theme.extend.colors */",
    "atelier: {",
    jsEntries,
    "}",
    "",
    "/* Tailwind v4 — paste into your CSS */",
    "@theme {",
    ...roles.map((role) => `  --color-atelier-${role.name}: ${role.hex};`),
    "}",
  ].join("\n");
}

function invertForDark(hex: string, role: string): string {
  const rgb = parseHex(hex);
  if (role === "bg") return rgbToHex({ r: 22, g: 22, b: 24 });
  if (role === "surface") return rgbToHex({ r: 32, g: 32, b: 36 });
  if (role === "text") return rgbToHex({ r: 236, g: 232, b: 226 });
  if (role === "muted") return rgbToHex({ r: 168, g: 164, b: 158 });
  if (role === "border") return rgbToHex({ r: 58, g: 58, b: 64 });
  if (role.startsWith("swatch-")) {
    return rgbToHex({
      r: Math.round(rgb.r * 0.82 + 18),
      g: Math.round(rgb.g * 0.82 + 18),
      b: Math.round(rgb.b * 0.82 + 18),
    });
  }
  return hex;
}

function obsidianBlock(roles: TokenRole[]): string {
  const lightMap: Record<string, string> = {
    bg: "--background-primary",
    surface: "--background-secondary",
    border: "--background-modifier-border",
    muted: "--text-muted",
    text: "--text-normal",
    accent: "--interactive-accent",
  };

  const lightLines = roles
    .filter((role) => lightMap[role.name])
    .map((role) => `  ${lightMap[role.name]}: ${role.hex};`);
  const darkLines = roles
    .filter((role) => lightMap[role.name])
    .map((role) => `  ${lightMap[role.name]}: ${invertForDark(role.hex, role.name)};`);

  const extras = roles
    .filter((role) => role.name.startsWith("swatch-"))
    .map((role) => `  --atelier-${role.name}: ${role.hex};`);

  return [
    "/* Obsidian — paste into a CSS snippet */",
    ".theme-light {",
    ...lightLines,
    ...extras,
    "}",
    "",
    ".theme-dark {",
    ...darkLines,
    ...roles
      .filter((role) => role.name.startsWith("swatch-"))
      .map((role) => `  --atelier-${role.name}: ${invertForDark(role.hex, role.name)};`),
    "}",
  ].join("\n");
}

export function renderTokens(
  hexes: string[],
  format: TokenFormat,
): {
  format: TokenFormat;
  roles: TokenRole[];
  code: string;
} {
  const { roles } = assignRoles(hexes);
  const code =
    format === "css"
      ? cssBlock(roles)
      : format === "tailwind"
        ? tailwindBlock(roles)
        : obsidianBlock(roles);
  return { format, roles, code };
}
