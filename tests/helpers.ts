import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { Jimp } from "jimp";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const serverPath = join(root, "dist/index.js");

export const FIXTURE_COLORS = [
  { hex: "#C45C4A", r: 196, g: 92, b: 74, share: 0.5 },
  { hex: "#2C5F6E", r: 44, g: 95, b: 110, share: 0.3 },
  { hex: "#F2E6D8", r: 242, g: 230, b: 216, share: 0.2 },
] as const;

export async function writeBandFixture(dir?: string): Promise<string> {
  const folder = dir ?? (await mkdtemp(join(tmpdir(), "atelier-")));
  const width = 100;
  const height = 40;
  const data = Buffer.alloc(width * height * 4);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const band = x < 50 ? FIXTURE_COLORS[0] : x < 80 ? FIXTURE_COLORS[1] : FIXTURE_COLORS[2];
      data[idx] = band.r;
      data[idx + 1] = band.g;
      data[idx + 2] = band.b;
      data[idx + 3] = 255;
    }
  }

  const image = Jimp.fromBitmap({ data, width, height });
  const path = join(folder, "bands.png");
  await image.write(path);
  return path;
}

export async function writeTextFile(name: string, contents: string): Promise<string> {
  const folder = await mkdtemp(join(tmpdir(), "atelier-"));
  const path = join(folder, name);
  await writeFile(path, contents);
  return path;
}

export function hexDistance(a: string, b: string): number {
  const parse = (hex: string) => [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
  const [ar, ag, ab] = parse(a);
  const [br, bg, bb] = parse(b);
  return Math.hypot(ar - br, ag - bg, ab - bb);
}

export async function withClient<T>(fn: (client: Client) => Promise<T>): Promise<T> {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [serverPath],
    stderr: "pipe",
  });
  const client = new Client({ name: "atelier-test", version: "0.0.1" });
  await client.connect(transport);
  try {
    return await fn(client);
  } finally {
    await client.close();
  }
}

export function textOf(result: { content?: Array<{ type: string; text?: string }> }): string {
  return (result.content ?? [])
    .filter((item) => item.type === "text")
    .map((item) => item.text ?? "")
    .join("\n");
}
