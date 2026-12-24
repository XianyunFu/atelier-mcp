# Wisteria and church → rules review

Atelier case for a user photo of white wisteria and a church. Colors come from the built Atelier package (`extract_palette`). No HEX values were invented, and `palette_variants` was not called. This case is about `review_ui`.

## Source image

![White wisteria and church](wisteria-church.jpg)

- File: [`examples/wisteria-church.jpg`](wisteria-church.jpg)
- Size: 773 × 1017
- Tool: `extract_palette` with `count: 8`

The default six-color extract kept leaf greens, neutrals, and sky, but it left out the church stone. Count 8 is the smallest extract that includes that third hue, so the page can use original colors from the photo.

Atelier summary: 这张图的主色是深橄榄（#314618），约占画面的 26.1%。旁边托着橄榄和深松绿。整体偏冷，适合工具界面或夜间阅读。底偏深，浅色文字会更稳。

## Extracted colors

| Share | HEX | RGB | HSL |
| --- | --- | --- | --- |
| 26.1% | `#314618` | 49, 70, 24 | 87°, 48.9%, 18.4% |
| 14.0% | `#5E7335` | 94, 115, 53 | 80°, 36.9%, 32.9% |
| 12.8% | `#182614` | 24, 38, 20 | 107°, 31.0%, 11.4% |
| 12.0% | `#637154` | 99, 113, 84 | 89°, 14.7%, 38.6% |
| 11.0% | `#5D6769` | 93, 103, 105 | 190°, 6.1%, 38.8% |
| 10.2% | `#8F9A97` | 143, 154, 151 | 164°, 5.2%, 58.2% |
| 10.1% | `#7DA4EA` | 125, 164, 234 | 219°, 72.2%, 70.4% |
| 3.9% | `#DACFBE` | 218, 207, 190 | 36°, 27.5%, 80.0% |

These HEX values were written into [`examples/wisteria-church.css`](wisteria-church.css) and [`examples/wisteria-review-before.css`](wisteria-review-before.css). Preview pages: [`examples/preview-wisteria-before.html`](preview-wisteria-before.html) and [`examples/preview-wisteria.html`](preview-wisteria.html).

## Planted violations

The first draft used the extracted colors and left exactly these three problems:

| Rule | What was planted |
| --- | --- |
| `spacing-05` | `.card-grid` used `gap: 16px 24px`, so the card group had two gaps |
| `color-02` | Body text `#5E7335` on church stone `#DACFBE` measured 3.43:1, below 4.5:1 |
| `color-01` | Leaf `#314618`, sky `#7DA4EA`, and church `#DACFBE` were all used as large fills |

## Before screenshot

![Broken wisteria page](wisteria-review-before.png)

## review_ui on the broken page

`review_ui` checked [`examples/preview-wisteria-before.html`](preview-wisteria-before.html), [`examples/wisteria-review-before.css`](wisteria-review-before.css), and [`examples/wisteria-review-before.png`](wisteria-review-before.png).

Summary: 我按 20 条设计规则看过了，找到 3 处要改。先处理硬规则，再看软规则。

The checker found all three planted violations. No checker change was needed.

| Rule | Finding | Suggested fix |
| --- | --- | --- |
| `color-02` | body 的文字 #5E7335 压在 #DACFBE 上，对比度 3.43:1，低于 4.5:1。 | 把 body 的文字或底色拉开，正文至少 4.5:1，大标题至少 3:1。 |
| `spacing-05` | .card-grid 这一组卡片间距不一致：16px、24px。 | 同一组卡片只用一个 gap 或同一套 margin，不要让其中一张多出几像素。 |
| `color-01` | 页面上能辨认的彩色主色超过两个。 | 留下最多两个主色，其余改成中性色。 |

Screenshot measure: left 80px, right 80px, top 32px, sharpness 940.2.

## Fixes, one issue at a time

Hard rules first, then the remaining soft rule, following the `review_ui` suggestions.

1. **`spacing-05`** — `.card-grid` gap became a single `16px`. Re-run: `color-02` and `color-01` remained.
2. **`color-02`** — body text moved from olive `#5E7335` to bark `#182614` on church `#DACFBE` (about 10.29:1). Re-run: only `color-01` remained.
3. **`color-01`** — the sky card fill moved from sky `#7DA4EA` to mist `#8F9A97`. Leaf `#314618` and church `#DACFBE` stayed as the two main colors. Sky still appears in the photo and in the swatch row.

After those three fixes, `review_ui` on [`examples/preview-wisteria.html`](preview-wisteria.html), [`examples/wisteria-church.css`](wisteria-church.css), and the after screenshot returned an empty issue list. Summary: 我按 20 条设计规则看过了，这一稿没有要改的地方。

## After screenshot

![Fixed wisteria page](wisteria-review-after.png)

After screenshot measure: left 80px, right 80px, top 32px, sharpness 939.5.
