// Engraves the plates: `npm run engrave`, or `npm run engrave -- bell cage` for some.
// Slow (minutes), so the result is kept in plates/ and the build only reads it.
// Coordinates are whole tenths of a card unit, that is, hundredths of a millimetre.

import { mkdirSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { models } from "./models.mjs";
import { engrave, fit } from "./plate.mjs";
import { artBox } from "../src/layout.mjs";

export const VIEW = { x0: -30, y0: -30, x1: 660, y1: 640 };
const pack = (line) => line.flatMap(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]);

const make = (name, res) => {
  const wide = { x0: -400, y0: -400, x1: 1030, y1: 1000 };
  const plate = engrave(fit(models[name](), wide, artBox(name)), VIEW, { res });
  const out = {
    mass: plate.mass.map(pack),
    lines: plate.lines.map(pack),
    gap: plate.gap.map((loops) => loops.map(pack)),
    wires: plate.wires.map(({ line, margin }) => ({ line: pack(line), margin: pack(margin) })),
  };
  mkdirSync(new URL("../plates/", import.meta.url), { recursive: true });
  writeFileSync(new URL(`../plates/${name}.json`, import.meta.url), `${JSON.stringify(out)}\n`);
};

if (isMainThread) {
  const asked = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const res = Number(process.argv.find((a) => a.startsWith("--res="))?.slice(6) ?? 2.2);
  const queue = asked.length ? asked : Object.keys(models);
  for (const name of queue) if (!models[name]) throw new Error(`There is no model called "${name}"`);
  const next = () => {
    const name = queue.shift();
    if (!name) return;
    const start = Date.now();
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { name, res } });
    w.on("message", () => console.log(`${name} (${Math.round((Date.now() - start) / 1000)} s)`));
    w.on("error", (e) => {
      console.error(`${name}: ${e.stack}`);
      process.exitCode = 1;
    });
    w.on("exit", next);
  };
  for (let i = 0; i < Math.max(1, availableParallelism()); i += 1) next();
} else {
  make(workerData.name, workerData.res);
  parentPort.postMessage("done");
}
