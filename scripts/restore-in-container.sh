#!/bin/sh
set -eu
: "${MONGO_ROOT_USER:?Missing recovery DB username}"
: "${MONGO_ROOT_PASSWORD:?Missing recovery DB password}"
cd /backup
# Reject unexpected checksum paths, then check both exact artifacts.
awk 'NF != 2 || length($1) != 64 || $1 !~ /^[0-9a-f]+$/ {exit 1}
$2 == "db.archive.gz" {db++}
$2 == "uploads.tar.gz" {uploads++}
$2 != "db.archive.gz" && $2 != "uploads.tar.gz" {exit 1}
END {if (NR != 2 || db != 1 || uploads != 1) exit 1}' SHA256SUMS
sha256sum --strict -c SHA256SUMS
# Backups contain only regular files and directories under these two roots.
# GNU tar also rejects absolute and parent-traversal names during extraction.
tar -tzf uploads.tar.gz >/tmp/restore-paths
awk '
  $0 !~ /^(public|private)(\/|$)/ || $0 ~ /(^|\/)\.\.(\/|$)/ {exit 1}
  $0 ~ /^public\/?$/ {public=1}
  $0 ~ /^private\/?$/ {private=1}
  END {if (!public || !private) exit 1}' /tmp/restore-paths
tar -tvzf uploads.tar.gz >/tmp/restore-types
awk 'substr($0,1,1) != "-" && substr($0,1,1) != "d" {exit 1}' /tmp/restore-types
[ -z "$(find /target/public /target/private -mindepth 1 -print -quit)" ] ||
  { echo "Upload target is not empty." >&2; exit 1; }
mongo() {
  mongosh --quiet --host mongo --username "$MONGO_ROOT_USER" --password "$MONGO_ROOT_PASSWORD" --authenticationDatabase admin "$@"
}
# Wait for the final authenticated mongod, connected over the private network.
attempt=0
until mongo --eval 'db.adminCommand({ping:1}).ok' >/dev/null 2>&1; do
  attempt=$((attempt + 1))
  [ "$attempt" -lt 90 ] || { echo "Recovery DB not ready." >&2; exit 1; }
  sleep 2
done
# Mongo init creates users, not application collections.
mongo --eval 'if (db.getSiblingDB("congdoan_portal").getCollectionNames().length) quit(1)' >/dev/null
mongorestore --host mongo --username "$MONGO_ROOT_USER" --password "$MONGO_ROOT_PASSWORD" \
  --authenticationDatabase admin --archive=/backup/db.archive.gz --gzip \
  --nsInclude='congdoan_portal.*' --stopOnError
tar -xzf uploads.tar.gz -C /target --no-same-owner --no-same-permissions
echo "Database and both upload volumes restored."
