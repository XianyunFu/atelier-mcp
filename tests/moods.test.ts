import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { hueDistance, labDistance, parseHex, rgbToLab } from "../src/color/convert.ts";
import { matchMoods, MOOD_KEYS, MOODS, resolveMood } from "../src/color/moods.ts";
import { contrastRatio } from "../src/review/css.ts";
import { paletteVariants } from "../src/tools/palette-variants.ts";
import { serverPath, textOf } from "./helpers.ts";

const COLORS = ["#C45C4A", "#2C5F6E", "#F2E6D8"];

// Published cases were built from this output, so it must not drift.
const ORIGINAL: Record<string, string[]> = {
  restrained: [
    "#AB7B72 #86A2A7 #C6AF9F #5D797D #F1EFEE #2E2524",
    "#965F6D #A87678 #B8958F #C8B3A8 #D7CDC1",
    "#EFE8E6 #B6C8CD #AB957D #76524C #29383D",
  ],
  sakura: [
    "#CC93A3 #CEDEE3 #E3C4C4 #9ABBC6 #F1EEEF #2E2427",
    "#A15488 #B26B8D #C08696 #CEA1A4 #DCC0BC",
    "#F1E4E8 #D2B1CC #B47481 #7F4354 #41253B",
  ],
  "deep-sea": [
    "#333B7F #303B1B #5948B2 #171C0D #EEEFF1 #24252E",
    "#4D7BA8 #657EB9 #8188C6 #A29DD2 #C4B9DF",
    "#E3E5F2 #AEC7D5 #6EBAB1 #3E4584 #233743",
  ],
  warm: [
    "#C08158 #63BFB3 #D4BB8C #3D9488 #F1EFEE #2E2824",
    "#AC494A #BC7362 #C89B7E #D4BD9B #E0D8B8",
    "#F3E9E3 #D1D6AD #BD926B #86593B #404422",
  ],
};

const NEW_MOODS = MOOD_KEYS.filter((key) => !(key in ORIGINAL));

type Payload = {
  mood: string;
  moodLabel: string;
  summary: string;
  availableMoods?: { key: string; label: string }[];
  variants: { kind: string; scene: string; colors: { hex: string; hsl: { h: number; s: number } }[] }[];
};

