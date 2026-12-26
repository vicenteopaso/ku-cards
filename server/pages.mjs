// site/ in memory. A request can only ever get one of these files.

import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { extname } from "node:path";

const SITE = new URL("../site/", import.meta.url);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};
// The privacy policy leaves a place for the host in each language.
const HOST = [
  ["Host: its name and country will be given here before the site opens to the public", "Host: "],
  ["Alojamiento: su nombre y su país se indicarán aquí antes de que el sitio se abra al público", "Alojamiento: "],
];

const hash = (data) => createHash("sha256").update(data).digest("base64");
const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** No inline script runs unless it is one of those in the page. The style attributes of the pages need the exception. */
const policy = (html) => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, code]) => ` 'sha256-${hash(code)}'`);
  return [
    "default-src 'none'",
    `script-src 'self'${[...new Set(scripts)].join("")}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data:",
    "connect-src 'self'",
    "form-action 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
};

export const loadPages = (host = "") => {
  const pages = new Map();
  for (const file of readdirSync(SITE, { recursive: true }).map((f) => f.replaceAll("\\", "/"))) {
    const type = TYPES[extname(file)];
    if (!type) continue;
    let body = readFileSync(new URL(file, SITE));
    const headers = { "Content-Type": type, "Cache-Control": "public, max-age=86400" };
    if (file.endsWith(".html")) {
      let html = body.toString();
      if (host) for (const [from, to] of HOST) html = html.replace(from, () => to + escape(host));
      body = Buffer.from(html);
      headers["Content-Security-Policy"] = policy(html);
      headers["Cache-Control"] = "no-cache";
    }
    headers.ETag = `"${hash(body).slice(0, 22)}"`;
    pages.set(`/${file}`, { body, headers });
  }
  pages.set("/", pages.get("/index.html"));
  return pages;
};
