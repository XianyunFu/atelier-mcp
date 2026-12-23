# Almond Blossom → original colors

Atelier case for Van Gogh's Almond Blossom. Colors come from the built Atelier package (`extract_palette`, `design_tokens`). No HEX values were invented, and `palette_variants` was not called.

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

Written by `design_tokens` with format `css` from the original extracted HEX list. Saved in [`examples/almond-blossom.css`](almond-blossom.css). Preview: [`preview-almond-blossom.html`](../preview-almond-blossom.html). The existing deep-sea preview stays at [`preview.html`](../preview.html). The Great Wave preview stays at [`preview-great-wave.html`](../preview-great-wave.html).

```css
:root {
  --atelier-bg: #BDC6AC;
  --atelier-surface: #B6BFA6;
  --atelier-border: #A6B198;
  --atelier-muted: #62735F;
  --atelier-text: #2B402F;
  --atelier-accent: #398F98;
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
| `--atelier-bg` | page background, petal `#BDC6AC` |
| `--atelier-surface` | cards and panels |
| `--atelier-border` | hairlines |
| `--atelier-muted` | quiet UI, shown as a swatch |
| `--atelier-text` | body copy and the filled button, bark `#2B402F` |
| `--atelier-accent` | sea accent for chips, focus, and the sea swatch |
| `--atelier-swatch-1` … `--atelier-swatch-6` | the six original extracted colors |

`design_tokens` assigned the lightest extracted color, petal `#BDC6AC`, as the background and the darkest extracted color, bark `#2B402F`, as the text. Body contrast measures about 6.31:1, above the 4.5:1 floor, so the role assignment stayed as the tool wrote it. No new hues were added.

## Preview screenshots

Desktop:

![Almond Blossom preview on desktop](almond-blossom-preview-desktop.png)

Desktop after typing in the sample fields:

![Almond Blossom preview after interaction](almond-blossom-preview-interaction.png)

Mobile:

![Almond Blossom preview on mobile](almond-blossom-preview-mobile.png)

## review_ui result

`review_ui` checked [`preview-almond-blossom.html`](../preview-almond-blossom.html), [`examples/almond-blossom.css`](almond-blossom.css), and the screenshots in this folder against the 20 rules from `get_design_rules` ([`rules/design-rules.json`](../rules/design-rules.json)).

Desktop, mobile, and interaction screenshots all returned an empty issue list. Summary: 我按 20 条设计规则看过了，这一稿没有要改的地方。

Measured screenshot margins:

| Screenshot | Left | Right | Top | Sharpness |
| --- | --- | --- | --- | --- |
| `almond-blossom-preview-desktop.png` | 80px | 80px | 32px | 825.9 |
| `almond-blossom-preview-mobile.png` | 48px | 48px | 64px | 638.6 |
| `almond-blossom-preview-interaction.png` | 80px | 80px | 32px | 821.0 |

`--atelier-muted` (`#62735F`) stays in the token file. Small captions on the preview use `--atelier-text` instead, because muted on the petal background is about 2.86:1. Sea `--atelier-accent` (`#398F98`) stays on chips, focus rings, and the sea swatch; it is about 2.13:1 on petal, so it is not used for body copy. The filled button uses petal labels on bark `--atelier-text`.

Van Gogh Museum, Amsterdam (Vincent van Gogh Foundation)
