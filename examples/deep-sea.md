# Water lilies → deep-sea

Atelier case for a water-lily painting. Colors come from the built Atelier package (`extract_palette`, `palette_variants`, `design_tokens`). No HEX values were invented.

## Source image

![Water lily painting](water-lilies.jpg)

- File: [`examples/water-lilies.jpg`](water-lilies.jpg)
- Size: 1280 × 1202
- Tool: `extract_palette` with `count: 6`

Atelier summary: 这张图的主色是橄榄（#646545），约占画面的 24.2%。旁边托着深灰和中灰。整体偏暖，适合封面或品牌主视觉。主色落在中间明度，做按钮或标签都还好使。

## Extracted colors

| Share | HEX | RGB | HSL |
| --- | --- | --- | --- |
| 24.2% | `#646545` | 100, 101, 69 | 62°, 18.8%, 33.3% |
| 23.2% | `#6A676E` | 106, 103, 110 | 266°, 3.3%, 41.8% |
| 15.5% | `#93937F` | 147, 147, 127 | 60°, 8.5%, 53.7% |
| 14.9% | `#918CAC` | 145, 140, 172 | 249°, 16.2%, 61.2% |
| 13.7% | `#3A3931` | 58, 57, 49 | 53°, 8.4%, 21.0% |
| 8.5% | `#D1D0C9` | 209, 208, 201 | 53°, 8.0%, 80.4% |

## Deep-sea variants

`palette_variants` with mood `deep-sea` returned three families:

### Complementary · 互补对照

`#1F2F2F` `#1A0F14` `#3B535A` `#191014` `#EEF1F1` `#242E2D`

深海青对上一线暖光，适合夜间仪表盘，高光只留给关键操作。

### Analogous · 邻近调和

`#64917E` `#7AA39A` `#92B4B3` `#ABC0C5` `#C3CED5`

蓝绿在邻近里慢慢过渡，适合专注工具或冥想类产品的背景。

### Lightness ladder · 明度阶梯 (chosen)

`#E7EEEE` `#BCC1C7` `#87A0A0` `#507271` `#2F3237`

从雾蓝沉到墨青，适合深色工作台，文字用最浅那一档托住。

**Why this variant:** the ladder is the only deep-sea family whose `design_tokens` roles can carry body text. Mist `#E7EEEE` against ink `#2F3237` measures about 10.9:1. The analogous pond greens sit too close in value (text on background about 2.2:1). Complementary crushed most of the family into near-black, and its accent landed on the same ink as the text.

## CSS variables

Written by `design_tokens` with format `css` from the lightness-ladder HEX list. Saved in [`examples/deep-sea.css`](deep-sea.css). Preview: [`preview.html`](../preview.html).

```css
:root {
  --atelier-bg: #E7EEEE;
  --atelier-surface: #DEE5E5;
  --atelier-border: #CAD0D1;
  --atelier-muted: #75797D;
  --atelier-text: #2F3237;
  --atelier-accent: #507271;
  --atelier-swatch-1: #E7EEEE;
  --atelier-swatch-2: #BCC1C7;
  --atelier-swatch-3: #87A0A0;
  --atelier-swatch-4: #507271;
  --atelier-swatch-5: #2F3237;
}
```

| Variable | Role |
| --- | --- |
| `--atelier-bg` | page background |
| `--atelier-surface` | cards and panels |
| `--atelier-border` | hairlines |
| `--atelier-muted` | quiet UI, shown as a swatch |
| `--atelier-text` | body copy and the filled button |
| `--atelier-accent` | kelp accent for chips, focus, tide |
| `--atelier-swatch-1` … `--atelier-swatch-5` | the five ladder colors |

## Preview screenshots

Desktop:

![Deep-sea preview on desktop](deep-sea-preview-desktop.png)

Desktop after typing in the sample fields:

![Deep-sea preview after interaction](deep-sea-preview-interaction.png)

Mobile:

![Deep-sea preview on mobile](deep-sea-preview-mobile.png)

## review_ui result

The README demo says `review_ui` checks a result against 20 design rules. This repository does not ship that tool.

What was actually run:

1. Built Atelier MCP (`npm install && npm run build`) and listed tools over stdio. The server exposes only `extract_palette`, `palette_variants`, and `design_tokens`.
2. Called `review_ui` anyway. The server answered: `MCP error -32602: Tool review_ui not found`.
3. Searched the repo, `dist/`, git history, and connected MCP namespaces. There is no design-rules checker, no `critique_ui`, and no 20-rule list in the shipped code.

So there is no `review_ui` findings list to re-check. The preview was still opened at `http://127.0.0.1:8765/preview.html` and checked in the browser on desktop and mobile. After a contrast pass on the generated tokens, two preview styles were changed so type stayed readable:

- The kicker had used `--atelier-accent` on `--atelier-surface` (about 4.13:1). It now uses `--atelier-text`.
- The filled button had used mist labels on kelp `--atelier-accent` (about 4.48:1). It now uses mist labels on `--atelier-text`.

`--atelier-muted` (`#75797D`) stays in the token file. Small captions on the preview use `--atelier-text` instead, because muted on the mist background is about 3.73:1.
