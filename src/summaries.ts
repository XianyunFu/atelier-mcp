import { describeColor, temperatureOf } from "./color/names.js";
import type { PaletteColor, Swatch } from "./color/types.js";
import type { PaletteVariant } from "./color/harmony.js";
import { listMoods, MOODS, type NamedMood } from "./color/moods.js";
import type { TokenFormat, TokenRole } from "./color/tokens.js";

export function summarizePalette(colors: PaletteColor[]): string {
  if (colors.length === 0) {
    return "这张图里没有可读的颜色。换一张不透明的图再试一次。";
  }
  const lead = colors[0];
  const leadName = describeColor(lead.rgb);
  const temp = temperatureOf(colors);
  const others = colors.slice(1, 3).map((color) => describeColor(color.rgb));
  const support =
    others.length === 0
      ? "画面几乎被这一种颜色占满"
      : others.length === 1
        ? `旁边托着一块${others[0]}`
        : `旁边托着${others[0]}和${others[1]}`;

  const moodLine =
    temp === "暖"
      ? "整体偏暖，适合封面或品牌主视觉"
      : temp === "冷"
        ? "整体偏冷，适合工具界面或夜间阅读"
        : "冷暖比较收，适合先当中性底，再决定要不要加一点强调色";

  const contrastHint =
    lead.hsl.l > 78
      ? "底已经很亮了，正文颜色记得再压深一档。"
      : lead.hsl.l < 28
        ? "底偏深，浅色文字会更稳。"
        : "主色落在中间明度，做按钮或标签都还好使。";

  return `这张图的主色是${leadName}（${lead.hex}），约占画面的 ${lead.percent}%。${support}。${moodLine}。${contrastHint}`;
}

export function summarizeVariants(moodLabel: string, variants: PaletteVariant[]): string {
  const titles = variants.map((variant) => variant.title).join("、");
  return `我按「${moodLabel}」这个情绪，从互补、邻近和明度三条路各走了一遍，得到${titles}。先看每组下面那句场景说明，挑最贴近你要做的界面的一组就好。`;
}

export function summarizeCustomMood(mood: string, matches: NamedMood[]): string {
  const opening =
    matches.length > 1
      ? `「${mood}」里同时有${matches.map((key) => `「${MOODS[key].label}」`).join("和")}几个方向，我没有替你选，先给了一组自定变体，色值可以直接用。`
      : `「${mood}」还不在我的情绪表里，我先按它做了一组自定变体，色值可以直接用。`;
  return `${opening}想要更准的气氛，可以从这些情绪里挑一个再试：${listMoods()}。`;
}

export function summarizeTokens(format: TokenFormat, roles: TokenRole[]): string {
  const accent = roles.find((role) => role.name === "accent")?.hex ?? roles[0]?.hex;
  const bg = roles.find((role) => role.name === "bg")?.hex ?? roles[0]?.hex;
  if (format === "css") {
    return `变量已经按角色排好：底是 ${bg}，强调色是 ${accent}。整段贴进样式表就能用，不必再手写一遍色值。`;
  }
  if (format === "tailwind") {
    return `我同时给了 Tailwind 配置片段和 v4 的 @theme。强调色落在 ${accent}，类名用 atelier-accent 就能叫到它。`;
  }
  return `浅色和深色两套 Obsidian 变量都写好了。浅色底是 ${bg}，强调色是 ${accent}；深色模式我把底和字对调过，贴进 CSS 片段即可。`;
}

export function summarizeSwatches(colors: Swatch[]): string {
  return colors.map((color) => `${describeColor(color.rgb)} ${color.hex}`).join(" · ");
}

export function summarizeDesignRules(count: number, category?: string): string {
  if (category) {
    return `「${category}」这一类我找出 ${count} 条。硬规则能量，软规则靠判断，但每条都带着原因。`;
  }
  return `一共 ${count} 条设计规则。硬规则能量，软规则靠判断；先看规则，再看它为什么在。`;
}
