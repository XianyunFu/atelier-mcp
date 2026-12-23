import { labDistance, labToRgb, rgbToLab, toSwatch } from "./convert.js";
import type { Lab, PaletteColor, Rgb } from "./types.js";

const MAX_SAMPLES = 24000;
const MAX_ITERATIONS = 24;

type Sample = { rgb: Rgb; lab: Lab };

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function collectSamples(
  data: Buffer | Uint8Array,
  width: number,
  height: number,
): Sample[] {
  const total = width * height;
  const stride = total > MAX_SAMPLES ? Math.ceil(Math.sqrt(total / MAX_SAMPLES)) : 1;
  const samples: Sample[] = [];

  for (let y = 0; y < height; y += stride) {
    for (let x = 0; x < width; x += stride) {
      const idx = (y * width + x) * 4;
      const alpha = data[idx + 3] ?? 0;
      if (alpha < 128) continue;
      const rgb = {
        r: data[idx] ?? 0,
        g: data[idx + 1] ?? 0,
        b: data[idx + 2] ?? 0,
      };
      samples.push({ rgb, lab: rgbToLab(rgb) });
    }
  }
  return samples;
}

function uniqueCount(samples: Sample[]): number {
  const seen = new Set<string>();
  for (const sample of samples) {
    seen.add(`${sample.rgb.r},${sample.rgb.g},${sample.rgb.b}`);
    if (seen.size > 32) return seen.size;
  }
  return seen.size;
}

function initCentroids(samples: Sample[], k: number, rand: () => number): Lab[] {
  const centroids: Lab[] = [];
  const first = samples[Math.floor(rand() * samples.length)] ?? samples[0];
  centroids.push({ ...first.lab });

  while (centroids.length < k) {
    const weights = samples.map((sample) => {
      let nearest = Infinity;
      for (const centroid of centroids) {
        nearest = Math.min(nearest, labDistance(sample.lab, centroid));
      }
      return nearest;
    });
    const sum = weights.reduce((acc, value) => acc + value, 0);
    if (sum === 0) {
      centroids.push({ ...samples[centroids.length % samples.length].lab });
      continue;
    }
    let pick = rand() * sum;
    let chosen = samples[samples.length - 1];
    for (let i = 0; i < samples.length; i++) {
      pick -= weights[i];
      if (pick <= 0) {
        chosen = samples[i];
        break;
      }
    }
    centroids.push({ ...chosen.lab });
  }
  return centroids;
}

function nearestIndex(lab: Lab, centroids: Lab[]): number {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < centroids.length; i++) {
    const dist = labDistance(lab, centroids[i]);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  return best;
}

function kmeans(samples: Sample[], k: number): { centroids: Lab[]; labels: number[] } {
  const rand = mulberry32(0xa71e11e ^ samples.length ^ k);
  let centroids = initCentroids(samples, k, rand);

  for (let iter = 0; iter < MAX_ITERATIONS; iter++) {
    const sums = Array.from({ length: k }, () => ({ l: 0, a: 0, b: 0, n: 0 }));
    for (const sample of samples) {
      const idx = nearestIndex(sample.lab, centroids);
      sums[idx].l += sample.lab.l;
      sums[idx].a += sample.lab.a;
      sums[idx].b += sample.lab.b;
      sums[idx].n += 1;
    }

    let moved = 0;
    const next: Lab[] = [];
    for (let i = 0; i < k; i++) {
      if (sums[i].n === 0) {
        const fallback = samples[Math.floor(rand() * samples.length)];
        next.push({ ...fallback.lab });
        moved += 1;
        continue;
      }
      const centroid = {
        l: sums[i].l / sums[i].n,
        a: sums[i].a / sums[i].n,
        b: sums[i].b / sums[i].n,
      };
      moved += Math.sqrt(labDistance(centroid, centroids[i]));
      next.push(centroid);
    }
    centroids = next;
    if (moved < 0.4) break;
  }

  const labels = samples.map((sample) => nearestIndex(sample.lab, centroids));
  return { centroids, labels };
}

function sharesFromLabels(labels: number[], k: number): number[] {
  const counts = Array.from({ length: k }, () => 0);
  for (const label of labels) counts[label] += 1;
  const total = labels.length || 1;
  const shares = counts.map((count) => count / total);
  const rounded = shares.map((share) => Math.round(share * 10000) / 10000);
  const drift = 1 - rounded.reduce((acc, value) => acc + value, 0);
  if (rounded.length > 0) {
    const maxIdx = rounded.indexOf(Math.max(...rounded));
    rounded[maxIdx] = Math.round((rounded[maxIdx] + drift) * 10000) / 10000;
  }
  return rounded;
}

export function extractPaletteFromBitmap(
  data: Buffer | Uint8Array,
  width: number,
  height: number,
  count: number,
): PaletteColor[] {
  const samples = collectSamples(data, width, height);
  if (samples.length === 0) {
    throw new Error("EMPTY_PIXELS");
  }

  const k = Math.max(1, Math.min(count, uniqueCount(samples), samples.length));
  const { centroids, labels } = kmeans(samples, k);
  const shares = sharesFromLabels(labels, k);

  const colors: PaletteColor[] = centroids.map((centroid, index) => {
    const swatch = toSwatch(labToRgb(centroid));
    const share = shares[index] ?? 0;
    return {
      ...swatch,
      share,
      percent: Math.round(share * 1000) / 10,
    };
  });

  return colors
    .filter((color) => color.share > 0)
    .sort((a, b) => b.share - a.share || a.hex.localeCompare(b.hex));
}
