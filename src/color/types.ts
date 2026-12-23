export type Rgb = { r: number; g: number; b: number };
export type Hsl = { h: number; s: number; l: number };
export type Lab = { l: number; a: number; b: number };

export type Swatch = {
  hex: string;
  rgb: Rgb;
  hsl: Hsl;
};

export type PaletteColor = Swatch & {
  share: number;
  percent: number;
};
