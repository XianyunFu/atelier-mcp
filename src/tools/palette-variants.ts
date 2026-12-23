import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { parseHex } from "../color/convert.js";
import { buildVariants } from "../color/harmony.js";
import { AtelierError } from "../errors.js";
import { summarizeVariants } from "../summaries.js";
import { errorResult, okResult } from "./result.js";

export const paletteVariantsInput = {
  colors: z
    .array(z.string())
    .min(1)
    .max(12)
    .describe("Source HEX colors, such as #C45C4A."),
  mood: z
    .string()
    .describe("Mood word, for example restrained, sakura, deep-sea, or warm."),
};

export function paletteVariants(colors: string[], mood: string) {
  if (!mood.trim()) {
    throw new AtelierError("还没有给我情绪词。可以试试 restrained、sakura、deep-sea 或 warm。");
  }
  for (const color of colors) parseHex(color);
  const built = buildVariants(colors, mood);
  const summary = summarizeVariants(built.mood.label, built.variants);
  return {
    mood: mood.trim(),
    moodLabel: built.mood.label,
    variants: built.variants,
    summary,
  };
}

export function registerPaletteVariants(server: McpServer): void {
  server.registerTool(
    "palette_variants",
    {
      title: "Palette variants",
      description:
        "Build three palette variants from HEX colors and a mood, using complementary, analogous, and lightness-ladder harmony.",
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
