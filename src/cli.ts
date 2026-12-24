import { extractPalette } from "./tools/extract-palette.js";
import { friendlyMessage } from "./errors.js";
import { renderSwatchCard } from "./render/swatches.js";
import { NAME, TITLE, VERSION } from "./meta.js";

export function printHelp(): void {
  const text = `${TITLE} ${VERSION}

A taste layer for AI agents.

Usage:
  ${NAME}                 Start the MCP server on stdio
  ${NAME} demo <image>    Print an ANSI truecolor palette card
  ${NAME} --help          Show this help
  ${NAME} --version       Show version
`;
  process.stdout.write(text);
}

export async function runDemo(imagePath: string | undefined): Promise<number> {
  if (!imagePath) {
    process.stderr.write(`请给出图片路径，例如：${NAME} demo ./cover.png\n`);
    return 1;
  }

  try {
    const result = await extractPalette(imagePath, 6);
    process.stdout.write(renderSwatchCard(result.colors));
    process.stdout.write(`${result.summary}\n`);
    return 0;
  } catch (error) {
    process.stderr.write(`${friendlyMessage(error)}\n`);
    return 1;
  }
}
