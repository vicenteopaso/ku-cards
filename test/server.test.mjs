// The server that shows the site and keeps the list, and the setup that shuts it in.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createApp } from "../server/app.mjs";
import { createLimit, visitorKey } from "../server/limit.mjs";
import { openList } from "../server/list.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const ENTRY = { email: "Ada@example.com ", lang: "en", agree: true, version: "2026-12-26", website: "" };

const start = async (t, options = {}) => {
  const folder = mkdtempSync(join(tmpdir(), "ku-cards-"));
  const file = join(folder, "printed.db");
  const lines = [];
  const { server, close } = createApp({ file, log: (line) => lines.push(line), ...options });
  await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
  const url = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    server.closeAllConnections();
    await close();
    rmSync(folder, { recursive: true, force: true });
  });
  const post = (body, headers = {}) =>
    fetch(`${url}/api/printed`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    });
  const rows = () => {
    const list = openList(file);
    const all = list.all();
    list.close();
    return all;
  };
  return { url, file, lines, post, rows };
};

test("server: keeps an entry once, and says the same to a known address and to a robot", async (t) => {
  const { post, rows } = await start(t);
  for (const entry of [ENTRY, { ...ENTRY, lang: "es" }, { ...ENTRY, email: "robot@example.com", website: "x" }]) {
    const answer = await post(entry);
    assert.deepEqual([answer.status, await answer.json()], [200, { ok: true }]);
  }
  const kept = rows();
  assert.equal(kept.length, 1);
  assert.equal(kept[0].email, "ada@example.com");
  assert.equal(kept[0].lang, "en");
  assert.equal(kept[0].consent_version, "2026-12-26");
  assert.ok(Math.abs(Date.parse(kept[0].consent_at) - Date.now()) < 60_000);
});

test("server: refuses what the form would not send", async (t) => {
  const { url, post, rows } = await start(t, { cloudflare: true });
  let visitor = 0;
  const from = () => ({ "CF-Connecting-IP": `192.0.2.${++visitor}` });
  const wrong = [null, [], "text", { ...ENTRY, agree: false }, { ...ENTRY, agree: "yes" }, { ...ENTRY, lang: "fr" }];
  wrong.push({ ...ENTRY, version: "x" }, { ...ENTRY, email: ["a@b.c"] }, { ...ENTRY, email: "a@b" });
  wrong.push({ ...ENTRY, email: "a\u0000b@example.com" }, { ...ENTRY, email: `${"a".repeat(250)}@example.com` });
  for (const entry of wrong) assert.equal((await post(JSON.stringify(entry), from())).status, 422, JSON.stringify(entry));
  assert.equal((await post("{", from())).status, 400);
  assert.equal((await post(ENTRY, { ...from(), "Content-Type": "text/plain" })).status, 415);
  assert.equal((await post({ ...ENTRY, more: "x".repeat(5000) }, from())).status, 413);
  assert.equal((await fetch(`${url}/api/printed`)).status, 405);
  assert.deepEqual(rows(), []);
});

test("server: counts attempts by the address that Cloudflare gives, in memory, and by home network with IPv6", async (t) => {
  const { post } = await start(t, { cloudflare: true });
  const from = (address, forged) => ({ "CF-Connecting-IP": address, "X-Forwarded-For": forged });
  for (let i = 0; i < 10; i += 1) assert.equal((await post({}, from(`2001:db8::${i}`, `10.0.0.${i}`))).status, 422);
  assert.equal((await post(ENTRY, from("2001:db8::ffff", "10.0.0.99"))).status, 429);
  assert.equal((await post(ENTRY, from("2001:db8:0:1::1", "10.0.0.99"))).status, 200);

  assert.equal(visitorKey("::ffff:192.0.2.7"), "192.0.2.7");
  assert.equal(visitorKey("2001:DB8:0001:2:a:b:c:d"), "2001:db8:1:2::/64");
  let time = 0;
  const wait = createLimit(() => time);
  for (let i = 0; i < 10; i += 1) assert.equal(wait("a"), 0);
  assert.equal(wait("a"), 600);
  time = 600_000;
  assert.equal(wait("a"), 0);
});

