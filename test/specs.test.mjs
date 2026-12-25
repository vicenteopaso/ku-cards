// The specs name the tests that prove them. This keeps both sides honest, and the
// two halves of the repository apart.

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

const at = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => readFileSync(at(path), "utf8");
const code = (folder) =>
  readdirSync(at(folder), { recursive: true })
    .filter((f) => f.endsWith(".mjs"))
    .map((f) => `${folder}/${f}`);

const tests = new Set(
  code("test").flatMap((f) => [...read(f).matchAll(/^test\("((?:[^"\\]|\\.)+)"/gm)].map((m) => JSON.parse(`"${m[1]}"`))),
);
const specs = readdirSync(at("docs/specs")).filter((d) => /^\d{4}-/.test(d));

test("every requirement names a test, and the test exists", () => {
  assert.ok(specs.length >= 3);
  for (const name of specs) {
    const spec = read(`docs/specs/${name}/spec.md`);
    const required = [...spec.matchAll(/^- (REQ-\d{4}-\d{2}): /gm)].map((m) => m[1]);
    const rows = new Map([...spec.matchAll(/^\| (REQ-\d{4}-\d{2}) \| (.+) \|$/gm)].map((m) => [m[1], m[2].split("<br>")]));
    assert.deepEqual([...rows.keys()], required, name);
    assert.ok(required.length && required.every((r) => r.startsWith(`REQ-${name.slice(0, 4)}-`)), name);
    for (const [id, titles] of rows) for (const t of titles) assert.ok(tests.has(t), `${id}: there is no test "${t}"`);
  }
});

test("the specs index lists every spec", () => {
  const index = read("docs/specs/README.md");
  for (const name of specs) assert.ok(index.includes(`(./${name}/spec.md)`), name);
});

test("the build does not import the engraver", () => {
  for (const f of code("src")) assert.doesNotMatch(read(f), /(?:from|import\()\s*["'][./]*engrave\//, f);
});
