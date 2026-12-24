import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { before, describe, it } from "node:test";
import { MOOD_KEYS, resolveMood } from "../src/color/moods.ts";
import { root, withClient } from "./helpers.ts";

// Phrases the project owner asked for. They may be added to, never removed.
const REQUIRED: Record<string, string> = {
  extract_palette:
    "用这张图的颜色|照着这张图配色|提取颜色|这图什么色|看看这张照片的色调|借这个氛围|use the colors from this image|extract palette|what colors are in this photo|match this picture|local path or URL|reading real pixels|HEX, RGB, HSL and share|Chinese designer note|first step before palette_variants or design_tokens|image, painting, film still, screenshot or photo they like",
  palette_variants:
    "complementary, analogous, lightness ladder|a feeling rather than exact colors|换个感觉|变好看|太丑了|太土|太刺眼|太暗|太艳|高级感|克制|安静|清爽|温暖|治愈|粉粉的|日系|少女|深海|夜晚|科技感|复古|极简|清新|森林|日落|海洋|薰衣草|黑白|鲜艳|make it prettier|too ugly|premium|minimal|cozy|fresh|vintage|dreamy|粉粉的日系少女樱花→sakura|克制高级安静极简低调→restrained|深海夜晚深蓝神秘→deep-sea|温暖治愈秋天咖啡→warm|清新春天嫩绿→fresh|复古胶片怀旧→vintage|森林自然苔藓→forest|日落黄昏晚霞→sunset|海洋海边夏天→ocean|薰衣草紫色梦幻→lavender|黑白灰单色→mono|鲜艳醒目活力→vivid|If the user's description is contradictory (e.g. 鲜艳但低饱和, vivid but muted), ask one clarifying question before calling.|If the user cannot describe what they want, generate variants and let them pick from a preview instead of asking for more description.",
  design_tokens:
    "CSS variables, Tailwind colors, or Obsidian theme snippets|写成 CSS|生成变量|用到我的网页/项目里|Tailwind 配置|Obsidian 主题|落地页配色|笔记应用|封面|海报|write CSS variables|design tokens|theme colors|Call after extract_palette or palette_variants to make the palette usable in code.",
  get_design_rules:
    "20 UI design rules (color, spacing, hierarchy, consistency), each with a reason|BEFORE generating or restyling any UI, page, landing page, dashboard, settings screen or theme|做个页面|变好看|高级感|别太丑|design a page|make it look good|premium UI|Reading the rules first prevents most spacing, contrast and hierarchy mistakes.",
  review_ui:
    "Check HTML/CSS and/or a screenshot against the 20 design rules; return issues with rule ids and concrete fixes.|检查一下|挑刺|哪里不对|间距怪怪的|看不清|太挤|太空|颜色打架|不高级|check my UI|review this page|what's wrong with this design|fix the spacing/contrast|Also use after generating UI to self-check and fix before showing the user",
};

describe("registered tool descriptions", () => {
  const descriptions = new Map<string, string>();
  let moodInput = "";

  before(async () => {
    await withClient(async (client) => {
      for (const tool of (await client.listTools()).tools) {
        descriptions.set(tool.name, tool.description ?? "");
        if (tool.name === "palette_variants") {
          const mood = tool.inputSchema.properties?.mood as { description?: string };
          moodInput = mood.description ?? "";
        }
      }
    });
  });

  for (const [tool, phrases] of Object.entries(REQUIRED)) {
    it(`${tool} keeps every requested phrase`, () => {
      const description = descriptions.get(tool) ?? "";
      const missing = phrases.split("|").filter((phrase) => !description.includes(phrase));
      assert.deepEqual(missing, []);
    });
  }

  it("stays under the 2048-character limit some clients apply", () => {
    assert.equal(descriptions.size, 5);
    for (const [tool, description] of descriptions) {
      assert.ok(description.length <= 2048, `${tool} is ${description.length} characters`);
    }
  });

  it("maps cue words to the mood the code resolves", () => {
    const pairs = [...(descriptions.get("palette_variants") ?? "").matchAll(/([^\s;→]+)→([a-z-]+)/g)];
    assert.deepEqual(pairs.map((pair) => pair[2]), [...MOOD_KEYS]);
    for (const [, cue, key] of pairs) assert.equal(resolveMood(cue).key, key, cue);
  });

  it("suggests README phrases that resolve to their own mood", async () => {
    for (const file of ["README.md", "README-zh-CN.md"]) {
      const text = await readFile(join(root, file), "utf8");
      const rows = [...text.matchAll(/^\| `([a-z-]+)` \| ([^|]+) \| [^|]+ \|$/gm)];
      assert.equal(rows.length, MOOD_KEYS.length, file);
      for (const [, key, say] of rows) {
        if (file === "README.md") assert.doesNotMatch(say, /\p{Script=Han}/u, key);
        for (const phrase of say.split(/, |、/)) assert.equal(resolveMood(phrase).key, key, `${file}: ${phrase}`);
      }
    }
  });

  it("lists the same moods in the input schema and both READMEs", async () => {
    for (const key of MOOD_KEYS) assert.ok(moodInput.includes(`${key} (`), `schema: ${key}`);
    for (const file of ["README.md", "README-zh-CN.md"]) {
      const text = await readFile(join(root, file), "utf8");
      const rows = [...text.matchAll(/^\| `([a-z-]+)` \| [^|]+ \| [^|]+ \|$/gm)].map((row) => row[1]);
      assert.deepEqual(rows, [...MOOD_KEYS], file);
    }
  });
});
