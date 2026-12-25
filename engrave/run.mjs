// Engraves the plates: `npm run engrave`, or `npm run engrave -- bell cage` for some.
// Slow (minutes), so the result is kept in plates/ and the build only reads it.
// Coordinates are whole tenths of a card unit, that is, hundredths of a millimetre.

import { mkdirSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { crops } from "./crops.mjs";
import { models } from "./models.mjs";
import { engrave, place } from "./plate.mjs";

/** The card and its bleed, from just below the first line of the question. */
const VIEW = { x0: -30, y0: 150, x1: 660, y1: 910 };

/** The lines are cut this much bolder than the engraver's own scale, to be read at 300 pixels. */
const BOLD = 1.5;

const pack = (line) => line.flatMap(([x, y]) => [Math.round(x * BOLD * 10), Math.round(y * BOLD * 10)]);

const make = (name, res) => {
  const view = Object.fromEntries(Object.entries(VIEW).map(([side, v]) => [side, v / BOLD]));
  const crop = crops[name].map((v) => v / BOLD);
  const plate = engrave(place(models[name](), crop), view, { res: res * BOLD });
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
  for (const name of queue) {
    if (!models[name]) throw new Error(`There is no model called "${name}"`);
    if (!crops[name]) throw new Error(`"${name}" has no crop in engrave/crops.mjs`);
  }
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
