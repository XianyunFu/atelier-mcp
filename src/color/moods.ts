export const MOOD_KEYS = [
  "restrained",
  "sakura",
  "deep-sea",
  "warm",
  "fresh",
  "vintage",
  "forest",
  "sunset",
  "ocean",
  "lavender",
  "mono",
  "vivid",
  "tech",
  "neon",
  "morandi",
  "macaron",
  "cream",
  "luxury",
  "ice",
  "festive",
] as const;

export type NamedMood = (typeof MOOD_KEYS)[number];
export type MoodKey = NamedMood | "custom";
export type VariantKind = "complementary" | "analogous" | "lightness-ladder";

/** One color step: hue offset in degrees, saturation multiplier, absolute lightness. */
export type Step = readonly [hue: number, sat: number, light: number];
type Range = readonly [min: number, max: number];

export type MoodProfile = {
  key: MoodKey;
  label: string;
  /** Null keeps the source hue. */
  hueTarget: number | null;
  /** 0 keeps the source hue, 1 lands exactly on hueTarget. */
  huePull: number;
  /** Pull applied to the opposite hue. 0 gives a true complement whatever the source color is. */
  complementPull: number;
  satScale: number;
  satBias: number;
  satRange: Range;
  lightBias: number;
  analogous: readonly Step[];
  analogousSat: Range;
  ladder: readonly Step[];
  ladderSat: Range;
};

export type MoodDefinition = MoodProfile & {
  key: NamedMood;
  /** Chinese cue words shown in the tool description; every one must also resolve to this mood. */
  cue: string;
  aliases: readonly string[];
  scenes: Record<VariantKind, string>;
};

const FULL: Range = [0, 100];

// The first four moods and custom share these steps. Published cases depend on their exact output.
const CLASSIC = {
  complementPull: 0.18,
  satBias: 8,
  satRange: [4, 86],
  analogous: [
    [-24, 0.88, 48],
    [-12, 0.88, 56],
    [0, 0.88, 64],
    [12, 0.88, 72],
    [24, 0.88, 80],
  ],
  analogousSat: [12, 68],
  ladder: [
    [0, 0.85, 92],
    [0, 0.85, 76],
    [0, 0.85, 58],
    [0, 0.85, 38],
    [0, 0.85, 20],
  ],
  ladderSat: [8, 64],
} as const;

