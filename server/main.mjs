// Starts the server: node server/main.mjs. The settings are in deploy/README.md.

import { createApp } from "./app.mjs";

const { DB_PATH = "data/printed.db", HOSTING_PROVIDER = "", BEHIND_CLOUDFLARE = "", HOST = "127.0.0.1", PORT = "3000" } = process.env;

if (process.env.NODE_ENV === "production" && !HOSTING_PROVIDER.trim()) {
  console.error("Not starting: HOSTING_PROVIDER is missing. The privacy policy has to name the host and its country.");
  process.exit(1);
}
const { server, close } = createApp({ file: DB_PATH, host: HOSTING_PROVIDER.trim(), cloudflare: BEHIND_CLOUDFLARE === "1" });
server.listen(Number(PORT), HOST, () => console.log(JSON.stringify({ level: "info", message: `Ready on http://${HOST}:${PORT}` })));
for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => close().then(() => process.exit(0)));
