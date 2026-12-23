import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getDesignRules } from "../src/tools/get-design-rules.ts";
import { reviewUi } from "../src/review/check.ts";

describe("get_design_rules", () => {
  it("returns all 20 rules", async () => {
    const result = await getDesignRules();
    assert.equal(result.count, 20);
    assert.equal(result.rules.length, 20);
    assert.equal(result.rules[0]?.id, "color-01");
    assert.match(result.summary, /20/);
  });

  it("filters by category", async () => {
    const result = await getDesignRules("spacing");
    assert.equal(result.count, 5);
    assert.ok(result.rules.every((rule) => rule.category === "spacing"));
    assert.match(result.summary, /spacing/);
  });

  it("rejects an unknown category in Chinese", async () => {
    await assert.rejects(
      () => getDesignRules("vibes"),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /分类/);
        return true;
      },
    );
  });
});

describe("review_ui", () => {
  it("flags hard-rule failures with ids and fixes", async () => {
    const result = await reviewUi({
      html: "<html><body><h1>Title</h1><p>Copy</p><div class='row'><article class='card'>A</article><article class='card'>B</article></div></body></html>",
      css: `
        body { margin: 8px; padding: 8px; color: #88aaaa; background: #99bbbb; filter: blur(2px); font-size: 16px; }
        h1 { font-size: 18px; }
        .card { padding: 10px; margin: 8px; }
        .row { display: flex; gap: 8px; }
        .card:nth-child(2) { margin-left: 14px; }
      `,
    });

    const ids = result.issues.map((issue) => issue.id);
    assert.ok(ids.includes("color-02"));
    assert.ok(ids.includes("spacing-01"));
    assert.ok(ids.includes("spacing-04"));
    assert.ok(ids.includes("spacing-05"));
    assert.ok(ids.includes("consistency-04"));
    for (const issue of result.issues) {
      assert.ok(issue.id);
      assert.ok(issue.fix.length > 0);
    }
    assert.equal(result.checked.length, 20);
  });

  it("accepts a clean page with 24px margins and readable contrast", async () => {
    const result = await reviewUi({
      html: "<html><body><main class='page'><h1>Title</h1><p>Readable body copy.</p></main></body></html>",
      css: `
        body { margin: 0; padding: 0; color: #2F3237; background: #E7EEEE; font-size: 16px; }
        .page { width: calc(100% - 48px); margin: 0 auto; padding: 32px 0 48px; }
        h1 { font-size: 32px; }
        p { font-size: 16px; }
      `,
    });
    const hard = result.issues.filter((issue) => issue.severity === "hard");
    assert.deepEqual(hard, []);
  });

  it("asks for html, css, or a screenshot", async () => {
    await assert.rejects(
      () => reviewUi({}),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /HTML\/CSS/);
        return true;
      },
    );
  });
});
