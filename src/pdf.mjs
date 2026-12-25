// A small PDF writer: filled and stroked paths, reusable drawings, page boxes.
// Nothing is dated, so the same cards always give the same file. Colours are sRGB.

import { deflateSync, inflateSync } from "node:zlib";
import { rect, round } from "./path.mjs";

const UNIT = 72 / 254; // one card unit (0.1 mm) in points
export const mm = (n) => (n * 72) / 25.4;

const rgb = (hex) =>
  [1, 3, 5].map((i) => Math.round((parseInt(hex.slice(i, i + 2), 16) / 255) * 1000) / 1000).join(" ");

const CAPS = { butt: 0, round: 1 };
const JOINS = { miter: 0, round: 1 };

const shapeToPdf = (s) => {
  const out = [];
  if (s.fill) out.push(`${rgb(s.fill)} rg`);
  if (s.stroke) {
    out.push(
      `${rgb(s.stroke)} RG`,
      `${s.width} w`,
      `${CAPS[s.cap ?? "butt"]} J`,
      `${JOINS[s.join ?? "miter"]} j`,
      `[${(s.dash ?? []).join(" ")}] 0 d`,
    );
  }
  const star = s.rule === "evenodd" ? "*" : "";
  out.push(s.path.toPdf(), s.fill && s.stroke ? `B${star}` : s.fill ? `f${star}` : "S");
  return out.join("\n");
};

const literal = (s) => {
  if (/[^\x20-\x7e]/.test(s)) throw new Error(`Only plain ASCII is allowed in PDF details: ${s}`);
  return `(${s.replace(/[\\()]/g, "\\$&")})`;
};

export class Pdf {
  constructor({ title, author, subject }) {
    this.objects = [];
    this.pages = [];
    this.pagesRef = this.reserve();
    this.info = this.object(
      `<< /Title ${literal(title)} /Author ${literal(author)} /Subject ${literal(subject)} >>`,
    );
  }

  reserve() {
    this.objects.push(null);
    return this.objects.length;
  }

  object(body, ref = this.reserve()) {
    this.objects[ref - 1] = body;
    return ref;
  }

  stream(dict, body) {
    const packed = deflateSync(Buffer.from(body, "latin1"), { level: 9 });
    return this.object(`<< ${dict} /Filter /FlateDecode /Length ${packed.length} >>\nstream\n${packed.toString("latin1")}\nendstream`);
  }

  /** A drawing in card units with y pointing down. `box` is what may be seen of it. */
  drawing(shapes, { x0, y0, x1, y1 }) {
    return this.stream(
      `/Type /XObject /Subtype /Form /BBox [${[x0, y0, x1, y1].join(" ")}] /Resources << >>`,
      shapes.map(shapeToPdf).join("\n"),
    );
  }

  /**
   * @param size [width, height] in mm
   * @param placed [{ drawing, x, y, clip }] in mm from the top left; clip is a box in card units
   * @param shapes extra shapes, in tenths of a millimetre from the top left
   */
  page(size, placed, { shapes = [], trim } = {}) {
    const [w, h] = size.map(mm);
    const names = new Map();
    const body = [];
    for (const { drawing, x, y, clip } of placed) {
      const name = `D${drawing}`;
      names.set(name, drawing);
      body.push("q", `${round6(UNIT)} 0 0 ${round6(-UNIT)} ${round6(mm(x))} ${round6(h - mm(y))} cm`);
      if (clip) body.push(rect(clip.x0, clip.y0, clip.x1 - clip.x0, clip.y1 - clip.y0).toPdf(), "W n");
      body.push(`/${name} Do`, "Q");
    }
    if (shapes.length) {
      body.push("q", `${round6(UNIT)} 0 0 ${round6(-UNIT)} 0 ${round6(h)} cm`, ...shapes.map(shapeToPdf), "Q");
    }
    const content = this.stream("", body.join("\n"));
    const resources = [...names].map(([n, r]) => `/${n} ${r} 0 R`).join(" ");
    const full = `[0 0 ${round6(w)} ${round6(h)}]`;
    const cut = trim ? `[${[mm(trim), mm(trim), w - mm(trim), h - mm(trim)].map(round6).join(" ")}]` : full;
    this.pages.push(
      this.object(
        `<< /Type /Page /Parent ${this.pagesRef} 0 R /MediaBox ${full} /BleedBox ${full} /TrimBox ${cut} ` +
          `/Resources << /XObject << ${resources} >> >> /Contents ${content} 0 R >>`,
      ),
    );
  }

  bytes() {
    this.object(
      `<< /Type /Pages /Count ${this.pages.length} /Kids [${this.pages.map((p) => `${p} 0 R`).join(" ")}] >>`,
      this.pagesRef,
    );
    const catalog = this.object(
      `<< /Type /Catalog /Pages ${this.pagesRef} 0 R /Lang (en) /ViewerPreferences << /PrintScaling /None /DisplayDocTitle true >> >>`,
    );
    let out = "%PDF-1.7\n";
    const offsets = this.objects.map((body, i) => {
      const at = out.length;
      out += `${i + 1} 0 obj\n${body}\nendobj\n`;
      return at;
    });
    const xref = out.length;
    out += `xref\n0 ${this.objects.length + 1}\n0000000000 65535 f \n`;
    out += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
    out += `trailer\n<< /Size ${this.objects.length + 1} /Root ${catalog} 0 R /Info ${this.info} 0 R >>\n`;
    out += `startxref\n${xref}\n%%EOF\n`;
    return Buffer.from(out, "latin1");
  }
}

/**
 * What a PDF says, without how it was packed. Two Node versions may compress the
 * same drawing into different bytes; this is the same for both.
 */
export const contentOf = (bytes) => {
  const file = bytes.toString("latin1");
  const parts = [];
  let from = 0;
  for (const m of file.matchAll(/ \/Length (\d+) >>\nstream\n/g)) {
    if (m.index < from) continue;
    const start = m.index + m[0].length;
    const end = start + Number(m[1]);
    parts.push(file.slice(from, m.index), inflateSync(Buffer.from(file.slice(start, end), "latin1")).toString("latin1"));
    from = end;
  }
  parts.push(file.slice(from, file.lastIndexOf("\nxref\n")));
  return parts.join("\n");
};

const round6 = (n) => Math.round(n * 1e6) / 1e6;
