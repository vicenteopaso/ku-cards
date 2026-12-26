# SPEC-0005: The server and its list

| Field | Value |
| --- | --- |
| Status | draft: built and tested, waiting for the owner's review |
| Owner | @vicenteopaso |
| Created | 2026-12-26 |
| Related | SPEC-0004, ADR-0010 |

## 1. Problem

The site had nowhere to run and nothing that takes the entries of the list for a printed deck. The owner wants it on his own server, where other work runs, so a fault in the site must stay in the site.

## 2. Goals and non-goals

**Goals:** a small server that shows the site and keeps the list; no open port on the machine; a site that can reach nothing if somebody takes it over; one command that checks this.

**Not goals:** the security of the rest of the machine, selling anything, sending email, speed.

## 3. Requirements

- REQ-0005-01: The server MUST keep an email once, with its language and the time and version of the consent. A known address and a robot MUST get the same answer as a new address.
- REQ-0005-02: The server MUST check every entry itself and refuse other methods, other types than JSON and bodies of more than 4 KB.
- REQ-0005-03: A visitor MUST NOT send more than ten attempts in ten minutes. The address is the one that Cloudflare gives, a home network with IPv6 counts as one, and the count is only in memory, for twenty minutes at most.
- REQ-0005-04: The server MUST give only the files of the site. No inline script may run unless it is in the page as it was written.
- REQ-0005-05: No log may hold an email or a network address.
- REQ-0005-06: The owner MUST be able to export the list, delete a person and copy the database. What is deleted MUST be overwritten, and the list MUST stop at 32 MB.
- REQ-0005-07: The setup MUST NOT open a port of the machine. The containers MUST run without root or privileges, the site MUST have no route out, the tunnel MUST reach only Cloudflare, images MUST be pinned, and a backup MUST be encrypted before it is written.
- REQ-0005-08: The privacy policy MUST name Cloudflare, the safeguard and the count of attempts, in both languages.

## 4. How each one is checked

| Requirement | Test |
| --- | --- |
| REQ-0005-01 | server: keeps an entry once, and says the same to a known address and to a robot |
| REQ-0005-02 | server: refuses what the form would not send |
| REQ-0005-03 | server: counts attempts by the address that Cloudflare gives, in memory, and by home network with IPv6 |
| REQ-0005-04 | server: gives only the files of the site, and lets only their own scripts run |
| REQ-0005-05 | server: never logs what somebody typed or where they are |
| REQ-0005-06 | server: the list can be exported, copied and cut, and it cannot fill the disk |
| REQ-0005-07 | server: the containers open no port, have no privileges, and the site has no way out |
| REQ-0005-08 | server: the privacy policy names Cloudflare and the count of attempts, in both languages |

The test of REQ-0005-07 reads the files. On the machine itself, `deploy/check.sh` tries to get out of the containers.

## 5. Cross-cutting concerns

- **Accessibility:** nothing on the pages changes but the privacy policy.
- **Security:** `style-src` allows inline styles, because the pages use them. Scripts are allowed by their hash.
- **Privacy:** Cloudflare sees each visit and what is sent. Its features that add cookies or scripts stay off, because the cookie policy says that there are none.

## 6. Open questions

- The name and country of the host. The server does not start without them.
