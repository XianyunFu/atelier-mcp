import type { PaletteColor } from "../color/types.js";

const WIDTH = 8;

function ansiBg(r: number, g: number, b: number): string {
  return `\x1b[48;2;${r};${g};${b}m`;
}

function padCenter(text: string, width: number): string {
  if (text.length >= width) return text.slice(0, width);
  const left = Math.floor((width - text.length) / 2);
  return `${" ".repeat(left)}${text}${" ".repeat(width - text.length - left)}`;
}

function wantsColor(): boolean {
  if (process.env.FORCE_COLOR && process.env.FORCE_COLOR !== "0") return true;
  if (process.env.NO_COLOR) return false;
  if (process.env.FORCE_COLOR === "0") return Boolean(process.stdout.isTTY);
  return Boolean(process.stdout.isTTY);
}

export function renderSwatchCard(colors: PaletteColor[], title = "Atelier  ·  色卡"): string {
  const useColor = wantsColor();
  const reset = useColor ? "\x1b[0m" : "";
  const dim = useColor ? "\x1b[2m" : "";
  const bold = useColor ? "\x1b[1m" : "";
  const block = " ".repeat(WIDTH);

  const rows: string[] = ["", `${bold}${title}${reset}`, ""];
  const chunkSize = 6;

  for (let start = 0; start < colors.length; start += chunkSize) {
    const chunk = colors.slice(start, start + chunkSize);
    const paint = (color: PaletteColor) =>
      useColor ? `${ansiBg(color.rgb.r, color.rgb.g, color.rgb.b)}${block}${reset}` : `[${color.hex}]`;

    rows.push(`  ${chunk.map(paint).join(" ")}`);
    if (useColor) {
      rows.push(`  ${chunk.map(paint).join(" ")}`);
      rows.push(`  ${chunk.map(paint).join(" ")}`);
    }
    rows.push(
      `  ${dim}${chunk.map((color) => padCenter(color.hex, useColor ? WIDTH : color.hex.length + 2)).join(" ")}${reset}`,
    );
    rows.push(
      `  ${dim}${chunk.map((color) => padCenter(`${color.percent}%`, useColor ? WIDTH : color.hex.length + 2)).join(" ")}${reset}`,
    );
    rows.push("");
  }

  return rows.join("\n");
}
