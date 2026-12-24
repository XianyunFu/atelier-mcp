import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { reviewUi } from "../review/check.js";
import { REVIEW_UI_DESCRIPTION } from "./descriptions.js";
import { errorResult, okResult } from "./result.js";

export const reviewUiInput = {
  html: z
    .string()
    .optional()
    .describe("HTML source, or a path to an HTML file."),
  css: z
    .string()
    .optional()
    .describe("CSS source, or a path to a CSS file."),
  screenshot: z
    .string()
    .optional()
    .describe("Local path to a PNG, JPEG, GIF, or BMP screenshot."),
};

export function registerReviewUi(server: McpServer): void {
  server.registerTool(
    "review_ui",
    {
      title: "Review UI",
      description: REVIEW_UI_DESCRIPTION,
      inputSchema: reviewUiInput,
    },
    async ({ html, css, screenshot }) => {
      try {
        const result = await reviewUi({ html, css, screenshot });
        return okResult(result, result.summary);
      } catch (error) {
        return errorResult(error);
      }
    },
  );
}
