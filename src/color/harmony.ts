import {
  clamp,
  hslToRgb,
  mixHue,
  parseHex,
  rgbToHsl,
  toSwatch,
  wrapHue,
} from "./convert.js";
import type { Hsl, Swatch } from "./types.js";

export type MoodKey = "restrained" | "sakura" | "deep-sea" | "warm" | "custom";

export type MoodProfile = {
  key: MoodKey;
  label: string;
  satScale: number;
  lightBias: number;
  hueTarget: number | null;
  huePull: number;
};

export type VariantKind = "complementary" | "analogous" | "lightness-ladder";

export type PaletteVariant = {
  kind: VariantKind;
  title: string;
  colors: Swatch[];
  scene: string;
};

const MOODS: Record<Exclude<MoodKey, "custom">, MoodProfile> = {
  restrained: {
    key: "restrained",
    label: "克制",
    satScale: 0.42,
    lightBias: 0.03,
    hueTarget: null,
    huePull: 0,
  },
  sakura: {
    key: "sakura",
    label: "樱",
    satScale: 0.55,
    lightBias: 0.16,
    hueTarget: 338,
    huePull: 0.82,
  },
  "deep-sea": {
    key: "deep-sea",
    label: "深海",
    satScale: 0.68,
    lightBias: -0.18,
    hueTarget: 204,
    huePull: 0.82,
  },
  warm: {
    key: "warm",
    label: "暖",
    satScale: 0.74,
    lightBias: 0.02,
    hueTarget: 28,
    huePull: 0.76,
  },
};

const ALIASES: Record<string, Exclude<MoodKey, "custom">> = {
  restrained: "restrained",
  克制: "restrained",
  安静: "restrained",
  sakura: "sakura",
  樱: "sakura",
  樱花: "sakura",
  "deep-sea": "deep-sea",
  deepsea: "deep-sea",
  深海: "deep-sea",
  warm: "warm",
  暖: "warm",
  暖色: "warm",
};

function hashMood(mood: string): number {
  let hash = 2166136261;
  for (const char of mood) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function resolveMood(mood: string): MoodProfile {
  const key = mood.trim().toLowerCase();
  const alias = ALIASES[key] ?? ALIASES[mood.trim()];
  if (alias) return MOODS[alias];
  const hash = hashMood(mood.trim() || "atelier");
  return {
    key: "custom",
    label: mood.trim() || "自定",
    satScale: 0.55 + ((hash % 20) / 100),
    lightBias: ((hash >> 5) % 17) / 100 - 0.08,
    hueTarget: hash % 360,
    huePull: 0.28,
  };
}

function applyMood(hsl: Hsl, mood: MoodProfile): Hsl {
  const hue =
    mood.hueTarget === null ? hsl.h : mixHue(hsl.h, mood.hueTarget, mood.huePull);
  return {
    h: wrapHue(hue),
    s: clamp(hsl.s * mood.satScale + (mood.key === "restrained" ? 4 : 8), 4, 86),
    l: clamp(hsl.l + mood.lightBias * 100, 8, 94),
  };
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

const SCENES: Record<string, Record<VariantKind, string>> = {
  restrained: {
    complementary:
      "互补色被压得很低，适合需要一点对照、却不想抢戏的工具界面。",
    analogous:
      "邻近色收得很近，适合长时间阅读的文档和笔记，颜色几乎退到纸后面。",
    "lightness-ladder":
      "同一色相排出明度阶梯，适合做克制的层级界面，清楚却不吵。",
  },
  sakura: {
    complementary:
      "樱粉配一点远亲的青绿，适合春日活动页，甜而不腻。",
    analogous:
      "粉与雾粉挨在一起，适合轻社交或花店一类的品牌页，留白要多。",
    "lightness-ladder":
      "从花瓣白走到深樱，适合做温柔的按钮和标签层级。",
  },
  "deep-sea": {
    complementary:
      "深海青对上一线暖光，适合夜间仪表盘，高光只留给关键操作。",
    analogous:
      "蓝绿在邻近里慢慢过渡，适合专注工具或冥想类产品的背景。",
    "lightness-ladder":
      "从雾蓝沉到墨青，适合深色工作台，文字用最浅那一档托住。",
  },
  warm: {
    complementary:
      "暖陶对上一点冷青，适合餐饮或手作品牌，对比刚好够用。",
    analogous:
      "琥珀、陶土、麦色挨着走，适合生活方式品牌的封面和包装。",
    "lightness-ladder":
      "从奶油走到深棕，适合暖色编辑页，正文落在最深那一档。",
  },
};

function sceneFor(mood: MoodProfile, kind: VariantKind): string {
  if (mood.key !== "custom") return SCENES[mood.key][kind];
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
  const complementMood: MoodProfile = { ...mood, huePull: Math.min(mood.huePull, 0.18) };

  const complementary = fromHslList([
    base,
    applyMood({ ...base, h: wrapHue(base.h + 180), s: Math.max(base.s, 28) }, complementMood),
    { ...base, h: wrapHue(base.h + 16), l: clamp(base.l + 14, 12, 90) },
    applyMood(
      { ...base, h: wrapHue(base.h + 180), l: clamp(base.l - 16, 10, 80) },
      complementMood,
    ),
    { h: base.h, s: 8, l: 94 },
    { h: base.h, s: 12, l: 16 },
  ]);

  const analogous = fromHslList(
    [-24, -12, 0, 12, 24].map((delta, index) => ({
      h: wrapHue(base.h + delta),
      s: clamp(base.s * 0.88, 12, 68),
      l: clamp(48 + index * 8, 22, 90),
    })),
  );

  const ladderSource = source.length >= 3 ? source.slice(0, 3) : [base, base, base];
  const ladder = fromHslList(
    [92, 76, 58, 38, 20].map((light, index) => {
      const seed = ladderSource[index % ladderSource.length];
      return {
        h: seed.h,
        s: clamp(seed.s * 0.85, 8, 64),
        l: light,
      };
    }),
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
