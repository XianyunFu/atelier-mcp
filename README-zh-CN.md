<div align="center">

# Atelier MCP

**给 AI 编程 agent 用的审美工具箱。**

让会写代码的 agent 也长出一点设计眼光：从图片里抽出真实色板，
按情绪做出三组变体，再写成可以直接粘贴的设计变量。

![version](https://img.shields.io/badge/version-0.1.0-blue)
![node](https://img.shields.io/badge/node-%E2%89%A522-lightgrey)
![mcp](https://img.shields.io/badge/MCP-stdio-purple)
![license](https://img.shields.io/badge/license-MIT-green)

**简体中文** · [English](README.md)

![Atelier MCP](assets/showcase.jpg)


</div>

> Atelier 不靠提示词空想颜色。它先读像素，再像设计师那样说话。

---

## 🎨 为什么是 Atelier？

多数 agent 会写 CSS，却很少能看着一张照片，判断哪六个颜色真正该上页面。

- **真像素** — `extract_palette` 用纯 JavaScript 解码图片，在 CIELAB 里聚类，不靠文件名猜颜色
- **情绪，不是乱洗牌** — `palette_variants` 走互补、邻近、明度阶梯，再按情绪轻轻偏色
- **能直接粘贴的变量** — `design_tokens` 写出 CSS 变量、Tailwind 色板，或 Obsidian 主题片段
- **一张看得见的色卡** — `xy-atelier demo <图片>` 在终端用 ANSI 真彩色块打印色板
- **不用原生编译** — 图片解码用 Jimp，不依赖 `sharp`，也不走 node-gyp

---

## 🧰 工具

| 工具 | 做什么 |
| --- | --- |
| `extract_palette` | 读取本地图片路径或 URL，返回 HEX / RGB / HSL / 占比，并附一句中文小结 |
| `palette_variants` | 输入 HEX 色值和一个情绪词（[20 种情绪](#情绪)，中英文都行），给出 3 组变体 |
| `design_tokens` | 把 HEX 色值写成 `css`、`tailwind` 或 `obsidian` 片段 |
| `get_design_rules` | 给出 20 条界面设计规则，可按 `color`、`spacing`、`hierarchy`、`consistency` 筛选 |
| `review_ui` | 用这 20 条规则检查 HTML/CSS 或截图，返回带规则编号和改法的问题清单 |

每个工具都会同时给出结构化数据，以及一段给人看的中文小结。

### 情绪

| 情绪 | 可以这样说 | 样子 |
| --- | --- | --- |
| `restrained` | 克制、高级感、极简 | 低饱和，保留原来的色相 |
| `sakura` | 粉粉的、日系、少女 | 花瓣一样的粉 |
| `deep-sea` | 深海、夜晚、神秘 | 安静的深蓝 |
| `warm` | 温暖、治愈、秋天、咖啡 | 陶土、琥珀、咖啡色 |
| `fresh` | 清新、春天、嫩绿 | 新叶的绿 |
| `vintage` | 复古、胶片、怀旧 | 旧纸、芥末、锈红、旧青 |
| `forest` | 森林、自然、苔藓 | 从苔藓到深松林 |
| `sunset` | 日落、黄昏、晚霞 | 杏橙、珊瑚、莓紫、夜蓝 |
| `ocean` | 海洋、海边、夏天 | 清透的青绿海水 |
| `lavender` | 薰衣草、紫色、梦幻 | 柔和的紫 |
| `mono` | 黑白、灰、单色 | 纯正中性灰，不带偏色 |
| `vivid` | 鲜艳、醒目、活力 | 高饱和，保留原来的色相 |
| `tech` | 科技感、未来、数码 | 电光蓝配深空蓝 |
| `neon` | 霓虹、赛博朋克、电音 | 青与洋红落在近黑上 |
| `morandi` | 莫兰迪、高级灰、雾霾 | 灰粉、灰绿、雾蓝 |
| `macaron` | 马卡龙、可爱、甜美 | 多种糖果浅色 |
| `cream` | 奶油、米色、燕麦 | 燕麦与象牙白，整体很浅 |
| `luxury` | 奢华、黑金、轻奢 | 黑底鎏金 |
| `ice` | 冰雪、冬天、冰川 | 雪白与浅冰蓝 |
| `festive` | 喜庆、过年、春节 | 正红配金 |

英文近义词也认，比如 cozy、retro、cyberpunk。说了表里没有的词，也会得到一组能直接用的自定色板，并附上全部可用情绪。

---

## 三种用法

多数时候，一句话就够了。选对你要的那一种，agent 会调用旁边写明的工具。

- **直接用图里的颜色，不改情绪。** 对 agent 说：「提取这幅画的颜色，写成 CSS 变量。」调用：`extract_palette`，然后 `design_tokens`。
- **借一种情绪，把色板转过去。** 对 agent 说：「提取这幅画的颜色，转成樱花情绪，再写成 CSS 变量。」调用：`extract_palette`、`palette_variants`、`design_tokens`。
- **只检查设计规则。** 对 agent 说：「按设计规则检查这个页面。」调用：`get_design_rules` 和/或 `review_ui`。

---

## 🌸 示范：杏花 → 樱花

对 agent 说一句话：「提取这幅画的颜色，转成樱花情绪，再写成 CSS 变量。」

Atelier 先量出真实色板（天空 #5b8a8c 占 31%、花瓣 #d8dcc0 占 8%、树干 #273026 占 5%），palette_variants 把它变成樱花色系（雾白 #fef4f7、花瓣 #f2dae1、盛开 #c87b94、深樱 #a25371、嫩叶 #9bb196），design_tokens 写成可直接粘贴的 CSS 变量，review_ui 再对照 20 条设计规则检查——它在人看到之前就抓到了一处间距不一致（16px 与 8px）。

---

## 🖼️ 案例展示

### 巨浪 → 克制

![巨浪预览](examples/great-wave-preview-desktop.png)

葛饰北斋的巨浪被收成克制明度阶梯：浪沫 #EEEFE6、雾 #BDC7BD、琥珀 #B69D72、橄榄 #70754D、墨 #2F372F。正文对比度约 10.6:1。完整案例见 [examples/great-wave.md](examples/great-wave.md)。

### 杏花 → 原色

![杏花预览](examples/almond-blossom-preview-desktop.png)

梵高的杏花保留画中原色：天空 #55A4A7、海水 #398F98、橄榄 #8D9B78、花瓣 #BDC6AC、叶子 #547760、树皮 #2B402F。预览卡片铺在浅青近白 #F5F8F8 上，页面底是浅青 #EBF1F1；花瓣色只留作小面积标签点缀。完整案例见 [examples/almond-blossom.md](examples/almond-blossom.md)。

梵高博物馆，阿姆斯特丹（梵高基金会）

### 白藤与教堂 → 规则检查

![规则检查前](examples/wisteria-review-before.png)

![规则检查后](examples/wisteria-review-after.png)

白藤与教堂的照片保留抽出的原色；`review_ui` 查出卡片间距不一、正文对比不足、三个主色互相抢戏，再按建议一条条改完。完整案例见 [examples/rules-review.md](examples/rules-review.md)。

---

## 📦 安装

需要 **Node.js 22** 或更新版本。

### 用 npx（推荐）

不用克隆，也不用构建。npx 方式从 npm 0.1.0 版起可用。

```bash
npx -y xy-atelier
```

这条命令会在 stdio 上启动 MCP 服务，agent 运行的就是它。不经过 agent，也可以先在终端看色卡：

```bash
npx -y xy-atelier demo ./cover.png
```

### 从源码构建（开发者）

```bash
git clone https://github.com/XianyunFu/atelier-mcp.git
cd atelier-mcp
npm install
npm run build
node dist/index.js demo ./cover.png
```

---

## 🔌 配置 MCP

### Grok Build 与 Cursor

Grok Build 的 Agents 窗口和 Cursor 读的是同一个文件：项目里的 `.cursor/mcp.json`，或对所有项目生效的 `~/.cursor/mcp.json`。写入下面这段，然后重新加载：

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

Grok Build 的终端界面，运行：

```bash
grok mcp add atelier -- npx -y xy-atelier
```

或写进 `~/.grok/config.toml`：

```toml
[mcp_servers.atelier]
command = "npx"
args = ["-y", "xy-atelier"]
```

### Claude Code

项目文件 `.mcp.json`：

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

或用命令行：

```bash
claude mcp add --transport stdio atelier -- npx -y xy-atelier
```

### 备选：使用本地构建

如果你是从源码构建的，就改用 `node`，再加上你机器上 `dist/index.js` 的路径。下面这段 JSON 对 Grok Build、Cursor 和 Claude Code 都适用，写进上面说的同一个文件：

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

用命令行：

```bash
# Grok Build
grok mcp add atelier -- node /absolute/path/to/atelier-mcp/dist/index.js

# Claude Code
claude mcp add --transport stdio atelier -- node /absolute/path/to/atelier-mcp/dist/index.js
```

写进 `~/.grok/config.toml`：

```toml
[mcp_servers.atelier]
command = "node"
args = ["/absolute/path/to/atelier-mcp/dist/index.js"]
```

---

## 🌸 示例对话

> **你：** 看看 `covers/harbor.jpg`，给笔记应用做一套克制的色板。
>
> **Agent：** 先调用 `extract_palette` 读图，再用情绪 `restrained` 调用 `palette_variants`，最后用 `css` 格式调用 `design_tokens`。
>
> **Atelier：** 这张图的主色是深海蓝，约占画面的 41%。邻近色收得很近，适合长时间阅读的文档和笔记，颜色几乎退到纸后面。

---

## 🔧 本地开发

```bash
npm install
npm run build
npm test
npm run inspect
```

`npm test` 会先构建服务，用一张已知色块图核对抽色和占比，再通过真实的 MCP 服务调用全部五个工具，并把每种情绪各测一次。

stdio 服务的日志走 stderr。stdout 留给协议本身。

---

## 📄 许可

MIT
