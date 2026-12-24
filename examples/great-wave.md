# The Great Wave → restrained

Atelier case for Hokusai's Great Wave. Colors come from the built Atelier package (`extract_palette`, `palette_variants`, `design_tokens`). No HEX values were invented.

## Source image

![The Great Wave painting](great-wave.jpg)

- File: [`examples/great-wave.jpg`](great-wave.jpg)
- Size: 1280 × 871
- Tool: `extract_palette` with `count: 6`

Atelier summary: 这张图的主色是浅橄榄（#EFF2DA），约占画面的 32.9%。旁边托着中灰和琥珀。整体偏暖，适合封面或品牌主视觉。底已经很亮了，正文颜色记得再压深一档。

## Extracted colors

| Share | HEX | RGB | HSL |
| --- | --- | --- | --- |
| 32.9% | `#EFF2DA` | 239, 242, 218 | 67°, 48.0%, 90.2% |
| 22.3% | `#9DAA9D` | 157, 170, 157 | 120°, 7.1%, 64.1% |
| 19.6% | `#F3D198` | 243, 209, 152 | 38°, 79.1%, 77.5% |
| 14.7% | `#212F59` | 33, 47, 89 | 225°, 45.9%, 23.9% |
| 6.0% | `#394749` | 57, 71, 73 | 187°, 12.3%, 25.5% |
| 4.6% | `#2E6A95` | 46, 106, 149 | 205°, 52.8%, 38.2% |

## Restrained variants

`palette_variants` with mood `restrained` returned three families:

### Complementary · 互补对照

`#E0D2BB` `#CDD3DD` `#EFEDDC` `#9CA8BC` `#F1F0EE` `#2E2A24`

互补色被压得很低，适合需要一点对照、却不想抢戏的工具界面。

### Analogous · 邻近调和

`#A26552` `#B48A6A` `#C1AB85` `#CFC7A0` `#DCDDBB`

邻近色收得很近，适合长时间阅读的文档和笔记，颜色几乎退到纸后面。

### Lightness ladder · 明度阶梯 (chosen)

`#EEEFE6` `#BDC7BD` `#B69D72` `#70754D` `#2F372F`

同一色相排出明度阶梯，适合做克制的层级界面，清楚却不吵。

**Why this variant:** the ladder is the restrained family that can carry body text and still keep a usable accent. Foam `#EEEFE6` against ink `#2F372F` measures about 10.61:1, well above the 4.5:1 body floor. Complementary body contrast is also strong (paper `#F1F0EE` on ink `#2E2A24` about 12.52:1), but its accent `#E0D2BB` sits at about 1.31:1 on that paper, so chips and focus rings disappear. Analogous fails body contrast: clay `#A26552` on reed `#DCDDBB` is about 3.34:1, and its accent is the same as the background.

## CSS variables

Written by `design_tokens` with format `css` from the lightness-ladder HEX list. Saved in [`examples/great-wave.css`](great-wave.css). Preview: [`examples/preview-great-wave.html`](preview-great-wave.html). The existing deep-sea preview stays at [`preview.html`](../preview.html).

```css
:root {
  --atelier-bg: #EEEFE6;
  --atelier-surface: #E4E6DD;
  --atelier-border: #CFD2C9;
  --atelier-muted: #787D75;
  --atelier-text: #2F372F;
  --atelier-accent: #B69D72;
  --atelier-swatch-1: #EEEFE6;
  --atelier-swatch-2: #BDC7BD;
  --atelier-swatch-3: #B69D72;
  --atelier-swatch-4: #70754D;
  --atelier-swatch-5: #2F372F;
}
```

| Variable | Role |
| --- | --- |
| `--atelier-bg` | page background |
| `--atelier-surface` | cards and panels |
| `--atelier-border` | hairlines |
| `--atelier-muted` | quiet UI, shown as a swatch |
| `--atelier-text` | body copy and the filled button |
| `--atelier-accent` | amber accent for chips, focus, and the amber swatch |
| `--atelier-swatch-1` … `--atelier-swatch-5` | the five ladder colors |

## Preview screenshots

Desktop:

![Great Wave preview on desktop](great-wave-preview-desktop.png)

Desktop after typing in the sample fields:

![Great Wave preview after interaction](great-wave-preview-interaction.png)

Mobile:

![Great Wave preview on mobile](great-wave-preview-mobile.png)

## review_ui result

`review_ui` checked [`examples/preview-great-wave.html`](preview-great-wave.html), [`examples/great-wave.css`](great-wave.css), and the screenshots in this folder against the 20 rules from `get_design_rules` ([`rules/design-rules.json`](../rules/design-rules.json)).

Desktop, mobile, and interaction screenshots all returned an empty issue list. Summary: 我按 20 条设计规则看过了，这一稿没有要改的地方。

Measured screenshot margins:

| Screenshot | Left | Right | Top | Sharpness |
| --- | --- | --- | --- | --- |
| `great-wave-preview-desktop.png` | 80px | 80px | 32px | 1916.3 |
| `great-wave-preview-mobile.png` | 48px | 48px | 64px | 1266.6 |
| `great-wave-preview-interaction.png` | 80px | 80px | 32px | 1953.1 |

`--atelier-muted` (`#787D75`) stays in the token file. Small captions on the preview use `--atelier-text` instead, because muted on the foam background is about 3.63:1. Amber `--atelier-accent` (`#B69D72`) stays on chips, focus rings, and the amber swatch; it is about 2.25:1 on foam, so it is not used for body copy. The filled button uses foam labels on ink `--atelier-text`.
