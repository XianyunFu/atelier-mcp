import { rgbToHsl } from "./convert.js";
import type { Rgb } from "./types.js";

export function describeColor(rgb: Rgb): string {
  const { h, s, l } = rgbToHsl(rgb);
  if (l >= 94 && s < 16) return "纸白";
  if (l <= 10) return "墨色";
  if (l >= 82 && s < 55 && h >= 18 && h < 55) return "奶油";
  if (s < 10) {
    if (l >= 78) return "浅灰";
    if (l >= 42) return "中灰";
    return "深灰";
  }

  const tone =
    l >= 78 ? "浅" : l <= 32 ? "深" : "";
  let family = "灰";
  if ((h < 8 || h >= 352) && s >= 55) family = "朱红";
  else if (h < 28) family = "陶土";
  else if (h < 42) family = "琥珀";
  else if (h < 62) family = "麦金";
  else if (h < 88) family = "橄榄";
  else if (h < 150) family = "松绿";
  else if (h < 185) family = "青瓷";
  else if (h < 220) family = "海蓝";
  else if (h < 255) family = "靛蓝";
  else if (h < 290) family = "暮紫";
  else if (h < 330) family = "樱粉";
  else family = "玫瑰";

  if (family === "陶土" && l >= 78) return "奶油";
  if (family === "麦金" && l >= 80) return "米白";
  return `${tone}${family}`;
}

export function temperatureOf(colors: { rgb: Rgb; share: number }[]): "暖" | "冷" | "中性" {
  let warm = 0;
  let cool = 0;
  for (const color of colors) {
    const { h, s } = rgbToHsl(color.rgb);
    if (s < 12) continue;
    const weight = color.share * (s / 100);
    if (h < 70 || h >= 330) warm += weight;
    else if (h >= 160 && h < 300) cool += weight;
  }
  if (warm > cool * 1.25) return "暖";
  if (cool > warm * 1.25) return "冷";
  return "中性";
}
