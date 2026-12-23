import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { extractPaletteFromBitmap } from "../color/palette.js";
import { AtelierError } from "../errors.js";
import { loadImage } from "../image/load.js";
import { summarizePalette } from "../summaries.js";
import { errorResult, okResult } from "./result.js";

export const extractPaletteInput = {
  image: z
    .string()
    .describe("Local image path or http(s) URL. PNG, JPEG, GIF, and BMP are supported."),
  count: z
    .number()
    .int()
    .min(2)
    .max(12)
    .optional()
    .describe("How many colors to extract. Defaults to 6."),
};

export async function extractPalette(image: string, count = 6) {
  const loaded = await loadImage(image);
  let colors;
  try {
    colors = extractPaletteFromBitmap(loaded.data, loaded.width, loaded.height, count);
  } catch (error) {
    if (error instanceof Error && error.message === "EMPTY_PIXELS") {
      throw new AtelierError(
        "这张图几乎是透明的，我取不到颜色。请换一张有实色像素的图。",
      );
    }
    throw error;
  }
  const summary = summarizePalette(colors);
  return {
    source: loaded.source,
    width: loaded.width,
    height: loaded.height,
    count: colors.length,
    colors,
    summary,
  };
}

export function registerExtractPalette(server: McpServer): void {
  server.registerTool(
    "extract_palette",
    {
      title: "Extract palette",
      description:
        "Analyze an image's pixels and extract a dominant color palette with HEX, RGB, HSL, and share.",
      inputSchema: extractPaletteInput,
    },
    async ({ image, count }) => {
      try {
        const result = await extractPalette(image, count ?? 6);
        return okResult(result, result.summary);
      } catch (error) {
        return errorResult(error);
      }
    },
  );
}