test("server: gives only the files of the site, and lets only their own scripts run", async (t) => {
  const { url } = await start(t, { host: "Test <Host>, Spain" });
  for (const path of ["/server/app.mjs", "/README.md", "/%2e%2e/package.json", "/..%2fpackage.json", "/data/printed.db"])
    assert.equal((await fetch(url + path)).status, 404, path);
  const page = await fetch(url);
  const policy = page.headers.get("content-security-policy");
  const scripts = policy.match(/script-src ([^;]*)/)[1];
  assert.match(scripts, /^'self'( 'sha256-[\w+/=]+')+$/);
  assert.doesNotMatch(await page.text(), /<script(?! src=)[^>]+>|\son[a-z]+="/);
  assert.equal(page.headers.get("set-cookie"), null);
  assert.equal((await fetch(url, { headers: { "If-None-Match": page.headers.get("etag") } })).status, 304);
  assert.match(await (await fetch(`${url}/privacy.html`)).text(), /<p>Host: Test &#60;Host&#62;, Spain<\/p>/);
  assert.match(await (await fetch(`${url}/privacy.es.html`)).text(), /<p>Alojamiento: Test &#60;Host&#62;, Spain<\/p>/);
});

test("server: never logs what somebody typed or where they are", async (t) => {
  const { url, post, lines } = await start(t);
  await post(ENTRY);
  await fetch(`${url}/ada@example.com?email=ada@example.com`);
  assert.equal(lines.length, 2);
  assert.doesNotMatch(JSON.stringify(lines), /ada|127\.0\.0\.1/);
});

test("server: the list can be exported, copied and cut, and it cannot fill the disk", async (t) => {
  const { post, file } = await start(t);
  await post({ ...ENTRY, email: "=cmd@example.com" });
  await post(ENTRY);
  const cli = (...args) =>
    execFileSync(process.execPath, ["--no-warnings", new URL("../server/cli.mjs", import.meta.url).pathname, ...args], {
      env: { ...process.env, DB_PATH: file },
      maxBuffer: 64 * 1024 * 1024,
    });
  assert.match(cli("export").toString(), /^"email".*\r\n"'=cmd@example\.com".*\r\n"ada@example\.com"/);

  const copy = `${file}.copy`;
  writeFileSync(copy, cli("backup"));
  const list = openList(copy);
  assert.equal(list.all().length, 2);
  list.close();

  assert.ok(readFileSync(file).includes("ada@example.com"));
  assert.match(cli("remove", "ADA@example.com").toString(), /^Deleted/);
  assert.ok(!readFileSync(file).includes("ada@example.com"));
  assert.match(read("server/list.mjs"), /max_page_count = 8192;/);
});

test("server: the containers open no port, have no privileges, and the site has no way out", () => {
  const compose = read("deploy/compose.yaml").replace(/(^|\s)#.*$/gm, "");
  const block = (name, pad) => compose.match(new RegExp(`^${pad}${name}:.*\\n((?:${pad} .*\\n|\\s*\\n)*)`, "m"))[1];
  assert.doesNotMatch(compose, /ports:|privileged|network_mode|cap_add|docker\.sock|pid:|ipc:|TUNNEL_TOKEN|--token/);
  for (const rule of ["read_only: true", "cap_drop: [ALL]", "no-new-privileges:true", "pids_limit:", "cpus:"])
    assert.ok(block("x-locked", "").includes(rule), rule);
  const [site, tunnel, inside, outside] = ["site", "tunnel", "inside", "outside"].map((name) => block(name, "  "));
  for (const service of [site, tunnel]) {
    assert.ok(service.includes("<<: *locked"));
    assert.match(service, /mem_limit: \d+m/);
  }
  assert.doesNotMatch(site, /outside/);
  assert.ok(inside.includes("internal: true") && inside.includes("gateway_mode_ipv4: isolated"));
  const bridge = outside.match(/bridge\.name: (\S+)/)[1];
  for (const script of ["firewall.sh", "check.sh"]) assert.ok(read(`deploy/${script}`).includes(`BRIDGE=${bridge}\n`) || read(`deploy/${script}`).includes(`BRIDGE=${bridge} `), script);
  assert.ok(read("deploy/firewall.sh").includes('-A "$CHAIN" -j REJECT'));
  assert.deepEqual(read("deploy/tunnel.yaml").match(/service: .*/g), ["service: http://site:3000"]);

  const dockerfile = read("deploy/Dockerfile");
  assert.match(dockerfile, /^USER 65532:65532$/m);
  assert.ok(dockerfile.includes('"--permission"'));
  const images = [...dockerfile.matchAll(/^FROM (\S+)/gm), ...compose.matchAll(/image: (\S+)/g)];
  assert.equal(images.length, 3);
  for (const [, image] of images) assert.match(image, /@sha256:[\da-f]{64}$/);
  for (const f of readdirSync(new URL("../deploy", import.meta.url))) assert.ok(!read(`deploy/${f}`).includes("TunnelSecret"), f);
  assert.match(read("deploy/backup.sh"), /cli\.mjs backup \| age -R "\$KEY" >/);
});

test("server: the privacy policy names Cloudflare and the count of attempts, in both languages", () => {
  assert.match(read("site/privacy.html"), /Cloudflare, Inc\., in the United States[^<]*standard contractual clauses/);
  assert.match(read("site/privacy.es.html"), /Cloudflare, Inc\., en Estados Unidos[^<]*cláusulas contractuales tipo/);
  assert.match(read("site/privacy.html"), /in memory for twenty minutes at most/);
  assert.match(read("site/privacy.es.html"), /en memoria veinte minutos como máximo/);
});
