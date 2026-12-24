import { MOOD_KEYS, MOODS } from "../color/moods.js";

// Agents choose a tool from this text alone. Some clients cut descriptions at 2048 characters,
// so tests hold each one under that, and the most important guidance comes first.

export const EXTRACT_PALETTE_DESCRIPTION = [
  "Extract the dominant colors from an image (local path or URL) by reading real pixels: HEX, RGB, HSL and share, with a Chinese designer note.",
  "Use when the user says: 用这张图的颜色、照着这张图配色、提取颜色、这图什么色、看看这张照片的色调、借这个氛围、按这张图来、参考这张图、照这个感觉做、跟这张图一样的颜色、把图里的颜色弄出来、取色、吸色、抽色、扒一下配色、分析配色、主色是什么、主色调、色值是多少、HEX 是多少、给我色号、这是什么颜色、生成色卡、做个色板、从照片里取色、这幅画的配色、这个电影截图的色调、这张海报用了什么颜色、logo 是什么颜色、我喜欢这张图的颜色、颜色占比、这图偏冷还是偏暖,",
  "use the colors from this image, extract palette, what colors are in this photo, match this picture, pull the colors, pick colors from this, get the hex codes, what's the main color, dominant colors, make a palette from this, sample this painting, color scheme of this screenshot, inspired by this photo, same colors as this, based on this image, borrow this vibe, brand colors from this logo.",
  "Also use as the first step before palette_variants or design_tokens when the user provides an image, painting, film still, screenshot or photo they like.",
  "Call it instead of guessing colors by eye, even if you can see the image. To keep the image's own colors, pass the HEX values on to design_tokens; to shift their feeling, pass them to palette_variants.",
  "Reads PNG, JPEG, GIF and BMP up to 20 MB; convert WebP, HEIC or SVG to PNG first. A URL must point at the image file, not a web page.",
].join(" ");

const MOOD_MAPPING = MOOD_KEYS.map((key) => `${MOODS[key].cue}→${key}`).join("; ");

export const PALETTE_VARIANTS_DESCRIPTION = [
  "Turn HEX colors into three mood variants (complementary, analogous, lightness ladder).",
  "Use when the user wants a feeling rather than exact colors: 换个感觉、变好看、太丑了、太土、太刺眼、太暗、太艳、高级感、克制、安静、清爽、温暖、治愈、粉粉的、日系、少女、深海、夜晚、科技感、复古、极简、清新、森林、日落、海洋、薰衣草、黑白、鲜艳、莫兰迪、奶油风、可爱、黑金、赛博朋克、喜庆、冰雪、换个配色、换个色调、换个风格、换个氛围、再来几版、多给几个方案、颜色不好看、没感觉、太普通、太花、太闷、太素、太冷、太灰、柔和一点、高级一点、亮一点、有氛围感,",
  "make it prettier, too ugly, premium, minimal, cozy, fresh, vintage, dreamy, change the vibe, different mood, more options, recolor this, too loud, too dull, too dark, too harsh, softer, warmer, brighter, elegant, romantic, futuristic, playful, pastel, luxurious, festive.",
  `Mood mapping: ${MOOD_MAPPING}.`,
  "If the user only complains, pass the mood that fixes it, not the complaint: 太艳/太刺眼 = restrained or morandi; 太暗/太闷 = fresh or cream; 太素/太灰 = vivid or sunset; 太冷 = warm; 太土 = restrained or tech.",
  "If the user's description is contradictory (e.g. 鲜艳但低饱和, vivid but muted), ask one clarifying question before calling.",
  "If the user cannot describe what they want, generate variants and let them pick from a preview instead of asking for more description.",
  "An unknown mood still returns usable custom variants plus the list of moods. With an image, call extract_palette first; to use a result in code, pass it to design_tokens.",
].join(" ");

export const MOOD_INPUT_DESCRIPTION = [
  `Mood word. One of: ${MOOD_KEYS.map((key) => `${key} (${MOODS[key].label})`).join(", ")}.`,
  "Common Chinese and English synonyms also work, such as 清新, 晚霞, 赛博朋克, cozy or pastel. Any other word returns a custom variant and the list of moods.",
].join(" ");

