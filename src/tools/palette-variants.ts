import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { parseHex } from "../color/convert.js";
import { buildVariants } from "../color/harmony.js";
import { listMoods, matchMoods, MOOD_KEYS, MOODS } from "../color/moods.js";
import { AtelierError } from "../errors.js";
import { summarizeCustomMood, summarizeVariants } from "../summaries.js";
import { MOOD_INPUT_DESCRIPTION, PALETTE_VARIANTS_DESCRIPTION } from "./descriptions.js";
import { errorResult, okResult } from "./result.js";

export const paletteVariantsInput = {
  colors: z
    .array(z.string())
    .min(1)
    .max(12)
    .describe("Source HEX colors, such as #C45C4A."),
  mood: z.string().describe(MOOD_INPUT_DESCRIPTION),
};

export function paletteVariants(colors: string[], mood: string) {
  if (!mood.trim()) {
    throw new AtelierError(`还没有给我情绪词。可以试试这些：${listMoods()}。`);
  }
  for (const color of colors) parseHex(color);
  const built = buildVariants(colors, mood);
  const result = {
    mood: mood.trim(),
    moodLabel: built.mood.label,
    variants: built.variants,
  };
  if (built.mood.key === "custom") {
    return {
      ...result,
      availableMoods: MOOD_KEYS.map((key) => ({ key, label: MOODS[key].label })),
      summary: summarizeCustomMood(mood.trim(), matchMoods(mood)),
    };
  }
  return { ...result, summary: summarizeVariants(built.mood.label, built.variants) };
}

export function registerPaletteVariants(server: McpServer): void {
  server.registerTool(
    "palette_variants",
    {
      title: "Palette variants",
      description: PALETTE_VARIANTS_DESCRIPTION,
      inputSchema: paletteVariantsInput,
    },
    async ({ colors, mood }) => {
      try {
        const result = paletteVariants(colors, mood);
        return okResult(result, result.summary);
      } catch (error) {
        return errorResult(error);
      }
    },
  );
}
