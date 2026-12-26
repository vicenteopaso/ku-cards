#!/usr/bin/env bash
# A copy of the list, encrypted before it touches the disk of the server.
#
#   sudo deploy/backup.sh
#
# The server has only the public half of the key, so nobody who breaks into it can
# read an old copy. Copies older than 30 days are deleted.
set -euo pipefail
umask 077

KEY=/etc/ku-cards/backup.pub # made by age-keygen on your own computer
TO=${BACKUP_FOLDER:-/var/backups/ku-cards}

site=$(docker ps -q --filter label=com.docker.compose.project=kucards --filter label=com.docker.compose.service=site)
[ -n "$site" ] || { echo 'The site is not running.' >&2; exit 1; }

mkdir -p "$TO"
file=$TO/$(date +%F).db.age
trap 'rm -f "$file.part"' EXIT
docker exec "$site" /nodejs/bin/node server/cli.mjs backup | age -R "$KEY" >"$file.part"
mv "$file.part" "$file"
find "$TO" -name '*.db.age' -mtime +30 -delete
echo "Copied to $file"
