// The site and its list, as one small server. Nothing to install.

import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { createLimit, visitorKey } from "./limit.mjs";
import { openList } from "./list.mjs";
import { loadPages } from "./pages.mjs";

const MAX_BODY = 4096;
const HEADERS = {
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
};

/** The entry, or null if anything about it is wrong. The form explains mistakes before it sends. */
export const readEntry = (input) => {
  if (typeof input !== "object" || input === null) return null;
  const { email, lang, agree, version } = input;
  if (typeof email !== "string" || agree !== true || (lang !== "en" && lang !== "es")) return null;
  if (typeof version !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(version)) return null;
  const address = email.trim().toLowerCase();
  if (address.length > 254 || !/^[^\s@\p{Cc}]+@[^\s@.\p{Cc}]+(\.[^\s@.\p{Cc}]+)+$/u.test(address)) return null;
  return { email: address, lang, consentVersion: version };
};

const readBody = async (request) => {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString();
};

/** @param {{ file: string, host?: string, cloudflare?: boolean, log?: (line: object) => void }} options */
export const createApp = ({ file, host = "", cloudflare = false, log = (line) => console.log(JSON.stringify(line)) }) => {
  const list = openList(file);
  const pages = loadPages(host);
  const wait = createLimit();

  const join = async (request) => {
    if (request.method !== "POST") return [405, { Allow: "POST" }];
    // Cloudflare writes this header itself and drops one that the visitor sent.
    const address = cloudflare ? request.headers["cf-connecting-ip"] : request.socket.remoteAddress;
    const seconds = wait(visitorKey(String(address ?? "")));
    if (seconds) return [429, { "Retry-After": String(seconds) }];
    // A form on another site cannot send JSON without the browser asking first.
    if (!/^application\/json\b/i.test(request.headers["content-type"] ?? "")) return [415];
    const body = await readBody(request);
    if (body === null) return [413, { Connection: "close" }];
    let input;
    try {
      input = JSON.parse(body);
    } catch {
      return [400];
    }
    // A robot that filled the hidden field gets the usual answer. So does an address that is already there.
    if (input?.website) return [200];
    const entry = readEntry(input);
    if (!entry) return [422];
    list.add({ ...entry, consentAt: new Date().toISOString() });
    return [200];
  };

  const answer = async (request, path) => {
    const json = ([status, headers = {}]) => ({
      status,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers },
      body: JSON.stringify({ ok: status === 200 }),
    });
    if (path === "/api/printed") return json(await join(request));
    if (path === "/healthz") return json([(list.works(), 200)]);
    const page = pages.get(path);
    if (!page) return json([404]);
    if (request.method !== "GET" && request.method !== "HEAD") return json([405, { Allow: "GET, HEAD" }]);
    if (request.headers["if-none-match"]?.includes(page.headers.ETag)) return { status: 304, headers: page.headers };
    return { status: 200, ...page };
  };

  const server = createServer(async (request, response) => {
    // Never the query: someone could have put an address there.
    const path = (request.url ?? "/").split("?", 1)[0];
    let result;
    try {
      result = await answer(request, path);
    } catch (error) {
      // The kind of fault and not its message, which could hold what somebody typed.
      const id = randomUUID();
      log({ level: "error", time: new Date().toISOString(), kind: error?.name, code: error?.code, path: "/api/printed", id });
      result = { status: 500, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ok: false, id }) };
    }
    response.writeHead(result.status, { ...HEADERS, ...result.headers });
    response.end(request.method === "HEAD" ? undefined : result.body);
    if (path !== "/healthz") {
      const known = pages.has(path) || path === "/api/printed";
      log({ level: "info", time: new Date().toISOString(), method: request.method, path: known ? path : "unknown", status: result.status });
    }
  });
  server.requestTimeout = 15_000;
  server.headersTimeout = 10_000;

  const close = () =>
    new Promise((done) => {
      server.close(() => done(list.close()));
      server.closeIdleConnections();
      setTimeout(() => server.closeAllConnections(), 3000).unref();
    });
  return { server, close };
};
