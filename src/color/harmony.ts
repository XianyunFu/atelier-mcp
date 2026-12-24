import {
  clamp,
  hslToRgb,
  mixHue,
  parseHex,
  rgbToHsl,
  toSwatch,
  wrapHue,
} from "./convert.js";
import { MOODS, resolveMood, type MoodProfile, type Step, type VariantKind } from "./moods.js";
import type { Hsl, Swatch } from "./types.js";

export type PaletteVariant = {
  kind: VariantKind;
  title: string;
  colors: Swatch[];
  scene: string;
};

function applyMood(hsl: Hsl, mood: MoodProfile): Hsl {
  const hue =
    mood.hueTarget === null ? hsl.h : mixHue(hsl.h, mood.hueTarget, mood.huePull);
  return {
    h: wrapHue(hue),
    s: clamp(hsl.s * mood.satScale + mood.satBias, ...mood.satRange),
    l: clamp(hsl.l + mood.lightBias * 100, 8, 94),
  };
}

function applyStep(seed: Hsl, [hue, sat, light]: Step, satRange: readonly [number, number]): Hsl {
  return { h: wrapHue(seed.h + hue), s: clamp(seed.s * sat, ...satRange), l: light };
}

function uniqueSwatches(colors: Swatch[]): Swatch[] {
  const seen = new Set<string>();
  const out: Swatch[] = [];
  for (const color of colors) {
    if (seen.has(color.hex)) continue;
    seen.add(color.hex);
    out.push(color);
  }
  return out;
}

function fromHslList(list: Hsl[]): Swatch[] {
  return uniqueSwatches(list.map((hsl) => toSwatch(hslToRgb(hsl))));
}

function sceneFor(mood: MoodProfile, kind: VariantKind): string {
  if (mood.key !== "custom") return MOODS[mood.key].scenes[kind];
  if (kind === "complementary") {
    return `我按「${mood.label}」轻轻偏了色相，这组互补对照适合想试一种新气氛、又还没定主视觉的时候。`;
  }
  if (kind === "analogous") {
    return `「${mood.label}」被收成一组邻近色，适合先铺气氛，再决定要不要加对比。`;
  }
  return `「${mood.label}」排出明度阶梯，适合先把层级立住，再往界面里填内容。`;
}

export function buildVariants(hexes: string[], moodWord: string): {
  mood: MoodProfile;
  variants: PaletteVariant[];
} {
  if (hexes.length === 0) {
    throw new Error("EMPTY_COLORS");
  }
  const mood = resolveMood(moodWord);
  const source = hexes.map((hex) => applyMood(rgbToHsl(parseHex(hex)), mood));
  const base = source.reduce((best, current) => (current.s > best.s ? current : best), source[0]);
  const complementMood: MoodProfile = { ...mood, huePull: Math.min(mood.huePull, mood.complementPull) };
  const maxSat = mood.satRange[1];

  const complementary = fromHslList([
    base,
    applyMood({ ...base, h: wrapHue(base.h + 180), s: Math.max(base.s, Math.min(28, maxSat)) }, complementMood),
    { ...base, h: wrapHue(base.h + 16), l: clamp(base.l + 14, 12, 90) },
    applyMood(
      { ...base, h: wrapHue(base.h + 180), l: clamp(base.l - 16, 10, 80) },
      complementMood,
    ),
    { h: base.h, s: Math.min(8, maxSat), l: 94 },
    { h: base.h, s: Math.min(12, maxSat), l: 16 },
  ]);

  const analogous = fromHslList(
    mood.analogous.map((step) => applyStep(base, step, mood.analogousSat)),
  );

  const ladderSource = source.length >= 3 ? source.slice(0, 3) : [base, base, base];
  const ladder = fromHslList(
    mood.ladder.map((step, index) =>
      applyStep(ladderSource[index % ladderSource.length], step, mood.ladderSat),
    ),
  );

  const variants: PaletteVariant[] = [
    {
      kind: "complementary",
      title: "互补对照",
      colors: complementary,
      scene: sceneFor(mood, "complementary"),
    },
    {
      kind: "analogous",
      title: "邻近调和",
      colors: analogous,
      scene: sceneFor(mood, "analogous"),
    },
    {
      kind: "lightness-ladder",
      title: "明度阶梯",
      colors: ladder,
      scene: sceneFor(mood, "lightness-ladder"),
    },
  ];

  return { mood, variants };
}