describe("moods through the MCP server", () => {
  const client = new Client({ name: "atelier-test", version: "0.0.1" });

  before(async () => {
    await client.connect(
      new StdioClientTransport({ command: process.execPath, args: [serverPath], stderr: "pipe" }),
    );
  });
  after(async () => {
    await client.close();
  });

  async function call(mood: string): Promise<{ payload: Payload; text: string }> {
    const result = await client.callTool({
      name: "palette_variants",
      arguments: { colors: COLORS, mood },
    });
    assert.equal(result.isError, undefined, mood);
    return { payload: result.structuredContent as Payload, text: textOf(result) };
  }

  for (const [mood, expected] of Object.entries(ORIGINAL)) {
    it(`keeps ${mood} output unchanged`, async () => {
      const { payload } = await call(mood);
      assert.deepEqual(
        payload.variants.map((variant) => variant.colors.map((color) => color.hex).join(" ")),
        expected,
      );
    });
  }

  for (const mood of NEW_MOODS) {
    it(`builds three ${mood} variants`, async () => {
      const { payload } = await call(mood);
      assert.equal(payload.moodLabel, MOODS[mood].label);
      assert.equal(payload.availableMoods, undefined);
      assert.deepEqual(
        payload.variants.map((variant) => variant.kind),
        ["complementary", "analogous", "lightness-ladder"],
      );
      for (const variant of payload.variants) {
        assert.ok(variant.colors.length >= 5, variant.kind);
        assert.ok(variant.scene.length > 0);
        for (const color of variant.colors) assert.match(color.hex, /^#[0-9A-F]{6}$/);
      }
      const target = MOODS[mood].hueTarget;
      if (target !== null) {
        assert.ok(hueDistance(payload.variants[0].colors[0].hsl.h, target) <= 20);
      }
    });
  }

  it("accepts Chinese aliases", async () => {
    const aliases: Record<string, string> = {
      清新: "fresh", 复古: "vintage", 森林: "forest", 日落: "sunset", 海洋: "ocean", 薰衣草: "lavender",
      黑白: "mono", 鲜艳: "vivid", 科技感: "tech", 赛博朋克: "neon", 莫兰迪: "morandi", 马卡龙: "macaron",
      奶油风: "cream", 黑金: "luxury", 冰雪: "ice", 喜庆: "festive",
      高级感: "restrained", 粉粉的: "sakura", 夜晚: "deep-sea", 秋天: "warm", 咖啡: "warm",
    };
    for (const [alias, key] of Object.entries(aliases)) {
      const { payload } = await call(alias);
      assert.deepEqual(payload.variants, (await call(key)).payload.variants, `${alias} → ${key}`);
    }
  });

  it("returns a usable custom palette and every mood for an unknown word", async () => {
    const { payload, text } = await call("外婆家的味道");
    assert.equal(payload.moodLabel, "外婆家的味道");
    assert.equal(payload.variants.length, 3);
    assert.ok(payload.variants.every((variant) => variant.colors.length >= 5));
    assert.match(payload.summary, /还不在我的情绪表里/);
    assert.deepEqual(payload.availableMoods?.map((mood) => mood.key), [...MOOD_KEYS]);
    for (const key of MOOD_KEYS) assert.ok(text.includes(`${key}（${MOODS[key].label}）`), key);
  });

  it("names the conflict when a description points at two moods", async () => {
    const { payload } = await call("鲜艳但低饱和");
    assert.match(payload.summary, /「克制」/);
    assert.match(payload.summary, /「鲜艳」/);
    assert.equal(payload.availableMoods?.length, MOOD_KEYS.length);
  });
});

describe("mood definitions", () => {
  it("gives each alias to one mood", () => {
    const owner = new Map<string, string>();
    for (const key of MOOD_KEYS) {
      for (const alias of [key, ...MOODS[key].aliases]) {
        const word = alias.toLowerCase();
        assert.equal(owner.get(word), undefined, `${alias}: ${owner.get(word)} and ${key}`);
        owner.set(word, key);
        assert.equal(resolveMood(alias).key, key, alias);
      }
    }
  });

  it("understands phrases but not negations or partial words", () => {
    assert.equal(resolveMood("清新一点").key, "fresh");
    assert.equal(resolveMood("a cozy vibe").key, "warm");
    assert.equal(resolveMood("Deep Sea").key, "deep-sea");
    for (const phrase of ["不要太鲜艳", "not vivid", "goldfish", "constructor", "……"]) {
      assert.deepEqual(matchMoods(phrase), [], phrase);
      assert.equal(resolveMood(phrase).key, "custom", phrase);
    }
  });

  it("keeps mono neutral for any source color", () => {
    for (const source of [COLORS, ["#FF0000"], ["#00FF88", "#1122CC"]]) {
      for (const variant of paletteVariants(source, "mono").variants) {
        for (const { rgb, hex } of variant.colors) {
          assert.ok(rgb.r === rgb.g && rgb.g === rgb.b, hex);
        }
      }
    }
  });

  it("keeps new moods apart from every other mood", () => {
    const sources = [COLORS, ["#3366CC", "#77AADD", "#112244"], ["#4C8C4A"], ["#888888", "#222222", "#EEEEEE"]];
    for (const source of sources) {
      const swatches = new Map(
        MOOD_KEYS.map((key) => [
          key,
          paletteVariants(source, key).variants.slice(1).flatMap((variant) => variant.colors.map((color) => rgbToLab(color.rgb))),
        ]),
      );
      for (const a of NEW_MOODS) {
        for (const b of MOOD_KEYS) {
          if (a === b) continue;
          const [left, right] = [swatches.get(a)!, swatches.get(b)!];
          const mean = left.reduce((sum, lab, i) => sum + Math.sqrt(labDistance(lab, right[i])), 0) / left.length;
          assert.ok(mean >= 9, `${a} and ${b} differ by only ${mean.toFixed(1)} from ${source}`);
        }
      }
    }
  });

  it("leaves readable text contrast in every new ladder", () => {
    for (const key of NEW_MOODS) {
      const ladder = paletteVariants(COLORS, key).variants[2].colors;
      const ratio = contrastRatio(parseHex(ladder[0].hex), parseHex(ladder[ladder.length - 1].hex));
      assert.ok(ratio >= 4.5, `${key} ${ratio.toFixed(2)}`);
    }
  });
});
