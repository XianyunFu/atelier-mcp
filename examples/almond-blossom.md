# Almond Blossom → original colors

Atelier case for Van Gogh's Almond Blossom. Colors come from the built Atelier package (`extract_palette`, `design_tokens`). The six extracted HEX values stay as they were. `palette_variants` was not called.

Credit: Van Gogh Museum, Amsterdam (Vincent van Gogh Foundation)

## Source image

![Almond Blossom painting](almond-blossom.jpg)

- File: [`examples/almond-blossom.jpg`](almond-blossom.jpg)
- Size: 1024 × 809
- Tool: `extract_palette` with `count: 6`
- Credit: Van Gogh Museum, Amsterdam (Vincent van Gogh Foundation)

Atelier summary: 这张图的主色是青瓷（#55A4A7），约占画面的 42.4%。旁边托着海蓝和橄榄。整体偏冷，适合工具界面或夜间阅读。主色落在中间明度，做按钮或标签都还好使。

## Extracted colors

| Share | HEX | RGB | HSL |
| --- | --- | --- | --- |
| 42.4% | `#55A4A7` | 85, 164, 167 | 182°, 32.5%, 49.4% |
| 27.6% | `#398F98` | 57, 143, 152 | 186°, 45.5%, 41.0% |
| 9.8% | `#8D9B78` | 141, 155, 120 | 84°, 14.9%, 53.9% |
| 9.6% | `#BDC6AC` | 189, 198, 172 | 81°, 18.6%, 72.5% |
| 7.3% | `#547760` | 84, 119, 96 | 141°, 17.2%, 39.8% |
| 3.3% | `#2B402F` | 43, 64, 47 | 131°, 19.6%, 21.0% |

These six HEX values were passed straight to `design_tokens`. The mood was left as it is.

## CSS variables

`design_tokens` with format `css` first wrote petal `#BDC6AC` as `--atelier-bg` and a slightly darker olive `#B6BFA6` as `--atelier-surface`. Those large fills read yellow-olive on the preview, so the page and cards now use pale cyan mixed from sky `#55A4A7` toward white. Petal cream stays as a small chip accent. Olive `#8D9B78` stays on its swatch. Saved in [`examples/almond-blossom.css`](almond-blossom.css). Preview: [`examples/preview-almond-blossom.html`](preview-almond-blossom.html). The existing deep-sea preview stays at [`preview.html`](../preview.html). The Great Wave preview stays at [`examples/preview-great-wave.html`](preview-great-wave.html).

```css
:root {
  --atelier-bg: #EBF1F1;
  --atelier-surface: #F5F8F8;
  --atelier-border: #D5DBD8;
  --atelier-muted: #748379;
  --atelier-text: #2B402F;
  --atelier-accent: #398F98;
  --atelier-cream: #BDC6AC;
  --atelier-swatch-1: #55A4A7;
  --atelier-swatch-2: #398F98;
  --atelier-swatch-3: #8D9B78;
  --atelier-swatch-4: #BDC6AC;
  --atelier-swatch-5: #547760;
  --atelier-swatch-6: #2B402F;
}
```

| Variable | Role |
| --- | --- |
| `--atelier-bg` | page background, pale cyan `#EBF1F1` mixed from sky `#55A4A7` |
| `--atelier-surface` | cards and panels, pale near-white cyan `#F5F8F8` |
| `--atelier-border` | hairlines |
| `--atelier-muted` | quiet UI, shown as a swatch |
| `--atelier-text` | body copy and the filled button, bark `#2B402F` |
| `--atelier-accent` | sea accent for focus rings and the sea swatch |
| `--atelier-cream` | petal cream `#BDC6AC`, used only on the small chips |
| `--atelier-swatch-1` … `--atelier-swatch-6` | the six original extracted colors |

`design_tokens` had assigned the lightest extracted color, petal `#BDC6AC`, as the background and the darkest extracted color, bark `#2B402F`, as the text. That pairing measured about 6.31:1. The preview now puts bark on pale cyan cards `#F5F8F8` (about 10.48:1) and on the pale cyan page `#EBF1F1` (about 9.79:1). Petal chips keep bark labels at about 6.31:1. Olive stays inside the olive swatch instead of covering the page.

## Preview screenshots

Desktop:

![Almond Blossom preview on desktop](almond-blossom-preview-desktop.png)

Desktop after typing in the sample fields:

![Almond Blossom preview after interaction](almond-blossom-preview-interaction.png)

Mobile:

![Almond Blossom preview on mobile](almond-blossom-preview-mobile.png)

## review_ui result

`review_ui` checked [`examples/preview-almond-blossom.html`](preview-almond-blossom.html), [`examples/almond-blossom.css`](almond-blossom.css), and the screenshots in this folder against the 20 rules from `get_design_rules` ([`rules/design-rules.json`](../rules/design-rules.json)).

Desktop, mobile, and interaction screenshots all returned an empty issue list. Summary: 我按 20 条设计规则看过了，这一稿没有要改的地方。

Measured screenshot margins:

| Screenshot | Left | Right | Top | Sharpness |
| --- | --- | --- | --- | --- |
| `almond-blossom-preview-desktop.png` | 80px | 80px | 32px | 1663.4 |
| `almond-blossom-preview-mobile.png` | 48px | 48px | 64px | 1133.2 |
| `almond-blossom-preview-interaction.png` | 80px | 80px | 32px | 1613.6 |

`--atelier-muted` (`#748379`) stays in the token file. Small captions on the preview use `--atelier-text` instead, because muted on the pale cyan page is about 3.49:1. Sea `--atelier-accent` (`#398F98`) stays on focus rings and the sea swatch; it is about 3.59:1 on the pale cyan cards, so it is not used for body copy. The filled button uses pale cyan labels on bark `--atelier-text`. Petal `#BDC6AC` is the chip fill.

Van Gogh Museum, Amsterdam (Vincent van Gogh Foundation)