export const MOODS: Record<NamedMood, MoodDefinition> = {
  restrained: {
    ...CLASSIC,
    key: "restrained",
    label: "克制",
    hueTarget: null,
    huePull: 0,
    satScale: 0.42,
    satBias: 4,
    lightBias: 0.03,
    cue: "克制高级安静极简低调",
    aliases: [
      "克制", "高级", "高级感", "安静", "极简", "低调", "简约", "简洁", "干净", "素雅", "优雅", "冷淡", "性冷淡", "北欧", "沉稳", "质感", "低饱和", "柔和",
      "premium", "minimal", "minimalist", "quiet", "calm", "understated", "elegant", "clean", "subtle", "muted", "desaturated", "soft", "scandinavian",
    ],
    scenes: {
      complementary: "互补色被压得很低，适合需要一点对照、却不想抢戏的工具界面。",
      analogous: "邻近色收得很近，适合长时间阅读的文档和笔记，颜色几乎退到纸后面。",
      "lightness-ladder": "同一色相排出明度阶梯，适合做克制的层级界面，清楚却不吵。",
    },
  },
  sakura: {
    ...CLASSIC,
    key: "sakura",
    label: "樱",
    hueTarget: 338,
    huePull: 0.82,
    satScale: 0.55,
    lightBias: 0.16,
    cue: "粉粉的日系少女樱花",
    aliases: [
      "樱", "樱花", "粉", "粉色", "粉粉", "粉粉的", "粉嫩", "日系", "少女", "少女心", "桃花", "蜜桃", "浪漫", "温柔",
      "pink", "blossom", "cherry blossom", "romantic", "girly", "japanese", "soft pink",
    ],
    scenes: {
      complementary: "樱粉配一点远亲的青绿，适合春日活动页，甜而不腻。",
      analogous: "粉与雾粉挨在一起，适合轻社交或花店一类的品牌页，留白要多。",
      "lightness-ladder": "从花瓣白走到深樱，适合做温柔的按钮和标签层级。",
    },
  },
  "deep-sea": {
    ...CLASSIC,
    key: "deep-sea",
    label: "深海",
    hueTarget: 204,
    huePull: 0.82,
    satScale: 0.68,
    lightBias: -0.18,
    cue: "深海夜晚深蓝神秘",
    aliases: [
      "deepsea", "深海", "夜晚", "夜色", "深夜", "午夜", "深蓝", "藏蓝", "神秘", "深邃", "静谧",
      "night", "midnight", "navy", "mysterious", "moody",
    ],
    scenes: {
      complementary: "深海青对上一线暖光，适合夜间仪表盘，高光只留给关键操作。",
      analogous: "蓝绿在邻近里慢慢过渡，适合专注工具或冥想类产品的背景。",
      "lightness-ladder": "从雾蓝沉到墨青，适合深色工作台，文字用最浅那一档托住。",
    },
  },
  warm: {
    ...CLASSIC,
    key: "warm",
    label: "暖",
    hueTarget: 28,
    huePull: 0.76,
    satScale: 0.74,
    lightBias: 0.02,
    cue: "温暖治愈秋天咖啡",
    aliases: [
      "暖", "暖色", "暖调", "温暖", "温馨", "治愈", "秋天", "秋日", "咖啡", "拿铁", "焦糖", "大地", "陶土", "烟火气",
      "cozy", "cosy", "healing", "autumn", "fall", "coffee", "latte", "caramel", "earthy", "terracotta", "comforting", "coffee shop",
    ],
    scenes: {
      complementary: "暖陶对上一点冷青，适合餐饮或手作品牌，对比刚好够用。",
      analogous: "琥珀、陶土、麦色挨着走，适合生活方式品牌的封面和包装。",
      "lightness-ladder": "从奶油走到深棕，适合暖色编辑页，正文落在最深那一档。",
    },
  },
  fresh: {
    key: "fresh",
    label: "清新",
    hueTarget: 104,
    huePull: 0.92,
    complementPull: 0,
    satScale: 0.8,
    satBias: 6,
    satRange: [46, 62],
    lightBias: 0.1,
    analogous: [[-34, 1, 78], [-18, 1, 74], [0, 0.95, 68], [24, 0.85, 62], [48, 0.8, 54]],
    analogousSat: FULL,
    ladder: [[-14, 0.9, 95], [-10, 1, 83], [0, 0.95, 66], [18, 0.85, 40], [34, 0.75, 20]],
    ladderSat: FULL,
    cue: "清新春天嫩绿",
    aliases: [
      "清新", "小清新", "清爽", "春天", "春日", "嫩绿", "草绿", "薄荷", "抹茶", "青柠", "有机",
      "spring", "minty", "mint", "matcha", "lime", "organic", "breezy", "springtime", "leafy green",
    ],
    scenes: {
      complementary: "嫩绿旁边点一抹浅紫，适合健康饮食或春季上新页，点缀只放一处。",
      analogous: "从青柠走到薄荷，适合轻量的习惯打卡和植物类应用，像刚开过窗。",
      "lightness-ladder": "从叶尖白走到深叶绿，适合清爽的表单和卡片，绿按钮配最深那档文字。",
    },
  },
  vintage: {
    key: "vintage",
    label: "复古",
    hueTarget: 36,
    huePull: 0.93,
    complementPull: 0,
    satScale: 0.6,
    satBias: 6,
    satRange: [38, 48],
    lightBias: -0.06,
    analogous: [[-24, 1, 40], [-12, 1.1, 48], [4, 1.15, 56], [16, 0.75, 52], [30, 0.6, 44]],
    analogousSat: FULL,
    ladder: [[6, 0.95, 87], [4, 1.3, 60], [-20, 1.2, 45], [136, 0.62, 33], [-14, 0.7, 16]],
    ladderSat: FULL,
    cue: "复古胶片怀旧",
    aliases: [
      "复古", "胶片", "怀旧", "老照片", "旧时光", "港风", "中古", "文艺", "年代感", "泛黄",
      "retro", "film", "nostalgic", "old school", "analog", "sepia", "old film",
    ],
    scenes: {
      complementary: "旧纸黄对上褪色的蓝，适合唱片、书店和影像展，像冲洗过的老照片。",
      analogous: "锈红、芥末、橄榄挨在一起，适合手账和独立杂志的栏目色。",
      "lightness-ladder": "旧纸、芥末、锈红、旧青、深棕依次压深，适合海报和专栏封面。",
    },
  },
  forest: {
    key: "forest",
    label: "森林",
    hueTarget: 142,
    huePull: 0.93,
    complementPull: 0,
    satScale: 0.5,
    satBias: 4,
    satRange: [26, 36],
    lightBias: -0.18,
    analogous: [[-62, 0.9, 52], [-44, 0.9, 42], [-20, 0.9, 34], [0, 1, 27], [18, 1, 21]],
    analogousSat: FULL,
    ladder: [[-58, 0.7, 88], [-54, 0.85, 62], [-34, 0.95, 40], [0, 1.1, 24], [8, 1.1, 12]],
    ladderSat: FULL,
    cue: "森林自然苔藓",
    aliases: [
      "森林", "自然", "苔藓", "森系", "大自然", "植物", "墨绿", "深绿", "松林", "丛林", "山林", "户外", "露营",
      "nature", "natural", "moss", "woodland", "jungle", "botanical", "pine", "outdoor", "mossy",
    ],
    scenes: {
      complementary: "松针绿对上一点浆果色，适合户外品牌和露营手册，提醒色只点一下。",
      analogous: "苔藓、蕨叶、松林一路暗下去，适合自然纪录和环保主题的背景。",
      "lightness-ladder": "从地衣灰绿走进林子深处，适合沉稳的品牌站，浅字落在最深那档上。",
    },
  },
  sunset: {
    key: "sunset",
    label: "日落",
    hueTarget: 14,
    huePull: 0.94,
    complementPull: 0,
    satScale: 1.1,
    satBias: 10,
    satRange: [72, 86],
    lightBias: 0.04,
    analogous: [[-76, 0.55, 42], [-44, 0.65, 54], [-14, 0.95, 64], [8, 1, 68], [28, 1, 74]],
    analogousSat: FULL,
    ladder: [[24, 1, 92], [18, 1.05, 75], [0, 1, 63], [-50, 0.6, 42], [-96, 0.55, 21]],
    ladderSat: FULL,
    cue: "日落黄昏晚霞",
    aliases: [
      "日落", "黄昏", "晚霞", "夕阳", "落日", "傍晚", "余晖", "火烧云", "橘子海", "橙色",
      "dusk", "golden hour", "twilight", "afterglow", "orange",
    ],
    scenes: {
      complementary: "落日橙对上远处的天蓝，适合旅行和音乐节主视觉，橙色留给行动按钮。",
      analogous: "从暮紫烧到金橙，适合做整屏渐变，上面只放一句大标题。",
      "lightness-ladder": "天光、杏橙、珊瑚、莓紫、夜蓝依次落下，适合有故事感的落地页。",
    },
  },
  ocean: {
    key: "ocean",
    label: "海洋",
    hueTarget: 184,
    huePull: 0.94,
    complementPull: 0,
    satScale: 0.95,
    satBias: 10,
    satRange: [62, 76],
    lightBias: 0.02,
    analogous: [[-26, 0.75, 72], [-12, 0.85, 62], [0, 1, 50], [10, 1, 44], [22, 1, 38]],
    analogousSat: FULL,
    ladder: [[-6, 0.8, 94], [-8, 0.85, 76], [-4, 0.95, 50], [6, 1.05, 34], [18, 1, 18]],
    ladderSat: FULL,
    cue: "海洋海边夏天",
    aliases: [
      "海洋", "海边", "夏天", "夏日", "大海", "海岛", "沙滩", "海浪", "度假", "碧海", "湖水", "泳池",
      "sea", "beach", "summer", "seaside", "tropical", "turquoise", "aqua", "marine", "beachy", "summery",
    ],
    scenes: {
      complementary: "浅海青对上珊瑚色，适合度假和夏日活动页，珊瑚只给预订按钮。",
      analogous: "从浅滩绿走到外海蓝，适合天气、潜水和旅行类应用。",
      "lightness-ladder": "浪沫、浅滩、碧海、深湾一档档加深，适合明亮的产品页。",
    },
  },
  lavender: {
    key: "lavender",
    label: "薰衣草",
    hueTarget: 266,
    huePull: 0.94,
    complementPull: 0,
    satScale: 0.7,
    satBias: 6,
    satRange: [42, 54],
    lightBias: 0.12,
    analogous: [[-28, 0.9, 70], [-14, 0.9, 74], [0, 1, 78], [16, 0.9, 80], [34, 0.85, 84]],
    analogousSat: FULL,
    ladder: [[0, 1, 95], [0, 1, 84], [0, 0.95, 70], [-4, 0.75, 48], [-8, 0.7, 24]],
    ladderSat: FULL,
    cue: "薰衣草紫色梦幻",
    aliases: [
      "薰衣草", "紫色", "梦幻", "淡紫", "浅紫", "香芋", "紫罗兰", "丁香", "仙气", "朦胧",
      "dreamy", "purple", "violet", "lilac", "ethereal", "whimsical", "soft purple",
    ],
    scenes: {
      complementary: "淡紫配一点嫩黄绿，适合香氛和睡眠产品，点缀轻轻带过就好。",
      analogous: "蓝紫、薰衣草、粉紫连成一片雾，适合梦幻感的封面和插画背景。",
      "lightness-ladder": "从雾紫走到深葡萄，适合温柔的日记或冥想界面，正文用最深那档。",
    },
  },
  mono: {
    key: "mono",
    label: "黑白",
    hueTarget: null,
    huePull: 0,
    complementPull: 0,
    satScale: 0,
    satBias: 0,
    satRange: [0, 0],
    lightBias: 0.04,
    analogous: [[0, 0, 28], [0, 0, 44], [0, 0, 60], [0, 0, 76], [0, 0, 90]],
    analogousSat: [0, 0],
    ladder: [[0, 0, 97], [0, 0, 80], [0, 0, 54], [0, 0, 30], [0, 0, 9]],
    ladderSat: [0, 0],
    cue: "黑白灰单色",
    aliases: [
      "黑白", "黑白灰", "单色", "灰", "灰色", "灰阶", "无彩", "水墨", "纯黑白", "黑色", "白色",
      "monochrome", "black and white", "b&w", "grayscale", "greyscale", "gray", "grey", "noir",
    ],
    scenes: {
      complementary: "没有彩色可以互补，就让深灰与浅灰对照，适合作品集和摄影站。",
      analogous: "五档灰匀速排开，适合图表底色和编辑器界面，不带一点偏色。",
      "lightness-ladder": "从纸白到墨黑，适合排版优先的页面，层级全靠明度和字号。",
    },
  },
  vivid: {
    key: "vivid",
    label: "鲜艳",
    hueTarget: null,
    huePull: 0,
    complementPull: 0,
    satScale: 1.5,
    satBias: 20,
    satRange: [86, 94],
    lightBias: 0.02,
    analogous: [[-56, 1, 54], [-28, 1, 54], [0, 1, 54], [28, 1, 54], [56, 1, 54]],
    analogousSat: FULL,
    ladder: [[0, 1, 94], [0, 1, 74], [0, 1, 54], [0, 1, 38], [0, 0.9, 16]],
    ladderSat: FULL,
    cue: "鲜艳醒目活力",
    aliases: [
      "鲜艳", "醒目", "活力", "亮眼", "明亮", "热情", "年轻", "运动", "撞色", "高饱和", "多巴胺", "元气", "大胆",
      "vibrant", "bold", "energetic", "bright", "punchy", "colorful", "colourful", "dopamine", "sporty", "eye catching",
    ],
    scenes: {
      complementary: "两种高饱和色正面相撞，适合运动品牌和促销页，大块面积留给浅底。",
      analogous: "同样的亮度跨过五个色相，适合标签、图表和贴纸，一次别全用上。",
      "lightness-ladder": "原来的颜色被推到最饱满，适合需要一眼看见的按钮和横幅。",
    },
  },
  tech: {
    key: "tech",
    label: "科技",
    hueTarget: 222,
    huePull: 0.95,
    complementPull: 0,
    satScale: 1,
    satBias: 12,
    satRange: [78, 90],
    lightBias: -0.02,
    analogous: [[-34, 0.95, 52], [-18, 1, 54], [0, 1, 56], [14, 0.95, 62], [28, 0.9, 68]],
    analogousSat: FULL,
    ladder: [[0, 0.45, 95], [-30, 0.95, 66], [2, 1, 54], [6, 0.6, 22], [8, 0.55, 9]],
    ladderSat: FULL,
    cue: "科技未来数码",
    aliases: [
      "科技", "未来", "数码", "科幻", "智能", "ai", "电光蓝", "极客", "数据", "硬核", "太空", "宇宙",
      "technology", "futuristic", "digital", "sci fi", "scifi", "space", "saas", "electric blue", "techy",
    ],
    scenes: {
      complementary: "电光蓝对上一点琥珀，适合数据大屏和开发者工具，告警色一眼能找到。",
      analogous: "从青蓝滑到靛紫，适合 AI 产品的渐变和图标，背景要压暗。",
      "lightness-ladder": "冷白、青光、电光蓝、深空蓝，适合深色控制台，亮蓝只给主操作。",
    },
  },
  neon: {
    key: "neon",
    label: "霓虹",
    hueTarget: 314,
    huePull: 0.95,
    complementPull: 0,
    satScale: 1.4,
    satBias: 20,
    satRange: [92, 98],
    lightBias: -0.02,
    analogous: [[-132, 1, 52], [-88, 0.95, 60], [-48, 0.95, 58], [0, 1, 58], [28, 1, 60]],
    analogousSat: FULL,
    ladder: [[-128, 0.9, 90], [-132, 1, 54], [0, 1, 58], [-42, 0.75, 32], [-60, 0.65, 9]],
    ladderSat: FULL,
    cue: "霓虹赛博朋克电音",
    aliases: [
      "霓虹", "赛博", "赛博朋克", "电音", "蒸汽波", "夜店", "荧光", "电竞", "潮酷", "炫酷", "酷炫",
      "cyber", "cyberpunk", "synthwave", "vaporwave", "fluorescent", "gaming", "club", "glow",
    ],
    scenes: {
      complementary: "洋红对上荧光绿，适合电竞和夜场海报，底一定要够黑。",
      analogous: "青、蓝、紫、洋红像灯牌一样亮成一排，适合音乐和直播页面。",
      "lightness-ladder": "青光、洋红、暗紫落进近黑的夜里，适合深色主视觉，亮色只描边和点按钮。",
    },
  },
  morandi: {
    key: "morandi",
    label: "莫兰迪",
    hueTarget: 18,
    huePull: 0.95,
    complementPull: 0,
    satScale: 0.2,
    satBias: 6,
    satRange: [16, 22],
    lightBias: 0.04,
    analogous: [[-22, 1.1, 66], [6, 1, 70], [26, 1, 74], [112, 0.75, 66], [190, 0.95, 68]],
    analogousSat: FULL,
    ladder: [[16, 1, 87], [-14, 1.15, 74], [104, 0.65, 62], [190, 0.85, 47], [-4, 0.6, 25]],
    ladderSat: FULL,
    cue: "莫兰迪高级灰雾霾",
    aliases: [
      "莫兰迪", "高级灰", "雾霾", "雾霾蓝", "灰调", "灰粉", "哑光", "静物", "褪色",
      "dusty", "matte", "faded", "chalky", "hazy",
    ],
    scenes: {
      complementary: "灰陶对上灰青，都掺了灰，适合家居和陶艺品牌，对照在，却不出声。",
      analogous: "灰粉、灰杏、灰绿、灰蓝并排放着，适合分类标签和生活类图集。",
      "lightness-ladder": "燕麦、灰粉、灰绿、雾蓝、深褐，像蒙了薄灰的静物，适合画册和展览页。",
    },
  },
  macaron: {
    key: "macaron",
    label: "马卡龙",
    hueTarget: 346,
    huePull: 0.95,
    complementPull: 0,
    satScale: 1,
    satBias: 10,
    satRange: [70, 80],
    lightBias: 0.2,
    analogous: [[0, 1, 84], [44, 1, 82], [74, 1, 82], [170, 0.65, 78], [230, 0.9, 83]],
    analogousSat: FULL,
    ladder: [[60, 1, 93], [0, 1, 85], [172, 0.6, 76], [240, 0.75, 70], [286, 0.35, 28]],
    ladderSat: FULL,
    cue: "马卡龙可爱甜美糖果",
    aliases: [
      "马卡龙", "可爱", "甜美", "甜", "糖果", "童趣", "儿童", "俏皮", "软萌", "萌", "冰淇淋", "彩虹",
      "cute", "sweet", "candy", "pastel", "playful", "kids", "kawaii", "rainbow", "ice cream",
    ],
    scenes: {
      complementary: "糖粉旁边放一颗薄荷，适合甜品店和儿童产品，圆角可以大一点。",
      analogous: "粉、杏、奶黄、薄荷、天蓝各来一颗，适合贴纸、标签和插画。",
      "lightness-ladder": "奶黄、糖粉、薄荷、淡紫轮着来，适合活泼的入门引导页，文字用最深那档。",
    },
  },
  cream: {
    key: "cream",
    label: "奶油",
    hueTarget: 38,
    huePull: 0.95,
    complementPull: 0,
    satScale: 0.7,
    satBias: 6,
    satRange: [40, 52],
    lightBias: 0.24,
    analogous: [[-14, 0.85, 80], [-7, 0.9, 84], [0, 1, 87], [6, 1, 90], [12, 1, 93]],
    analogousSat: FULL,
    ladder: [[4, 1, 97], [2, 1, 91], [0, 0.85, 83], [-6, 0.55, 66], [-12, 0.4, 25]],
    ladderSat: FULL,
    cue: "奶油米色燕麦",
    aliases: [
      "奶油", "米色", "米白", "燕麦", "奶白", "杏色", "裸色", "原木", "亚麻", "棉麻", "松弛", "松弛感", "韩系",
      "creamy", "beige", "ivory", "oat", "nude", "linen", "oatmeal",
    ],
    scenes: {
      complementary: "奶油底上落一点雾蓝，适合家居和母婴品牌，整页都要亮。",
      analogous: "杏、燕麦、象牙白几乎连在一起，适合大面积背景，层次靠阴影和留白。",
      "lightness-ladder": "一路都是浅的，只在最后落一档深棕，适合松弛的生活方式页面。",
    },
  },
  luxury: {
    key: "luxury",
    label: "黑金",
    hueTarget: 41,
    huePull: 0.98,
    complementPull: 0,
    satScale: 0.8,
    satBias: 6,
    satRange: [48, 58],
    lightBias: -0.16,
    analogous: [[-4, 0.2, 10], [-2, 0.35, 20], [0, 0.8, 36], [0, 1, 52], [4, 1, 70]],
    analogousSat: FULL,
    ladder: [[4, 0.75, 90], [2, 1.05, 66], [0, 1, 46], [-4, 0.25, 17], [-6, 0.2, 7]],
    ladderSat: FULL,
    cue: "奢华黑金轻奢",
    aliases: [
      "奢华", "黑金", "轻奢", "金色", "香槟", "香槟金", "尊贵", "贵气", "典雅", "珠宝",
      "luxurious", "black gold", "black and gold", "gold", "golden", "champagne", "opulent",
    ],
    scenes: {
      complementary: "暗金对上一点午夜蓝，适合腕表、酒店和会员页，金色越少越贵。",
      analogous: "从墨黑里慢慢亮出金色，适合请柬、礼盒和颁奖页。",
      "lightness-ladder": "香槟、鎏金、暗铜、近黑，适合深底金字的高端页面，正文用香槟那档。",
    },
  },
  ice: {
    key: "ice",
    label: "冰雪",
    hueTarget: 208,
    huePull: 0.95,
    complementPull: 0,
    satScale: 0.6,
    satBias: 6,
    satRange: [50, 62],
    lightBias: 0.26,
    analogous: [[-16, 0.8, 80], [-8, 0.8, 84], [0, 0.9, 88], [8, 0.9, 91], [16, 0.9, 94]],
    analogousSat: FULL,
    ladder: [[0, 1, 97], [0, 1, 91], [0, 0.9, 82], [2, 0.5, 62], [6, 0.45, 26]],
    ladderSat: FULL,
    cue: "冰雪冬天冰川",
    aliases: [
      "冰雪", "冬天", "冬日", "冰川", "冰", "雪", "雪景", "冰蓝", "浅蓝", "淡蓝", "清冷", "通透", "冷色", "空灵",
      "icy", "winter", "snow", "snowy", "frost", "frosty", "glacier", "arctic", "light blue", "wintry",
    ],
    scenes: {
      complementary: "冰蓝里留一点暖杏，适合护肤和医疗产品，干净又不至于冷到人。",
      analogous: "霜白和浅蓝薄薄叠着，适合天气、滑雪和冬季活动的背景。",
      "lightness-ladder": "大半都是雪色，最后一档落到冻湖蓝，适合通透的信息页。",
    },
  },
  festive: {
    key: "festive",
    label: "喜庆",
    hueTarget: 2,
    huePull: 0.96,
    complementPull: 0,
    satScale: 1.1,
    satBias: 10,
    satRange: [74, 82],
    lightBias: -0.06,
    analogous: [[-10, 0.9, 30], [-4, 1, 38], [0, 1, 46], [22, 1.05, 56], [40, 1.1, 64]],
    analogousSat: FULL,
    ladder: [[42, 1, 93], [40, 1.1, 64], [0, 1, 45], [-4, 1, 29], [-6, 0.7, 12]],
    ladderSat: FULL,
    cue: "喜庆过年春节红色",
    aliases: [
      "喜庆", "过年", "春节", "红色", "新年", "节日", "圣诞", "中国红", "正红", "大红", "婚礼", "热闹", "红红火火", "国潮",
      "holiday", "christmas", "lunar new year", "chinese new year", "new year", "red", "celebration",
    ],
    scenes: {
      complementary: "正红旁边压一点松石绿，适合节日活动页，绿色只占一角。",
      analogous: "从深红亮到金色，适合红包、贺卡和年货专题。",
      "lightness-ladder": "米金、鎏金、正红、枣红依次排开，适合春节主视觉，大字用米金。",
    },
  },
};

