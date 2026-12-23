<div align="center">

# Atelier MCP

**A taste layer for AI agents.**

Give a coding agent a designer's eye: pull a real palette from an image,
invent three mood variants, and paste the result out as design tokens.

![version](https://img.shields.io/badge/version-0.1.0-blue)
![node](https://img.shields.io/badge/node-%E2%89%A522-lightgrey)
![mcp](https://img.shields.io/badge/MCP-stdio-purple)
![license](https://img.shields.io/badge/license-MIT-green)

[简体中文](README.zh-CN.md) · **English**

![Atelier MCP](assets/showcase.jpg)

</div>

> Atelier does not invent colors from a prompt. It reads pixels, then talks about them the way a designer would.

---

## 🎨 Why Atelier?

Most agents can write CSS. Fewer can look at a photograph and decide which six colors actually belong on the page.

- **Real pixels** — `extract_palette` decodes the image in pure JavaScript and clusters color in CIELAB, not by guessing from a filename
- **Mood, not a random shuffle** — `palette_variants` walks complementary, analogous, and lightness-ladder harmony, then tints the result toward a mood
- **Paste-ready tokens** — `design_tokens` writes CSS variables, Tailwind colors, or Obsidian theme snippets
- **A card you can see** — `atelier demo <image>` prints the palette as ANSI truecolor swatches in the terminal
- **No native build** — image decoding uses Jimp. No `sharp`, no node-gyp

---

## 🧰 Tools

| Tool | What it does |
| --- | --- |
| `extract_palette` | Read a local path or URL, return HEX / RGB / HSL / share, plus a short Chinese note |
| `palette_variants` | Take HEX colors and a mood (`restrained`, `sakura`, `deep-sea`, `warm`) and return 3 variants |
| `design_tokens` | Turn HEX colors into `css`, `tailwind`, or `obsidian` snippets |
| `get_design_rules` | Return the 20 UI design rules, optionally filtered by `color`, `spacing`, `hierarchy`, or `consistency` |
| `review_ui` | Check HTML/CSS and/or a screenshot against those 20 rules and return issues with rule ids and fixes |

Every tool returns structured data **and** a human-readable Chinese summary.

---

## Three ways to use it

Three sentences cover most of the work. Pick the one that matches what you want, and the agent calls the tools named beside it.

- **Use the colors as they are.** Say: "Extract the colours from this painting and write CSS variables." Tools: `extract_palette`, then `design_tokens`.
- **Borrow a feeling.** Say: "Extract the colours from this painting, shift them to a sakura mood, and write CSS variables." Tools: `extract_palette`, `palette_variants`, `design_tokens`.
- **Check the rules only.** Say: "Check this page against the design rules." Tools: `get_design_rules` and/or `review_ui`.

---

## 🌸 Demo: Almond Blossom → sakura

One sentence to your agent: "Extract the colours from this painting, shift them to a sakura mood, and write CSS variables."

Atelier extracts the real palette (#5b8a8c sky 31%, #d8dcc0 petal 8%, #273026 bark 5%), palette_variants turns it into a sakura family (#fef4f7 mist, #f2dae1 petal, #c87b94 bloom, #a25371 deep, #9bb196 leaf), design_tokens writes ready-to-paste CSS variables, and review_ui checks the result against 20 design rules — it caught a spacing inconsistency (16px vs 8px) before a human saw it.

---

## 🖼️ Examples

### Water lilies → deep-sea

![Deep-sea preview](examples/deep-sea-preview-desktop.png)

Monet's water lilies, pulled into a deep-sea ladder: mist #E7EEEE, fog #BCC1C7, tide #87A0A0, kelp #507271, ink #2F3237. Body contrast ≈ 10.9:1. Full case: [examples/deep-sea.md](examples/deep-sea.md)

### The Great Wave → restrained

![Great Wave preview](examples/great-wave-preview-desktop.png)

Hokusai's Great Wave, quieted into a restrained ladder: foam #EEEFE6, mist #BDC7BD, amber #B69D72, olive #70754D, ink #2F372F. Body contrast ≈ 10.6:1. Full case: [examples/great-wave.md](examples/great-wave.md)

### Almond Blossom → original colors

![Almond Blossom preview](examples/almond-blossom-preview-desktop.png)

Van Gogh's Almond Blossom, kept in its original colors: sky #55A4A7, sea #398F98, olive #8D9B78, petal #BDC6AC, leaf #547760, bark #2B402F. Full case: [examples/almond-blossom.md](examples/almond-blossom.md)

Van Gogh Museum, Amsterdam (Vincent van Gogh Foundation)

### Wisteria and church → rules review

![Wisteria review before](examples/wisteria-review-before.png)

![Wisteria review after](examples/wisteria-review-after.png)

A photo of white wisteria and a church kept its original colors; `review_ui` caught uneven card gaps, weak body contrast, and three fighting main colors, then the page was fixed one rule at a time. Full case: [examples/rules-review.md](examples/rules-review.md)

---

## 📦 Installation

Requires **Node.js 22** or newer.

```bash
git clone https://github.com/XianyunFu/atelier-mcp.git
cd atelier-mcp
npm install
npm run build
```

Then point your agent at the built entry:

```bash
node /absolute/path/to/atelier-mcp/dist/index.js
```

Once the package is published:

```bash
npx -y atelier-mcp
```

Try the color card without an agent:

```bash
npx atelier demo ./cover.png
# or, from a local build:
node dist/index.js demo ./cover.png
```

---

## 🔌 Configure the MCP server

Replace `/absolute/path/to/atelier-mcp/dist/index.js` with the path on your machine. After publish, you can swap the command for `npx` and the args for `["-y", "atelier-mcp"]`.

### Grok Build

Agents Window — project file `.cursor/mcp.json`, or global `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "atelier": {
      "command": "node",
      "args": ["/absolute/path/to/atelier-mcp/dist/index.js"]
    }
  }
}
```

Terminal UI:

```bash
grok mcp add atelier -- node /absolute/path/to/atelier-mcp/dist/index.js

```

Or in `~/.grok/config.toml`:

```toml
[mcp_servers.atelier]
command = "node"
args = ["/absolute/path/to/atelier-mcp/dist/index.js"]
```

### Cursor

Same JSON as Grok Build Agents Window. Save it to `.cursor/mcp.json` in the project, or `~/.cursor/mcp.json` for every project, then reload.

```json
{
  "mcpServers": {
    "atelier": {
      "type": "stdio",
      "command": "node",
      "args": ["/absolute/path/to/atelier-mcp/dist/index.js"]
    }
  }
}
```

### Claude Code

Project file `.mcp.json`:

```json
{
  "mcpServers": {
    "atelier": {
      "type": "stdio",
      "command": "node",
      "args": ["/absolute/path/to/atelier-mcp/dist/index.js"]
    }
  }
}
```

Or from the CLI:

```bash
claude mcp add --transport stdio atelier -- node /absolute/path/to/atelier-mcp/dist/index.js
```

---

## 🌸 Example conversation

> **You:** Look at `covers/harbor.jpg` and give me a restrained palette for a notes app.
>
> **Agent:** calls `extract_palette` with the image, then `palette_variants` with mood `restrained`, then `design_tokens` with format `css`.
>
> **Atelier:** 这张图的主色是深海蓝，约占画面的 41%。邻近色收得很近，适合长时间阅读的文档和笔记，颜色几乎退到纸后面。

---

## 🔧 Local development

```bash
npm install
npm run build
npm test
npm run inspect
```

`npm test` builds the server, checks palette accuracy against a known color-band image, and calls all three tools through the MCP client and MCP Inspector CLI.

Logs from the stdio server go to stderr. stdout is reserved for the protocol.

---

## 📄 License

MIT
