import { readFile, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { AtelierError } from "../errors.js";
import { loadDesignRules, type DesignRule } from "../rules/load.js";
import {
  colorHex,
  contrastRatio,
  extractInlineStyles,
  extractLinkedStylesheets,
  extractStyleBlocks,
  fontSizePx,
  fontWeight,
  hueOf,
  isLargeText,
  isNeutral,
  lightnessOf,
  looksLikeBackgroundSelector,
  looksLikeTextSelector,
  parseColor,
  parseCss,
  pxValues,
  resolveValue,
  saturationOf,
  type CssRule,
} from "./css.js";
import { measureScreenshot, type ScreenshotMeasure } from "./screenshot.js";
import type { Rgb } from "../color/types.js";

export type ReviewIssue = {
  id: string;
  category: DesignRule["category"];
  severity: DesignRule["severity"];
  rule: string;
  message: string;
  fix: string;
};

export type ReviewInput = {
  html?: string;
  css?: string;
  screenshot?: string;
};

export type ReviewResult = {
  issues: ReviewIssue[];
  checked: string[];
  screenshots: ScreenshotMeasure[];
  summary: string;
};

type TextPair = {
  selector: string;
  fg: Rgb;
  bg: Rgb;
  sizePx: number | null;
  weight: number;
};

const SPACING_PROPS = [
  "margin",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "gap",
  "row-gap",
  "column-gap",
];

async function maybeReadPath(value: string | undefined): Promise<{ text: string; path?: string } | null> {
  if (!value?.trim()) return null;
  const trimmed = value.trim();
  if (trimmed.includes("<") || trimmed.includes("{") || trimmed.includes(":")) {
    if (!trimmed.includes("\n") && !trimmed.includes("<") && /\.(html|css)$/i.test(trimmed)) {
      // fall through to path read
    } else if (trimmed.includes("<") || trimmed.includes("{")) {
      return { text: trimmed };
    }
  }
  try {
    const info = await stat(trimmed);
    if (info.isFile()) {
      return { text: await readFile(trimmed, "utf8"), path: resolve(trimmed) };
    }
  } catch {
    // treat as source
  }
  return { text: trimmed };
}

async function loadLinkedCss(html: string, htmlPath?: string): Promise<string> {
  const hrefs = extractLinkedStylesheets(html);
  const chunks: string[] = [];
  for (const href of hrefs) {
    if (/^https?:\/\//i.test(href)) continue;
    const candidates = [
      htmlPath ? resolve(dirname(htmlPath), href) : "",
      resolve(href),
    ].filter(Boolean);
    for (const candidate of candidates) {
      try {
        chunks.push(await readFile(candidate, "utf8"));
        break;
      } catch {
        // try next
      }
    }
  }
  return chunks.join("\n");
}

function issue(rule: DesignRule, message: string, fix: string): ReviewIssue {
  return {
    id: rule.id,
    category: rule.category,
    severity: rule.severity,
    rule: rule.rule,
    message,
    fix,
  };
}

function ruleById(rules: DesignRule[], id: string): DesignRule {
  const found = rules.find((rule) => rule.id === id);
  if (!found) {
    throw new AtelierError(`规则 ${id} 不在 design-rules.json 里。`);
  }
  return found;
}

function bodyColors(rules: CssRule[], vars: Record<string, string>): { fg: Rgb | null; bg: Rgb | null } {
  let fg: Rgb | null = null;
  let bg: Rgb | null = null;
  for (const rule of rules) {
    if (!/(^|,\s*)(body|html)(\s*,|$)/i.test(rule.selector) && rule.selector !== "body" && rule.selector !== "html") {
      if (!rule.selector.split(",").some((part) => part.trim() === "body" || part.trim() === "html")) {
        continue;
      }
    }
    if (rule.decls.color) fg = parseColor(resolveValue(rule.decls.color, vars)) ?? fg;
    const background = rule.decls.background ?? rule.decls["background-color"];
    if (background) bg = parseColor(resolveValue(background, vars)) ?? bg;
  }
  return { fg, bg };
}

function collectTextPairs(rules: CssRule[], vars: Record<string, string>): TextPair[] {
  const body = bodyColors(rules, vars);
  const pairs: TextPair[] = [];
  const surface =
    rules
      .map((rule) => {
        if (!looksLikeBackgroundSelector(rule.selector)) return null;
        const background = rule.decls.background ?? rule.decls["background-color"];
        return background ? parseColor(resolveValue(background, vars)) : null;
      })
      .find((color) => color !== null) ?? body.bg;

  for (const rule of rules) {
    const colorDecl = rule.decls.color;
    if (!colorDecl) continue;
    const fg = parseColor(resolveValue(colorDecl, vars));
    if (!fg) continue;
    const ownBgDecl = rule.decls.background ?? rule.decls["background-color"];
    const ownBg = ownBgDecl ? parseColor(resolveValue(ownBgDecl, vars)) : null;
    const bg = ownBg ?? (looksLikeTextSelector(rule.selector) ? surface ?? body.bg : body.bg);
    if (!bg) continue;
    pairs.push({
      selector: rule.selector,
      fg,
      bg,
      sizePx: fontSizePx(rule.decls, vars),
      weight: fontWeight(rule.decls),
    });
  }

  if (body.fg && body.bg) {
    pairs.push({
      selector: "body",
      fg: body.fg,
      bg: body.bg,
      sizePx: 16,
      weight: 400,
    });
  }
  return pairs;
}

function collectSpacing(rules: CssRule[], inline: string[]): { prop: string; value: number; selector: string }[] {
  const found: { prop: string; value: number; selector: string }[] = [];
  const consider = (selector: string, decls: Record<string, string>) => {
    for (const prop of SPACING_PROPS) {
      const raw = decls[prop];
      if (!raw) continue;
      for (const value of pxValues(raw)) {
        found.push({ prop, value, selector });
      }
    }
  };
  for (const rule of rules) consider(rule.selector, rule.decls);
  inline.forEach((style, index) => consider(`inline-${index}`, parseCss(`x{${style}}`).rules[0]?.decls ?? {}));
  return found;
}

function pageInsets(rules: CssRule[], vars: Record<string, string>): number[] {
  const insets: number[] = [];
  for (const rule of rules) {
    const selector = rule.selector.toLowerCase();
    const isPage =
      selector.split(",").some((part) => {
        const s = part.trim();
        return s === "body" || s === "html" || s === "main" || s === ".page" || s === ".container" || s === ".wrapper";
      });
    if (!isPage) continue;
    for (const prop of ["padding", "padding-left", "padding-right", "margin", "margin-left", "margin-right"]) {
      const raw = rule.decls[prop];
      if (!raw) continue;
      const resolved = resolveValue(raw, vars);
      if (/\bauto\b/.test(resolved) && prop.startsWith("margin")) continue;
      for (const value of pxValues(resolved)) insets.push(value);
    }
    const width = rule.decls.width ? resolveValue(rule.decls.width, vars) : "";
    const calc = /calc\(\s*100%\s*-\s*([\d.]+)px\s*\)/i.exec(width);
    if (calc) insets.push(Number(calc[1]) / 2);
  }
  return insets;
}

function cardGaps(rules: CssRule[]): { selector: string; gaps: number[] }[] {
  const groups: { selector: string; gaps: number[] }[] = [];
  for (const rule of rules) {
    if (!/(card|swatch|grid|layout|gallery|row|list)/i.test(rule.selector)) continue;
    const gap = rule.decls.gap ?? rule.decls["column-gap"] ?? rule.decls["row-gap"];
    if (!gap) continue;
    groups.push({ selector: rule.selector, gaps: pxValues(gap) });
  }
  const childMargins: number[] = [];
  for (const rule of rules) {
    if (!/(card|swatch|tile)/i.test(rule.selector)) continue;
    const margin = rule.decls.margin ?? rule.decls["margin-left"] ?? rule.decls["margin-right"];
    if (margin) childMargins.push(...pxValues(margin));
  }
  if (childMargins.length > 1) {
    groups.push({ selector: "card children", gaps: childMargins });
  }
  return groups;
}

function uniqueRadii(rules: CssRule[]): string[] {
  const values = new Set<string>();
  for (const rule of rules) {
    const radius = rule.decls["border-radius"];
    if (radius && radius !== "0" && radius !== "0px") values.add(radius.trim());
  }
  return [...values];
}

function chromaticBackgrounds(rules: CssRule[], vars: Record<string, string>): Rgb[] {
  const colors: Rgb[] = [];
  for (const rule of rules) {
    const background = rule.decls.background ?? rule.decls["background-color"];
    if (!background) continue;
    const color = parseColor(resolveValue(background, vars));
    if (!color || isNeutral(color)) continue;
    colors.push(color);
  }
  return colors;
}

function hueClusters(colors: Rgb[]): number {
  const hues: number[] = [];
  for (const color of colors) {
    const hue = hueOf(color);
    if (hues.some((existing) => Math.min(Math.abs(existing - hue), 360 - Math.abs(existing - hue)) < 28)) {
      continue;
    }
    hues.push(hue);
  }
  return hues.length;
}

export async function reviewUi(input: ReviewInput): Promise<ReviewResult> {
  const htmlLoaded = await maybeReadPath(input.html);
  const cssLoaded = await maybeReadPath(input.css);
  const screenshotPath = input.screenshot?.trim();

  if (!htmlLoaded && !cssLoaded && !screenshotPath) {
    throw new AtelierError(
      "请给我 HTML/CSS，或一张截图路径。review_ui 需要至少一样才能对照规则。",
    );
  }

  const html = htmlLoaded?.text ?? "";
  const linked = html ? await loadLinkedCss(html, htmlLoaded?.path) : "";
  const css = [cssLoaded?.text ?? "", extractStyleBlocks(html), linked].filter(Boolean).join("\n");
  const parsed = parseCss(css);
  const inline = html ? extractInlineStyles(html) : [];
  const catalog = await loadDesignRules();
  const rules = catalog.rules;
  const issues: ReviewIssue[] = [];
  const checked: string[] = [];
  const screenshots: ScreenshotMeasure[] = [];

  if (screenshotPath) {
    screenshots.push(await measureScreenshot(screenshotPath));
  }

  const pairs = collectTextPairs(parsed.rules, parsed.vars);
  const spacing = collectSpacing(parsed.rules, inline);
  const insets = pageInsets(parsed.rules, parsed.vars);
  const gaps = cardGaps(parsed.rules);

  // color-02 hard contrast
  checked.push("color-02");
  for (const pair of pairs) {
    const ratio = contrastRatio(pair.fg, pair.bg);
    const large = isLargeText(pair.sizePx, pair.weight) || /^h[1-3]\b/i.test(pair.selector);
    const floor = large ? 3 : 4.5;
    if (ratio + 1e-6 < floor) {
      issues.push(
        issue(
          ruleById(rules, "color-02"),
          `${pair.selector} 的文字 ${colorHex(pair.fg)} 压在 ${colorHex(pair.bg)} 上，对比度 ${ratio.toFixed(2)}:1，低于 ${floor}:1。`,
          `把 ${pair.selector} 的文字或底色拉开，正文至少 4.5:1，大标题至少 3:1。`,
        ),
      );
    }
  }

  // spacing-01 hard 4/8 grid
  checked.push("spacing-01");
  const offGrid = spacing.filter((item) => item.value !== 0 && Math.abs(item.value) % 4 !== 0);
  for (const item of offGrid) {
    issues.push(
      issue(
        ruleById(rules, "spacing-01"),
        `${item.selector} 的 ${item.prop} 用了 ${item.value}px，不是 4 或 8 的倍数。`,
        `把 ${item.prop} 改成 4 或 8 的倍数，例如 8px、12px、16px、24px。`,
      ),
    );
  }

  // spacing-04 hard page margin
  checked.push("spacing-04");
  if (screenshots.length > 0) {
    for (const shot of screenshots) {
      const sides = [
        ["左边", shot.marginLeft],
        ["右边", shot.marginRight],
        ["上边", shot.marginTop],
      ] as const;
      for (const [side, value] of sides) {
        if (value < 24) {
          issues.push(
            issue(
              ruleById(rules, "spacing-04"),
              `截图 ${shot.source} ${side}边距约 ${value}px，小于 24px。`,
              "给页面左右和顶部至少留 24px 边距，不要让内容贴边。",
            ),
          );
        }
      }
    }
  } else if (css) {
    const usable = insets.filter((value) => value > 0);
    const minInset = usable.length > 0 ? Math.min(...usable) : 0;
    if (minInset < 24) {
      issues.push(
        issue(
          ruleById(rules, "spacing-04"),
          usable.length === 0
            ? "样式里看不到至少 24px 的页面边距。"
            : `页面边距最小是 ${minInset}px，小于 24px。`,
          "把 body、.page 或 main 的左右边距加到至少 24px。",
        ),
      );
    }
  }

  // spacing-05 hard equal card gaps
  checked.push("spacing-05");
  for (const group of gaps) {
    const unique = [...new Set(group.gaps.filter((value) => value !== 0))];
    if (unique.length > 1) {
      issues.push(
        issue(
          ruleById(rules, "spacing-05"),
          `${group.selector} 这一组卡片间距不一致：${unique.join("px、")}px。`,
          "同一组卡片只用一个 gap 或同一套 margin，不要让其中一张多出几像素。",
        ),
      );
    }
  }

  // consistency-04 hard sharp text
  checked.push("consistency-04");
  for (const rule of parsed.rules) {
    const filter = rule.decls.filter ?? "";
    const shadow = rule.decls["text-shadow"] ?? "";
    const blursText =
      /blur\(/i.test(filter) &&
      (looksLikeTextSelector(rule.selector) || /(^|,\s*)(body|html|main|\.page)(\s*,|$)/i.test(rule.selector));
    const fuzzyShadow = /(-?[\d.]+)px/.test(shadow) && pxValues(shadow).some((value) => value >= 2);
    if (blursText || (fuzzyShadow && looksLikeTextSelector(rule.selector))) {
      issues.push(
        issue(
          ruleById(rules, "consistency-04"),
          `${rule.selector} 让文字发虚了（filter 或 text-shadow）。`,
          "去掉文字上的 blur 和发虚阴影。模糊只留给背景。",
        ),
      );
    }
  }
  for (const shot of screenshots) {
    if (shot.sharpness < 18) {
      issues.push(
        issue(
          ruleById(rules, "consistency-04"),
          `截图 ${shot.source} 整体偏糊，锐度 ${shot.sharpness.toFixed(1)}。`,
          "重新导出清晰截图，并确认模糊只用于背景，不要用在文字上。",
        ),
      );
    }
  }

  // soft rules
  checked.push("color-01");
  const chromatic = chromaticBackgrounds(parsed.rules, parsed.vars);
  if (hueClusters(chromatic) > 2) {
    issues.push(
      issue(
        ruleById(rules, "color-01"),
        `页面上能辨认的彩色主色超过两个。`,
        "留下最多两个主色，其余改成中性色。",
      ),
    );
  }

  checked.push("color-03");
  for (const pair of pairs) {
    const hueGap = Math.min(Math.abs(hueOf(pair.fg) - hueOf(pair.bg)), 360 - Math.abs(hueOf(pair.fg) - hueOf(pair.bg)));
    const lightGap = Math.abs(lightnessOf(pair.fg) - lightnessOf(pair.bg));
    if (!isNeutral(pair.fg) && !isNeutral(pair.bg) && hueGap < 28 && lightGap < 28) {
      issues.push(
        issue(
          ruleById(rules, "color-03"),
          `${pair.selector} 的字和底同色系，明度差只有 ${lightGap.toFixed(1)}。`,
          "拉开明度，或在文字下加一层半透明遮罩。",
        ),
      );
    }
  }

  checked.push("color-04");
  const accentFills = parsed.rules.filter((rule) => {
    const background = rule.decls.background ?? rule.decls["background-color"];
    if (!background) return false;
    const color = parseColor(resolveValue(background, parsed.vars));
    return Boolean(color && !isNeutral(color) && /button|\.cta|\.primary|a\.button/i.test(rule.selector));
  });
  if (accentFills.length > 1) {
    issues.push(
      issue(
        ruleById(rules, "color-04"),
        `有 ${accentFills.length} 个动作都铺了强调色。`,
        "只给最重要的一个按钮用强调色，其余改成描边或中性底。",
      ),
    );
  }

  checked.push("color-05");
  for (const rule of parsed.rules) {
    if (!/(^|,\s*)(body|html|main|\.page)(\s*,|$)/i.test(rule.selector)) continue;
    const background = rule.decls.background ?? rule.decls["background-color"];
    const color = background ? parseColor(resolveValue(background, parsed.vars)) : null;
    if (color && saturationOf(color) >= 60) {
      issues.push(
        issue(
          ruleById(rules, "color-05"),
          `${rule.selector} 用了高饱和底色 ${colorHex(color)}。`,
          "把大面积底色收成低饱和，高饱和只留小面积点缀。",
        ),
      );
    }
  }

  checked.push("spacing-02");
  if (/<img\b/i.test(html)) {
    const imageGap = parsed.rules
      .filter((rule) => /hero|figure|img|media/i.test(rule.selector))
      .flatMap((rule) => pxValues(rule.decls.gap ?? rule.decls.margin ?? rule.decls.padding ?? ""));
    if (imageGap.length > 0 && Math.min(...imageGap) < 8) {
      issues.push(
        issue(
          ruleById(rules, "spacing-02"),
          "图片和周围文字贴得太近。",
          "在图片和文字之间至少留 16px，宁可多留一点呼吸。",
        ),
      );
    }
  }

  checked.push("spacing-03");
  const sectionGap = parsed.rules
    .filter((rule) => /(^|,\s*)section(\s*,|$)/i.test(rule.selector))
    .flatMap((rule) => pxValues(rule.decls["margin-bottom"] ?? rule.decls.margin ?? ""));
  const innerGap = parsed.rules
    .filter((rule) => /(card|hero-copy|swatch-meta)/i.test(rule.selector))
    .flatMap((rule) => pxValues(rule.decls.gap ?? ""));
  if (sectionGap.length > 0 && innerGap.length > 0 && Math.min(...sectionGap) <= Math.min(...innerGap)) {
    issues.push(
      issue(
        ruleById(rules, "spacing-03"),
        "区块之间的距离没有比组内距离更大。",
        "相关元素靠拢，区块之间再拉开一档。",
      ),
    );
  }

  checked.push("hierarchy-01");
  const h1Count = (html.match(/<h1\b/gi) ?? []).length;
  const primaryButtons = (html.match(/<button\b(?![^>]*secondary)/gi) ?? []).length;
  if (h1Count > 1 || primaryButtons > 2) {
    issues.push(
      issue(
        ruleById(rules, "hierarchy-01"),
        h1Count > 1 ? `页面上有 ${h1Count} 个 h1。` : `页面上有 ${primaryButtons} 个主按钮。`,
        "只留一个主标题和一个最重要的动作，其余降成次级。",
      ),
    );
  }

  checked.push("hierarchy-02");
  const sizes = parsed.rules
    .map((rule) => fontSizePx(rule.decls, parsed.vars))
    .filter((value): value is number => value !== null);
  if (sizes.length >= 2) {
    const min = Math.min(...sizes);
    const max = Math.max(...sizes);
    if (max - min < 4) {
      issues.push(
        issue(
          ruleById(rules, "hierarchy-02"),
          `字号只从 ${min}px 走到 ${max}px，层级拉不开。`,
          "把标题、正文、辅助文字做成明显三档，例如 32 / 16 / 12。",
        ),
      );
    }
  }

  checked.push("hierarchy-03");
  const weighted = parsed.rules.filter((rule) => rule.decls["font-weight"]);
  const heavy = weighted.filter((rule) => fontWeight(rule.decls) >= 700);
  if (weighted.length >= 3 && heavy.length / weighted.length > 0.7) {
    issues.push(
      issue(
        ruleById(rules, "hierarchy-03"),
        "太多文字都加了粗。",
        "重要信息靠位置和字号，少靠到处加粗。",
      ),
    );
  }

  checked.push("hierarchy-04");
  const images = html.match(/<img\b/gi) ?? [];
  if (images.length > 1 && !/hero|cover|banner/i.test(html)) {
    issues.push(
      issue(
        ruleById(rules, "hierarchy-04"),
        "有多张图，但看不出哪一张是首图。",
        "让首图负责吸引，其余图只负责证明细节。",
      ),
    );
  }

  checked.push("hierarchy-05");
  if (/setting|设置|偏好/i.test(html) && parsed.rules.length < 3) {
    issues.push(
      issue(
        ruleById(rules, "hierarchy-05"),
        "这页像设置页，但几乎没有设计处理。",
        "功能页也用同一套颜色、间距和层级，不要只剩默认控件。",
      ),
    );
  }

  checked.push("consistency-01");
  const srcs = [...html.matchAll(/<img\b[^>]*src=["']([^"']+)["']/gi)].map((match) => match[1]);
  const repeated = srcs.filter((src, index) => srcs.indexOf(src) !== index);
  if (repeated.length > 0) {
    issues.push(
      issue(
        ruleById(rules, "consistency-01"),
        `同一张图重复出现了：${repeated[0]}。`,
        "同一意象只留一处，其他位置换成不同的图或干脆拿掉。",
      ),
    );
  }

  checked.push("consistency-02");
  if (srcs.length >= 2 && new Set(srcs).size === 1) {
    issues.push(
      issue(
        ruleById(rules, "consistency-02"),
        "并排的图是同一张，没有色调、构图或明暗变化。",
        "并排展示时至少换一项：色调、构图或明暗。",
      ),
    );
  }

  checked.push("consistency-03");
  const radii = uniqueRadii(parsed.rules);
  if (radii.length > 2) {
    issues.push(
      issue(
        ruleById(rules, "consistency-03"),
        `圆角用了 ${radii.length} 套：${radii.join("、")}。`,
        "全站圆角、阴影、边框只留一套。",
      ),
    );
  }

  checked.push("consistency-05");
  const animated = parsed.rules.filter(
    (rule) => rule.decls.animation || rule.decls["animation-name"] || /infinite/i.test(rule.decls.transition ?? ""),
  );
  if (animated.length > 2) {
    issues.push(
      issue(
        ruleById(rules, "consistency-05"),
        "动效铺得太开，容易抢内容。",
        "动效只留在必要反馈上，装饰不要表演。",
      ),
    );
  }

  const uniqueIssues = issues.filter(
    (item, index) =>
      issues.findIndex((other) => other.id === item.id && other.message === item.message) === index,
  );

  const summary =
    uniqueIssues.length === 0
      ? "我按 20 条设计规则看过了，这一稿没有要改的地方。"
      : `我按 20 条设计规则看过了，找到 ${uniqueIssues.length} 处要改。先处理硬规则，再看软规则。`;

  return {
    issues: uniqueIssues,
    checked: [...new Set(checked)],
    screenshots,
    summary,
  };
}