const CUSTOM_BASE = { ...CLASSIC, key: "custom", huePull: 0.28 } as const;

// Words that carry no mood of their own, so 清新一点 and "a cozy vibe" still resolve.
const FILLERS = [
  "的", "感", "感觉", "风", "风格", "系", "色系", "色调", "调", "调调", "氛围", "氛围感", "情绪", "气质", "配色",
  "一点", "一些", "有点", "很", "更", "偏", "又", "和", "但",
  "a", "an", "the", "and", "but", "very", "more", "style", "mood", "vibe", "vibes", "feel", "feeling", "look",
  "tone", "tones", "color", "colors", "colour", "colours", "palette", "theme",
];

const SEPARATORS = /[\s\-_,，、。.!！/+&;；·「」“”"']+/g;
const LATIN = /[a-z0-9]/;

function normalize(text: string): string {
  return text.trim().toLowerCase().replace(SEPARATORS, " ").trim();
}

const VOCABULARY = new Map<string, NamedMood | null>();
for (const word of FILLERS) VOCABULARY.set(normalize(word), null);
for (const key of MOOD_KEYS) {
  for (const word of [key, ...MOODS[key].aliases]) VOCABULARY.set(normalize(word), key);
}
const LONGEST_WORD = Math.max(...[...VOCABULARY.keys()].map((word) => word.length));

/**
 * Every named mood in the text, or an empty list when any part of it is not understood.
 * Requiring full coverage keeps negations such as 不要太鲜艳 from resolving to vivid.
 */
export function matchMoods(text: string): NamedMood[] {
  const input = normalize(text);
  const found = new Set<NamedMood>();
  let at = 0;
  while (at < input.length) {
    if (input[at] === " ") {
      at += 1;
      continue;
    }
    let size = Math.min(LONGEST_WORD, input.length - at);
    for (; size > 0; size--) {
      const word = input.slice(at, at + size);
      const next = input[at + size] ?? "";
      const splitsLatinWord = LATIN.test(word[word.length - 1]) && LATIN.test(next);
      if (VOCABULARY.has(word) && !splitsLatinWord) break;
    }
    if (size === 0) return [];
    const mood = VOCABULARY.get(input.slice(at, at + size));
    if (mood) found.add(mood);
    at += size;
  }
  return [...found];
}

function hashMood(mood: string): number {
  let hash = 2166136261;
  for (const char of mood) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function resolveMood(mood: string): MoodProfile {
  const matches = matchMoods(mood);
  if (matches.length === 1) return MOODS[matches[0]];
  const hash = hashMood(mood.trim() || "atelier");
  return {
    ...CUSTOM_BASE,
    label: mood.trim() || "自定",
    satScale: 0.55 + (hash % 20) / 100,
    lightBias: ((hash >> 5) % 17) / 100 - 0.08,
    hueTarget: hash % 360,
  };
}

export function listMoods(): string {
  return MOOD_KEYS.map((key) => `${key}（${MOODS[key].label}）`).join("、");
}
