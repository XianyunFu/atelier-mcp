import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { writeBandFixture } from "./helpers.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const serverPath = join(root, "dist/index.js");

async function withClient<T>(fn: (client: Client) => Promise<T>): Promise<T> {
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

function textOf(result: { content?: Array<{ type: string; text?: string }> }): string {
  return (result.content ?? [])
    .filter((item) => item.type === "text")
    .map((item) => item.text ?? "")
    .join("\n");
}

describe("MCP tools", () => {
  it("lists the atelier tools", async () => {
    await withClient(async (client) => {
      const listed = await client.listTools();
      const names = listed.tools.map((tool) => tool.name).sort();
      assert.deepEqual(names, [
        "design_tokens",
        "extract_palette",
        "get_design_rules",
        "palette_variants",
        "review_ui",
      ]);
    });
  });

  it("calls extract_palette, palette_variants, and design_tokens", async () => {
    const image = await writeBandFixture();
    await withClient(async (client) => {
      const extracted = await client.callTool({
        name: "extract_palette",
        arguments: { image, count: 3 },
      });
      assert.equal(extracted.isError, undefined);
      const extractText = textOf(extracted);
      assert.match(extractText, /#C45C4A/i);
      assert.match(extractText, /主色/);

      const variants = await client.callTool({
        name: "palette_variants",
        arguments: { colors: ["#C45C4A", "#2C5F6E", "#F2E6D8"], mood: "sakura" },
      });
      assert.equal(variants.isError, undefined);
      const variantText = textOf(variants);
      assert.match(variantText, /互补对照/);
      assert.match(variantText, /邻近调和/);
      assert.match(variantText, /明度阶梯/);

      const tokens = await client.callTool({
        name: "design_tokens",
        arguments: { colors: ["#C45C4A", "#2C5F6E", "#F2E6D8"], format: "css" },
      });
      assert.equal(tokens.isError, undefined);
      const tokenText = textOf(tokens);
      assert.match(tokenText, /--atelier-accent/);
      assert.match(tokenText, /变量已经按角色排好/);

      const rules = await client.callTool({
        name: "get_design_rules",
        arguments: { category: "spacing" },
      });
      assert.equal(rules.isError, undefined);
      const rulesText = textOf(rules);
      assert.match(rulesText, /spacing-01/);
      assert.match(rulesText, /spacing-04/);
      assert.doesNotMatch(rulesText, /color-01/);

      const review = await client.callTool({
        name: "review_ui",
        arguments: {
          html: "<html><body><h1>Hi</h1><p>Body</p></body></html>",
          css: "body{margin:8px;padding:8px;color:#88aaaa;background:#99bbbb;filter:blur(2px)} h1{font-size:18px} .card{padding:10px;margin:8px} .row{gap:8px} .card:nth-child(2){margin-left:14px}",
        },
      });
      assert.equal(review.isError, undefined);
      const reviewText = textOf(review);
      assert.match(reviewText, /color-02/);
      assert.match(reviewText, /spacing-01/);
      assert.match(reviewText, /spacing-04/);
      assert.match(reviewText, /consistency-04/);
    });
  });

  it("returns a friendly error when the image is missing", async () => {
    await withClient(async (client) => {
      const result = await client.callTool({
        name: "extract_palette",
        arguments: { image: "/tmp/atelier-no-such-file.png" },
      });
      assert.equal(result.isError, true);
      assert.match(textOf(result), /找不到这张图/);
    });
  });

  it("loads a palette from a local HTTP URL", async () => {
    const image = await writeBandFixture();
    const bytes = await readFile(image);
    const server = createServer((req, res) => {
      if (req.url === "/bands.png") {
        res.writeHead(200, { "Content-Type": "image/png" });
        res.end(bytes);
        return;
      }
      res.writeHead(404);
      res.end("missing");
    });

    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    assert.ok(address && typeof address === "object");
    const url = `http://127.0.0.1:${address.port}/bands.png`;

    try {
      await withClient(async (client) => {
        const result = await client.callTool({
          name: "extract_palette",
          arguments: { image: url, count: 3 },
        });
        assert.equal(result.isError, undefined);
        assert.match(textOf(result), /#C45C4A/i);
      });
    } finally {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
  });
});

describe("MCP Inspector", () => {
  it("lists and calls tools through the inspector CLI", async () => {
    const image = await writeBandFixture();

    const list = await runInspector(["--method", "tools/list"]);
    assert.match(list, /extract_palette/);
    assert.match(list, /palette_variants/);
    assert.match(list, /design_tokens/);
    assert.match(list, /get_design_rules/);
    assert.match(list, /review_ui/);

    const extracted = await runInspector([
      "--method",
      "tools/call",
      "--tool-name",
      "extract_palette",
      "--tool-arg",
      `image=${image}`,
      "--tool-arg",
      "count=3",
    ]);
    assert.match(extracted, /#C45C4A/i);

    const variants = await runInspector([
      "--method",
      "tools/call",
      "--tool-name",
      "palette_variants",
      "--tool-arg",
      'colors=["#C45C4A","#2C5F6E"]',
      "--tool-arg",
      "mood=warm",
    ]);
    assert.match(variants, /互补对照/);

    const tokens = await runInspector([
      "--method",
      "tools/call",
      "--tool-name",
      "design_tokens",
      "--tool-arg",
      'colors=["#C45C4A","#F2E6D8"]',
      "--tool-arg",
      "format=obsidian",
    ]);
    assert.match(tokens, /theme-light/);

    const rules = await runInspector([
      "--method",
      "tools/call",
      "--tool-name",
      "get_design_rules",
      "--tool-arg",
      "category=color",
    ]);
    assert.match(rules, /color-02/);
  });
});

function runInspector(extra: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [
        join(root, "node_modules/@modelcontextprotocol/inspector/clients/launcher/build/index.js"),
        "--cli",
        process.execPath,
        serverPath,
        ...extra,
      ],
      { cwd: root },
    );
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += String(chunk);
    });
    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`inspector exited ${code}: ${stderr || stdout}`));
        return;
      }
      resolve(`${stdout}\n${stderr}`);
    });
  });
}
