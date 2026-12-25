// Fifty-two ordinary objects, each with one part unknown. The unknown part is marked
// `gap`: it is left as blank paper and casts no shadow.
//
// `bound` is a ball [x, y, z, radius] that contains the part. `hatch` returns a
// number that rises steadily across the surface, and which face of the part it is on.

import { readdirSync } from "node:fs";

const folder = new URL("./objects/", import.meta.url);
const found = {};
for (const file of readdirSync(folder).filter((f) => f !== "kit.mjs").sort()) {
  for (const [name, model] of Object.entries(await import(new URL(file, folder)))) {
    if (found[name]) throw new Error(`Two models are called "${name}"`);
    found[name] = model;
  }
}
export const models = found;
