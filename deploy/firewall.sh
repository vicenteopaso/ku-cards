#!/bin/sh
# What the tunnel's container may reach: Cloudflare's tunnel service and its name
# servers. Not this server, not its other containers, not the rest of the internet.
#
#   sudo deploy/firewall.sh          set the rules. Running it again changes nothing
#   sudo deploy/firewall.sh remove   take them away
#
# The addresses are those of region1 and region2.v2.argotunnel.com:
# https://developers.cloudflare.com/tunnel/configuration/
set -eu

BRIDGE=br-kucards-out # the name of the network "outside" in compose.yaml
CHAIN=KUCARDS-OUT

clear() {
  for ipt in iptables ip6tables; do
    while $ipt -w -D INPUT -i "$BRIDGE" -j DROP 2>/dev/null; do :; done
    while $ipt -w -D DOCKER-USER -i "$BRIDGE" -j "$CHAIN" 2>/dev/null; do :; done
    $ipt -w -F "$CHAIN" 2>/dev/null || true
    $ipt -w -X "$CHAIN" 2>/dev/null || true
  done
}

[ "$(id -u)" = 0 ] || { echo 'Run it with sudo.' >&2; exit 1; }
clear
[ "${1:-}" != remove ] || exit 0

for ipt in iptables ip6tables; do
  # Docker keeps this chain and never writes in it. It may not have started yet.
  $ipt -w -N DOCKER-USER 2>/dev/null || true
  $ipt -w -N "$CHAIN"
  if [ $ipt = iptables ]; then
    for net in 198.41.192.0/24 198.41.200.0/24; do
      for protocol in udp tcp; do
        $ipt -w -A "$CHAIN" -d "$net" -p "$protocol" --dport 7844 -j RETURN
      done
    done
    for server in 1.1.1.1 1.0.0.1; do
      for protocol in udp tcp; do
        $ipt -w -A "$CHAIN" -d "$server" -p "$protocol" --dport 53 -j RETURN
      done
    done
  fi
  $ipt -w -A "$CHAIN" -j REJECT
  $ipt -w -I DOCKER-USER 1 -i "$BRIDGE" -j "$CHAIN"
  $ipt -w -I INPUT 1 -i "$BRIDGE" -j DROP
done
