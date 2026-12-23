import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { AtelierError } from "../errors.js";

export const RULE_CATEGORIES = ["color", "spacing", "hierarchy", "consistency"] as const;
export type RuleCategory = (typeof RULE_CATEGORIES)[number];
export type RuleSeverity = "hard" | "soft";

export type DesignRule = {
  id: string;
  category: RuleCategory;
  severity: RuleSeverity;
  rule: string;
  reason: string;
};

export type DesignRulesFile = {
  name: string;
  version: string;
  description: string;
  rules: DesignRule[];
};

function rulesPath(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "..", "..", "rules", "design-rules.json");
}

export async function loadDesignRules(): Promise<DesignRulesFile> {
  try {
    const raw = await readFile(rulesPath(), "utf8");
    return JSON.parse(raw) as DesignRulesFile;
  } catch {
    throw new AtelierError(
      "设计规则文件读不到。请确认仓库里有 rules/design-rules.json。",
    );
  }
}

export function isRuleCategory(value: string): value is RuleCategory {
  return (RULE_CATEGORIES as readonly string[]).includes(value);
}
