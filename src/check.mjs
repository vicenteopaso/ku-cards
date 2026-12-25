// Fails when dist/ is not exactly what the sources produce.

import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "./build.mjs";
import { contentOf } from "./pdf.mjs";

export const filesIn = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => relative(dir, join(e.parentPath, e.name)))
    .sort();

export const compare = (a, b) => {
  const [inA, inB] = [new Set(filesIn(a)), new Set(filesIn(b))];
  return [...new Set([...inA, ...inB])].sort().filter((f) => {
    if (!inA.has(f) || !inB.has(f)) return true;
    const [x, y] = [readFileSync(join(a, f)), readFileSync(join(b, f))];
    return !x.equals(y) && !(f.endsWith(".pdf") && contentOf(x) === contentOf(y));
  });
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const fresh = mkdtempSync(join(tmpdir(), "ku-cards-"));
  try {
    build(fresh);
    const different = compare(fresh, fileURLToPath(new URL("../dist", import.meta.url)));
    if (different.length) {
      console.error(`dist/ is out of date. Run "npm run build" and commit the result.\n- ${different.join("\n- ")}`);
      process.exitCode = 1;
    } else {
      console.log("dist/ matches the sources.");
    }
  } finally {
    rmSync(fresh, { recursive: true, force: true });
  }
}
