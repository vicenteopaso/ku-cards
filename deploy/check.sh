#!/usr/bin/env bash
# Tries to get out of the containers, and looks at how they run. It changes nothing.
#
#   sudo deploy/check.sh
#
# Every line should say ok. "look" is for you to judge. It ends with 1 if one says BAD.
set -uo pipefail

PROJECT=kucards
BRIDGE=br-kucards-out
SECRET=${TUNNEL_CREDENTIALS:-/etc/ku-cards/tunnel.json}
HERE=$(cd "$(dirname "$0")/.." && pwd)
bad=0

ok() { printf 'ok    %s\n' "$1"; }
look() { printf 'look  %s\n' "$1"; }
no() { printf 'BAD   %s\n' "$1"; bad=1; }
is() { if [ "$2" = "$3" ]; then ok "$1"; else no "$1: $2, and not $3"; fi; }

[ "$(id -u)" = 0 ] || { echo 'Run it with sudo.' >&2; exit 1; }
container() { docker ps -q --filter "label=com.docker.compose.project=$PROJECT" --filter "label=com.docker.compose.service=$1"; }
site=$(container site)
tunnel=$(container tunnel)
[ -n "$site" ] || { no 'the site is not running'; exit 1; }

echo '-- how the containers run'
for name in site tunnel; do
  id=${!name}
  [ -n "$id" ] || { no "$name is not running"; continue; }
  get() { docker inspect -f "$1" "$id"; }
  is "$name is healthy" "$(get '{{.State.Health.Status}}')" healthy
  is "$name is not root" "$(get '{{.Config.User}}')" 65532:65532
  is "$name cannot change its own files" "$(get '{{.HostConfig.ReadonlyRootfs}}')" true
  is "$name has no privileges" "$(get '{{.HostConfig.Privileged}} {{.HostConfig.CapDrop}} {{.HostConfig.CapAdd}}')" 'false [ALL] []'
  is "$name opens no port" "$(get '{{range $port, $to := .NetworkSettings.Ports}}{{range $to}}{{.HostPort}} {{end}}{{end}}')" ''
  case $(get '{{range .Mounts}}{{.Source}} {{end}}') in
    *docker.sock*) no "$name can command Docker" ;;
    *) ok "$name cannot command Docker" ;;
  esac
  case $(get '{{.HostConfig.Runtime}}') in
    runsc) ok "$name runs in gVisor" ;;
    *) look "$name shares the kernel of the server. CONTAINER_RUNTIME=runsc uses gVisor, if it is installed" ;;
  esac
done

echo '-- what they can reach'
# Everything that listens on this server, the containers of other projects, and the internet.
targets='1.1.1.1:443 169.254.169.254:80 198.41.192.7:443'
ports=$(ss -Hltn | awk '{ sub(/.*:/, "", $4); print $4 }' | sort -un)
for address in $(ip -4 -o addr show scope global | awk '{ sub(/\/.*/, "", $4); print $4 }'); do
  for port in 22 $ports; do targets+=" $address:$port"; done
done
for other in $(docker ps -q); do
  [ "$other" = "$site" ] || [ "$other" = "$tunnel" ] && continue
  for address in $(docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}} {{end}}' "$other"); do
    for port in $(docker inspect -f '{{range $port, $to := .NetworkSettings.Ports}}{{$port}} {{end}}' "$other" | tr ' ' '\n' | sed -n 's,/tcp,,p'); do
      targets+=" $address:$port"
    done
  done
done
targets=$(printf '%s\n' $targets | sort -u | tr '\n' ' ')

# Prints the targets that answer, and then "done". It first connects to itself, so
# that a test that does not work cannot look like a closed door.
try='const net = require("node:net");
const ask = (target) => new Promise((resolve) => {
  const [host, port] = target.split(":");
  const socket = net.connect({ host, port: Number(port), timeout: 2500 });
  const end = (answer) => { socket.destroy(); resolve(answer); };
  socket.on("connect", () => end(target)).on("timeout", () => end("")).on("error", () => end(""));
});
const self = net.createServer().listen(0, "127.0.0.1", async () => {
  const works = await ask("127.0.0.1:" + self.address().port);
  const all = await Promise.all(process.argv.slice(1).map(ask));
  console.log([...all.filter(Boolean), works ? "done" : "the test does not work"].join(" "));
  process.exit();
});'
count=$(wc -w <<<"$targets")
is "the site reaches none of $count addresses here and outside" \
  "$(docker exec "$site" /nodejs/bin/node -e "$try" $targets 2>&1)" done
image=$(docker inspect -f '{{.Image}}' "$site")
is "a program beside the tunnel reaches none of them either" \
  "$(docker run --rm --network "${PROJECT}_outside" --read-only --cap-drop ALL "$image" -e "$try" $targets 2>&1)" done
is 'the site cannot start a program' \
  "$(docker exec "$site" /bin/sh -c true >/dev/null 2>&1 && echo it can || echo it cannot)" 'it cannot'
iptables -C INPUT -i "$BRIDGE" -j DROP 2>/dev/null && ok 'the firewall rules are set' || no 'run deploy/firewall.sh'
if command -v systemctl >/dev/null; then
  is 'the firewall rules come back after a restart' "$(systemctl is-enabled ku-cards-firewall 2>/dev/null)" enabled
fi

echo '-- secrets'
is 'the key of the tunnel is readable only by the tunnel' "$(stat -c '%a %u' "$SECRET" 2>/dev/null)" '400 65532'
[ ! -e "$HERE/deploy/.env" ] || is 'the settings are readable only by their owner' "$(stat -c %a "$HERE/deploy/.env")" 600
found=$(find /root /home /etc /usr/local/etc -name cert.pem -path '*cloudflared*' 2>/dev/null)
is 'the key of the Cloudflare account is not on this server' "$found" ''

echo '-- the public address'
url=https://$(sed -n 's/^SITE_DOMAIN=//p' "$HERE/deploy/.env" 2>/dev/null)
page=$(mktemp)
answer=$(curl -s -m 15 -D - -o "$page" "$url/" | tr -d '\r')
case $(head -1 <<<"$answer") in
  *' 200'*)
    # Cloudflare can add cookies and scripts of its own. The cookie policy says that there are none.
    grep -qi '^set-cookie:' <<<"$answer" && no 'something adds a cookie. See the settings in deploy/README.md' || ok 'no cookie is added'
    own=$(docker exec "$site" /nodejs/bin/node -e 'fetch("http://127.0.0.1:3000/").then((r) => r.text()).then((t) => process.stdout.write(t))' | sha256sum)
    is 'the page arrives as it was sent' "$(sha256sum <"$page")" "$own"
    ;;
  *' 302'*) look "$url asks to sign in first, which is right until the site opens" ;;
  *) look "$url does not answer yet: $(head -1 <<<"$answer")" ;;
esac
rm -f "$page"

echo '-- the server'
open=$(ss -Hltn | awk '{ print $4 }' | grep -vE '^(127\.|\[::1\]|\[::ffff:127\.)' | sort -u | tr '\n' ' ')
[ -z "$open" ] && ok 'nothing listens to the outside' || look "these listen to the outside, unless a firewall stops them: $open"
if sshd=$(sshd -T 2>/dev/null); then
  grep -q '^passwordauthentication no' <<<"$sshd" && ok 'SSH takes no passwords' || look 'SSH takes passwords. Keys only is safer'
  grep -q '^permitrootlogin no' <<<"$sshd" && ok 'root cannot use SSH' || look 'root can use SSH'
fi
[ ! -e /var/run/reboot-required ] || look 'an update waits for a restart'

exit $bad
