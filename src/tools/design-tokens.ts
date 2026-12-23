import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { parseHex } from "../color/convert.js";
import { renderTokens, type TokenFormat } from "../color/tokens.js";
import { summarizeTokens } from "../summaries.js";
import { errorResult, okResult } from "./result.js";

export const designTokensInput = {
  colors: z
    .array(z.string())
    .min(1)
    .max(16)
    .describe("HEX colors to turn into design tokens."),
  format: z
    .enum(["css", "tailwind", "obsidian"])
    .describe("Output format: css, tailwind, or obsidian."),
};

export function designTokens(colors: string[], format: TokenFormat) {
  for (const color of colors) parseHex(color);
  const rendered = renderTokens(colors, format);
  const summary = summarizeTokens(format, rendered.roles);
  return {
    ...rendered,
    summary,
  };
}

export function registerDesignTokens(server: McpServer): void {
  server.registerTool(
    "design_tokens",
    {
      title: "Design tokens",
      description:
        "Turn HEX colors into paste-ready design tokens for CSS, Tailwind, or Obsidian.",
      inputSchema: designTokensInput,
    },
    async ({ colors, format }) => {
      try {
        const result = designTokens(colors, format);
        return okResult(result, result.summary);
      } catch (error) {
        return errorResult(error);
      }
    },
  );
}
