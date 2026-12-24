import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { it } from "node:test";
import { NAME, VERSION } from "../src/meta.ts";
import { root } from "./helpers.ts";

const read = (file: string) => readFile(join(root, file), "utf8");

it("uses the published package name and version everywhere", async () => {
  const pkg = JSON.parse(await read("package.json"));
  assert.equal(pkg.name, NAME);
  assert.equal(pkg.version, VERSION);
  assert.deepEqual(pkg.bin, { [NAME]: "dist/index.js" });

  for (const file of ["README.md", "README-zh-CN.md"]) {
    const commands = [...(await read(file)).matchAll(/npx -y (\S+)|"-y", "([^"]+)"/g)];
    assert.ok(commands.length > 0, file);
    for (const [, shell, json] of commands) assert.equal((shell ?? json).replace("`", ""), NAME, file);
  }
});

it("links README.md with absolute URLs, because npm shows it without the repo", async () => {
  const relative = [...(await read("README.md")).matchAll(/\]\((?!https:\/\/|#)([^)]+)\)/g)];
  assert.deepEqual(relative.map((link) => link[1]), []);
});

it("has one README.* file, because npm packs them all and may show the wrong one", async () => {
  const readmes = (await readdir(root)).filter((file) => /^readme(\.|$)/i.test(file));
  assert.deepEqual(readmes, ["README.md"]);
});
