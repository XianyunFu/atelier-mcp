import { loadImage } from "../image/load.js";
import type { Rgb } from "../color/types.js";

export type ScreenshotMeasure = {
  source: string;
  width: number;
  height: number;
  marginLeft: number;
  marginRight: number;
  marginTop: number;
  marginBottom: number;
  sharpness: number;
};

function pixel(data: Buffer, width: number, x: number, y: number): Rgb {
  const idx = (y * width + x) * 4;
  return {
    r: data[idx] ?? 0,
    g: data[idx + 1] ?? 0,
    b: data[idx + 2] ?? 0,
  };
}

function dist(a: Rgb, b: Rgb): number {
  return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b);
}

function cornerBackground(data: Buffer, width: number, height: number): Rgb {
  const samples = [
    pixel(data, width, 1, 1),
    pixel(data, width, width - 2, 1),
    pixel(data, width, 1, height - 2),
    pixel(data, width, width - 2, height - 2),
  ];
  return {
    r: Math.round(samples.reduce((acc, c) => acc + c.r, 0) / samples.length),
    g: Math.round(samples.reduce((acc, c) => acc + c.g, 0) / samples.length),
    b: Math.round(samples.reduce((acc, c) => acc + c.b, 0) / samples.length),
  };
}

function isContent(color: Rgb, bg: Rgb): boolean {
  return dist(color, bg) > 28;
}

function measureMargins(data: Buffer, width: number, height: number): {
  marginLeft: number;
  marginRight: number;
  marginTop: number;
  marginBottom: number;
} {
  const bg = cornerBackground(data, width, height);
  let top = 0;
  let bottom = 0;
  let left = 0;
  let right = 0;

  outerTop: for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (isContent(pixel(data, width, x, y), bg)) {
        top = y;
        break outerTop;
      }
    }
  }

  outerBottom: for (let y = height - 1; y >= 0; y--) {
    for (let x = 0; x < width; x++) {
      if (isContent(pixel(data, width, x, y), bg)) {
        bottom = height - 1 - y;
        break outerBottom;
      }
    }
  }

  outerLeft: for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      if (isContent(pixel(data, width, x, y), bg)) {
        left = x;
        break outerLeft;
      }
    }
  }

  outerRight: for (let x = width - 1; x >= 0; x--) {
    for (let y = 0; y < height; y++) {
      if (isContent(pixel(data, width, x, y), bg)) {
        right = width - 1 - x;
        break outerRight;
      }
    }
  }

  return { marginLeft: left, marginRight: right, marginTop: top, marginBottom: bottom };
}

function laplacianSharpness(data: Buffer, width: number, height: number): number {
  let sum = 0;
  let sumSq = 0;
  let n = 0;
  const gray = (x: number, y: number) => {
    const c = pixel(data, width, x, y);
    return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  };
  for (let y = 1; y < height - 1; y += 2) {
    for (let x = 1; x < width - 1; x += 2) {
      const value =
        gray(x, y - 1) + gray(x - 1, y) + gray(x + 1, y) + gray(x, y + 1) - 4 * gray(x, y);
      sum += value;
      sumSq += value * value;
      n += 1;
    }
  }
  if (n === 0) return 0;
  const mean = sum / n;
  return sumSq / n - mean * mean;
}

export async function measureScreenshot(path: string): Promise<ScreenshotMeasure> {
  const loaded = await loadImage(path);
  const margins = measureMargins(loaded.data, loaded.width, loaded.height);
  return {
    source: loaded.source,
    width: loaded.width,
    height: loaded.height,
    ...margins,
    sharpness: laplacianSharpness(loaded.data, loaded.width, loaded.height),
  };
}
