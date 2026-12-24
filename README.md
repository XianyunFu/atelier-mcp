<div align="center">

# Atelier MCP

**A taste layer for AI agents.**

Give a coding agent a designer's eye: pull a real palette from an image,
invent three mood variants, and paste the result out as design tokens.

![version](https://img.shields.io/badge/version-0.1.0-blue)
![node](https://img.shields.io/badge/node-%E2%89%A522-lightgrey)
![mcp](https://img.shields.io/badge/MCP-stdio-purple)
![license](https://img.shields.io/badge/license-MIT-green)

[简体中文](https://github.com/XianyunFu/atelier-mcp/blob/main/README-zh-CN.md) · **English**

![Atelier MCP](https://raw.githubusercontent.com/XianyunFu/atelier-mcp/main/assets/showcase.jpg)

</div>

> Atelier does not invent colors from a prompt. It reads pixels, then talks about them the way a designer would.

---

## 🎨 Why Atelier?

Most agents can write CSS. Fewer can look at a photograph and decide which six colors actually belong on the page.

- **Real pixels** — `extract_palette` decodes the image in pure JavaScript and clusters color in CIELAB, not by guessing from a filename
- **Mood, not a random shuffle** — `palette_variants` walks complementary, analogous, and lightness-ladder harmony, then tints the result toward a mood
- **Paste-ready tokens** — `design_tokens` writes CSS variables, Tailwind colors, or Obsidian theme snippets
- **A card you can see** — `xy-atelier demo <image>` prints the palette as ANSI truecolor swatches in the terminal
- **No native build** — image decoding uses Jimp. No `sharp`, no node-gyp

---

## 🧰 Tools

| Tool | What it does |
| --- | --- |
| `extract_palette` | Read a local image path or URL and return HEX / RGB / HSL / share, plus a short Chinese note |
| `palette_variants` | Take HEX colors and one of [20 moods](#moods), in Chinese or English, and return 3 variants |
| `design_tokens` | Turn HEX colors into `css`, `tailwind`, or `obsidian` snippets |
| `get_design_rules` | Return the 20 UI design rules, optionally filtered by `color`, `spacing`, `hierarchy`, or `consistency` |
| `review_ui` | Check HTML/CSS and/or a screenshot against those 20 rules and return issues with rule ids and fixes |

Every tool returns structured data **and** a human-readable Chinese summary.

### Moods

| Mood | Say | Looks like |
| --- | --- | --- |
| `restrained` | 克制、高级感、极简 | Low saturation, keeps the source hue |
| `sakura` | 粉粉的、日系、少女 | Petal pinks |
| `deep-sea` | 深海、夜晚、神秘 | Night blues, dark and quiet |
| `warm` | 温暖、治愈、秋天、咖啡 | Clay, amber, coffee |
| `fresh` | 清新、春天、嫩绿 | New-leaf greens |
| `vintage` | 复古、胶片、怀旧 | Old paper, mustard, rust, faded teal |
| `forest` | 森林、自然、苔藓 | Moss to dark pine |
| `sunset` | 日落、黄昏、晚霞 | Apricot, coral, plum, night blue |
| `ocean` | 海洋、海边、夏天 | Clear turquoise water |
| `lavender` | 薰衣草、紫色、梦幻 | Soft purples |
| `mono` | 黑白、灰、单色 | True neutral grays, no tint |
| `vivid` | 鲜艳、醒目、活力 | High saturation, keeps the source hue |
| `tech` | 科技感、未来、数码 | Electric blue on deep space |
| `neon` | 霓虹、赛博朋克、电音 | Cyan and magenta on near-black |
| `morandi` | 莫兰迪、高级灰、雾霾 | Dusty pink, sage, haze blue |
| `macaron` | 马卡龙、可爱、甜美 | Candy pastels in several hues |
| `cream` | 奶油、米色、燕麦 | Oat, ivory, very light |
| `luxury` | 奢华、黑金、轻奢 | Black and gold |
| `ice` | 冰雪、冬天、冰川 | Snow and pale blue |
| `festive` | 喜庆、过年、春节 | Red and gold |

English synonyms work too, such as cozy, retro, or cyberpunk. A word outside the list still returns a usable custom palette, along with the full list of moods.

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

### The Great Wave → restrained

![Great Wave preview](https://raw.githubusercontent.com/XianyunFu/atelier-mcp/main/examples/great-wave-preview-desktop.png)

Hokusai's Great Wave, quieted into a restrained ladder: foam #EEEFE6, mist #BDC7BD, amber #B69D72, olive #70754D, ink #2F372F. Body contrast ≈ 10.6:1. Full case: [examples/great-wave.md](https://github.com/XianyunFu/atelier-mcp/blob/main/examples/great-wave.md)

### Almond Blossom → original colors

![Almond Blossom preview](https://raw.githubusercontent.com/XianyunFu/atelier-mcp/main/examples/almond-blossom-preview-desktop.png)

Van Gogh's Almond Blossom, kept in its original colors: sky #55A4A7, sea #398F98, olive #8D9B78, petal #BDC6AC, leaf #547760, bark #2B402F. The preview cards sit on pale cyan #F5F8F8 over a pale cyan page #EBF1F1; petal stays a small chip accent. Full case: [examples/almond-blossom.md](https://github.com/XianyunFu/atelier-mcp/blob/main/examples/almond-blossom.md)

Van Gogh Museum, Amsterdam (Vincent van Gogh Foundation)

### Wisteria and church → rules review

![Wisteria review before](https://raw.githubusercontent.com/XianyunFu/atelier-mcp/main/examples/wisteria-review-before.png)

![Wisteria review after](https://raw.githubusercontent.com/XianyunFu/atelier-mcp/main/examples/wisteria-review-after.png)

A photo of white wisteria and a church kept its original colors; `review_ui` caught uneven card gaps, weak body contrast, and three fighting main colors, then the page was fixed one rule at a time. Full case: [examples/rules-review.md](https://github.com/XianyunFu/atelier-mcp/blob/main/examples/rules-review.md)

---

## 📦 Installation

Requires **Node.js 22** or newer.

### With npx (recommended)

Nothing to clone or build. `npx` works from npm version 0.1.0 onward.

```bash
npx -y xy-atelier
```

That starts the MCP server on stdio, which is what your agent runs. To try the color card in a terminal without an agent:

```bash
npx -y xy-atelier demo ./cover.png
```

### From source (for developers)

```bash
git clone https://github.com/XianyunFu/atelier-mcp.git
cd atelier-mcp
npm install
npm run build
node dist/index.js demo ./cover.png
```

---

## 🔌 Configure the MCP server

### Grok Build and Cursor

Grok Build's Agents Window and Cursor read the same file: `.cursor/mcp.json` in the project, or `~/.cursor/mcp.json` for every project. Save this, then reload:

```json
{
  "mcpServers": {
    "atelier": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "xy-atelier"]
    }
  }
}
```

For Grok Build's terminal UI, run:

```bash
grok mcp add atelier -- npx -y xy-atelier
```

Or add it to `~/.grok/config.toml`:

```toml
[mcp_servers.atelier]
command = "npx"
args = ["-y", "xy-atelier"]
```

### Claude Code

Project file `.mcp.json`:

```json
{
  "mcpServers": {
    "atelier": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "xy-atelier"]
    }
  }
}
```

Or from the CLI:

```bash
claude mcp add --transport stdio atelier -- npx -y xy-atelier
```

### Alternative: use a local build

If you built from source, use `node` and the path to `dist/index.js` on your machine instead. This JSON works for Grok Build, Cursor, and Claude Code, in the same files as above:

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

From the command line:

```bash
# Grok Build
grok mcp add atelier -- node /absolute/path/to/atelier-mcp/dist/index.js

# Claude Code
claude mcp add --transport stdio atelier -- node /absolute/path/to/atelier-mcp/dist/index.js
```

In `~/.grok/config.toml`:

```toml
[mcp_servers.atelier]
command = "node"
args = ["/absolute/path/to/atelier-mcp/dist/index.js"]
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

`npm test` builds the server, checks palette accuracy against a known color-band image, calls all five tools through a real MCP server, and tries every mood once.

Logs from the stdio server go to stderr. stdout is reserved for the protocol.

---

## 📄 License

MIT
