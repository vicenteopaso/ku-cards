# ADR-0010: Run the site from here, behind a Cloudflare Tunnel

**Status:** Proposed

## Context

[ADR-0009](./0009-keep-the-site-here.md) said that the site is not deployed from here. It now needs a place to run and something that takes the entries of the list. The owner has a server, where other work runs, and its security comes first.

## Decision

- `server/` shows `site/` and keeps the list in one SQLite file. It uses only what comes with Node, so there is still no new dependency. It needs Node 22.13 or later.
- `deploy/` runs it in a locked container. A second one, `cloudflared`, connects out to Cloudflare, so the machine opens no port. The site has no route out, and a firewall rule lets the tunnel reach only Cloudflare.
- The tunnel is set up by a file here and not in Cloudflare's dashboard. The key of the account never goes to the machine.
- The setup is the same as that of 171 Seconds, with other names. Each site has its own tunnel, key, network and list, so one cannot reach the other.

## Alternatives

- **Ports 80 and 443 open, with a web server in front.** The usual way, and it exposes the machine.
- **A free host for static pages.** It would need another company for the list.
- **A database server.** It has a port and a password to attack. A file has neither.

## Consequences

- Cloudflare decrypts every visit, so it can see what is sent with the form. The privacy policy names it.
- Updates are the owner's to install. Dependabot proposes them.
- The connection to Cloudflare has not been tried yet. The rest was run with real containers, with and without gVisor.
