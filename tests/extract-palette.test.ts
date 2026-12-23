import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { extractPalette } from "../src/tools/extract-palette.ts";
import { FIXTURE_COLORS, hexDistance, writeBandFixture } from "./helpers.ts";

describe("extract_palette", () => {
  it("recovers known color bands and their shares", async () => {
    const image = await writeBandFixture();
    const result = await extractPalette(image, 3);

    assert.equal(result.colors.length, 3);
    assert.equal(result.width, 100);
    assert.equal(result.height, 40);

    for (const expected of FIXTURE_COLORS) {
      const match = result.colors.find((color) => hexDistance(color.hex, expected.hex) <= 8);
      assert.ok(match, `missing ${expected.hex} in ${result.colors.map((c) => c.hex).join(", ")}`);
      assert.ok(
        Math.abs(match.share - expected.share) <= 0.03,
        `${expected.hex} share ${match.share} != ${expected.share}`,
      );
      assert.equal(match.rgb.r, Number.parseInt(match.hex.slice(1, 3), 16));
      assert.ok(typeof match.hsl.h === "number");
    }

    const shareSum = result.colors.reduce((acc, color) => acc + color.share, 0);
    assert.ok(Math.abs(shareSum - 1) < 0.001);
    assert.match(result.summary, /主色/);
    assert.doesNotMatch(result.summary, /successfully|extracted palette/i);
  });

  it("explains a missing image in Chinese", async () => {
    await assert.rejects(
      () => extractPalette("/tmp/atelier-missing-image-xyz.png", 4),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /找不到这张图/);
        assert.match(error.message, /路径/);
        return true;
      },
    );
  });
});