export const DESIGN_TOKENS_DESCRIPTION = [
  "Turn HEX colors into paste-ready design tokens: CSS variables, Tailwind colors, or Obsidian theme snippets. Assigns roles (bg, surface, border, muted, text, accent) and keeps every input color as a numbered swatch.",
  "Use when the user says: 写成 CSS、生成变量、用到我的网页/项目里、Tailwind 配置、Obsidian 主题、落地页配色、笔记应用、封面、海报、写成 CSS 变量、转成代码、给我代码、能直接粘贴的、直接能用的、导出配色、颜色变量、设计变量、设计令牌、主题色、主题配置、换主题、做个主题、套到我的网站上、应用到页面、把这套颜色用起来、全局配色、统一颜色、定一下主色和背景色、哪个做背景哪个做按钮、按钮用什么颜色、文字用什么颜色、Tailwind 颜色、Obsidian 配色、CSS 片段、博客配色、小程序配色、后台配色、作品集配色,",
  "write CSS variables, design tokens, theme colors, turn this into code, give me the CSS, export the palette, CSS custom properties, color variables, tailwind config, tailwind theme, @theme, Obsidian snippet, Obsidian theme, apply these colors to my site, use this palette in my project, landing page colors, brand theme, set up a color system, which color for the background, button color, paste-ready.",
  "Call after extract_palette or palette_variants to make the palette usable in code. Also call it directly when the user already has HEX values.",
  "Pick format from the project: css for plain CSS, React, Vue, posters or covers; tailwind for Tailwind v3 or v4; obsidian for Obsidian, the only format that includes a dark theme.",
  "It returns code as text and does not edit files, so write the result into the project yourself, then run review_ui on the page.",
].join(" ");

export const GET_DESIGN_RULES_DESCRIPTION = [
  "Return Atelier's 20 UI design rules (color, spacing, hierarchy, consistency), each with a reason.",
  "Read these BEFORE generating or restyling any UI, page, landing page, dashboard, settings screen or theme, especially when the user says: 做个页面、变好看、高级感、别太丑、做个网站、写个网页、做个落地页、做个首页、做个官网、做个后台、做个仪表盘、做个设置页、做个登录页、做个表单、做个卡片、做个弹窗、做个小程序、做个 App 界面、做个作品集、做个博客、美化一下、优化界面、改版、重新设计、重做一下、排版一下、调一下布局、有设计感、精致一点、专业一点、大气一点、别像 AI 做的、不要那么模板、设计规范、设计原则、有什么设计规则、怎么才好看、间距怎么定、字号怎么定,",
  "design a page, make it look good, premium UI, build a website, create a landing page, build a dashboard, settings page, login page, sign-up form, pricing page, portfolio, blog, component, card, modal, app screen, restyle this, redesign, polish the UI, beautify, clean up the layout, modern look, professional, not generic, doesn't look AI-generated, design guidelines, design principles, best practices, what makes a good UI, how much spacing.",
  "Reading the rules first prevents most spacing, contrast and hierarchy mistakes.",
  "Call it even if the user never mentions design, as long as the work produces something people will look at. Pass category (color, spacing, hierarchy or consistency) for one group, or omit it for all 20.",
  "Hard rules are measurable; soft rules need judgment. This only returns the rules; to check a finished page against them, use review_ui.",
].join(" ");

export const REVIEW_UI_DESCRIPTION = [
  "Check HTML/CSS and/or a screenshot against the 20 design rules; return issues with rule ids and concrete fixes.",
  "Use when the user says: 检查一下、挑刺、哪里不对、间距怪怪的、看不清、太挤、太空、颜色打架、不高级、帮我看看、看看这个页面、评价一下、点评一下、给点意见、提提建议、找找问题、哪里丑、为什么不好看、怎么这么丑、哪里可以改进、怪怪的、说不上来哪里不对、不协调、不整齐、贴边了、太密了、太松了、字看不清、对比度够不够、文字发虚、太模糊、太花了、颜色太多、没有重点、没有层次、主次不分、乱、廉价感、风格不统一、圆角不统一、验收一下、上线前看一眼、设计走查、按设计规则检查这个页面,",
  "check my UI, review this page, what's wrong with this design, fix the spacing/contrast, critique this, roast my design, give me feedback, design review, UI audit, does this look right, why does it look off, looks cheap, looks messy, too crowded, too cramped, too empty, hard to read, text is blurry, clashing colors, uneven gaps, inconsistent, no hierarchy, contrast check, before I ship.",
  "Also use after generating UI to self-check and fix before showing the user: apply the fixes, then run it again until no hard issues remain.",
  "Pass html and css as source text or file paths, plus a local screenshot path if you have one. A screenshot alone only measures page margins and sharpness, so include HTML/CSS for contrast, spacing, color and hierarchy.",
  "It reports problems but does not edit files, so make the changes yourself.",
].join(" ");
