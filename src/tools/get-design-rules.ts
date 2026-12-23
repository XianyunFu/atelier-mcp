import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { AtelierError } from "../errors.js";
import { isRuleCategory, loadDesignRules, RULE_CATEGORIES } from "../rules/load.js";
import { summarizeDesignRules } from "../summaries.js";
import { errorResult, okResult } from "./result.js";

export const getDesignRulesInput = {
  category: z
    .string()
    .optional()
    .describe("Optional category filter: color, spacing, hierarchy, or consistency."),
};

export async function getDesignRules(category?: string) {
  const catalog = await loadDesignRules();
  const trimmed = category?.trim();
  if (trimmed && !isRuleCategory(trimmed)) {
    throw new AtelierError(
      `这个分类我没有：${trimmed}。可以试试 ${RULE_CATEGORIES.join("、")}。`,
    );
  }
  const rules = trimmed
    ? catalog.rules.filter((rule) => rule.category === trimmed)
    : catalog.rules;
  const summary = summarizeDesignRules(rules.length, trimmed);
  return {
    name: catalog.name,
    version: catalog.version,
    category: trimmed ?? null,
    count: rules.length,
    rules,
    summary,
  };
}

export function registerGetDesignRules(server: McpServer): void {
  server.registerTool(
    "get_design_rules",
    {
      title: "Get design rules",
      description:
        "Return Atelier UI design rules. Optional category filter: color, spacing, hierarchy, or consistency.",
      inputSchema: getDesignRulesInput,
    },
    async ({ category }) => {
      try {
        const result = await getDesignRules(category);
        return okResult(result, result.summary);
      } catch (error) {
        return errorResult(error);
      }
    },
  );
}
