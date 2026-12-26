# The site on a server

The machine opens no port. A small program connects out to Cloudflare, and visitors only ever reach Cloudflare ([ADR-0010](../docs/adr/0010-a-small-server-behind-a-tunnel.md)). The commands are for a Linux server with Docker 28 or later, `iptables` and `age`.

To try it on your own computer: `node server/main.mjs`, and open http://localhost:3000. The list is then in `data/printed.db`.

## On your own computer, once

`cloudflared tunnel login` saves a key that can change the whole Cloudflare account, `cert.pem`. That is why this part is not done on the server.

```bash
cloudflared tunnel login
cloudflared tunnel create ku-cards                   # says the ID, and writes <ID>.json
cloudflared tunnel route dns ku-cards example.com    # your domain, already at Cloudflare
age-keygen -o ku-cards-backup.key                    # says the public key: age1…
```

Keep `ku-cards-backup.key` in your password manager. Without it no backup can be read, and it must never be on the server.

## In Cloudflare's dashboard, once

- **SSL/TLS → Edge Certificates:** Always Use HTTPS on, minimum TLS 1.2
- **Off, because they add scripts or cookies to the pages:** Email Address Obfuscation, Rocket Loader, Bot Fight Mode, JavaScript detections, and the automatic setup of Web Analytics
- **Security rules → Rate limiting:** block an address that sends many requests to `/api/printed`. The site has its own limit too
- **Zero Trust → Access:** protect the domain so that only your address can open it. Take this away on the day the site opens
- **Your profile:** two-factor sign-in. Whoever has the account has the domain

## On the server, once

```bash
sudo git clone https://github.com/vicenteopaso/ku-cards.git /opt/ku-cards   # or a deploy key that can only read
cd /opt/ku-cards
sudo cp deploy/env.example deploy/.env && sudo chmod 600 deploy/.env && sudo nano deploy/.env

# Bring <ID>.json over, and leave it readable by the tunnel alone
sudo mkdir -p /etc/ku-cards
sudo install -o 65532 -g 65532 -m 400 <ID>.json /etc/ku-cards/tunnel.json && shred -u <ID>.json
echo 'age1…' | sudo tee /etc/ku-cards/backup.pub

# What the tunnel may reach. This comes before the first start
sudo install -m 755 deploy/firewall.sh /usr/local/sbin/ku-cards-firewall
sudo cp deploy/ku-cards-firewall.service /etc/systemd/system/
sudo systemctl enable --now ku-cards-firewall

sudo docker compose -f deploy/compose.yaml up -d --build
sudo deploy/check.sh
```

`check.sh` tries to get out of the containers: to every open port of the server, to its other containers and to the internet. Do not open the site to the public while a line says `BAD`.

If gVisor is installed, set `CONTAINER_RUNTIME=runsc` in `deploy/.env`. Both containers then talk to gVisor's kernel instead of the server's.

## The list

```bash
site() { sudo docker exec kucards-site-1 /nodejs/bin/node server/cli.mjs "$@"; }
site export > list.csv
site remove someone@example.com
```

## Backups

Once a day, encrypted before they touch the disk. This is a line for `sudo crontab -e`:

```cron
37 4 * * * /opt/ku-cards/deploy/backup.sh
```

They are in `/var/backups/ku-cards`, for 30 days. A backup that is only on the same disk does not help, so copy that folder to another place too. To restore one, decrypt it on your own computer, bring it over, and:

```bash
sudo docker compose -f deploy/compose.yaml stop site
sudo install -o 65532 -g 65532 -m 600 printed.db "$(sudo docker volume inspect -f '{{.Mountpoint}}' kucards_list)/printed.db"
sudo docker compose -f deploy/compose.yaml start site && shred -u printed.db
```

A backup keeps people who have been deleted since. Delete them again after restoring.

## A new version

```bash
cd /opt/ku-cards && sudo git pull
sudo install -m 755 deploy/firewall.sh /usr/local/sbin/ku-cards-firewall && sudo systemctl restart ku-cards-firewall
sudo docker compose -f deploy/compose.yaml up -d --build && sudo deploy/check.sh
```

Nothing updates itself. Dependabot opens a pull request when Node, cloudflared or a base image has a new version. Install security updates within a few days.

## If you think that somebody got in

1. `sudo docker compose -f deploy/compose.yaml stop`. The site is offline at once.
2. `cloudflared tunnel delete ku-cards` on your own computer. The key on the server is then worth nothing.
3. Keep the logs: `sudo docker logs kucards-site-1`, and the same for `kucards-tunnel-1`.
4. If the list may have been read, the Spanish data protection authority has to be told within 72 hours, unless there is no risk for the people on it.

## When the list ends

On 31 December 2027 at the latest, delete the volume `kucards_list`, the backups and every export. Nothing does this for you.
