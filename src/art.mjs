// The engraved plates. They are made by engrave/run.mjs and only read here.

import { readdirSync, readFileSync } from "node:fs";
import { Path } from "./path.mjs";

const folder = new URL("../plates/", import.meta.url);

const loop = (numbers) => {
  const commands = [];
  for (let i = 0; i < numbers.length; i += 2) commands.push([i ? "L" : "M", numbers[i] / 10, numbers[i + 1] / 10]);
  commands.push(["Z"]);
  return commands;
};
const join = (loops) => new Path(loops.flatMap(loop));

const read = (name) => {
  const { mass, lines, gap, wires } = JSON.parse(readFileSync(new URL(`${name}.json`, folder), "utf8"));
  const known = join(lines);
  const unknown = gap.map(join);
  // The middle of the unknown part by area, so that the ground is centred on what is seen.
  let [area, mx, my] = [0, 0, 0];
  for (const [outer] of gap) {
    for (let i = 0; i < outer.length; i += 2) {
      const [ax, ay] = [outer[i] / 10, outer[i + 1] / 10];
      const j = (i + 2) % outer.length;
      const [bx, by] = [outer[j] / 10, outer[j + 1] / 10];
      const c = ax * by - bx * ay;
      area += c / 2;
      mx += ((ax + bx) * c) / 6;
      my += ((ay + by) * c) / 6;
    }
  }
  return {
    mass: join(mass),
    known,
    unknown,
    wires: wires.map(({ line, margin }) => ({ line: join([line]), margin: join([margin]) })),
    centre: [mx / area, my / area],
  };
};

const cache = new Map();
export const plates = readdirSync(folder).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
export const plate = (name) => {
  if (!cache.has(name)) cache.set(name, read(name));
  return cache.get(name);
};
