#!/bin/sh
# Integration drill: only synthetic data, random disposable projects.
set -eu
cd "$(dirname "$0")/.."
work=$(mktemp -d)
suffix=$(date +%s)-$$
source=backup-test-$suffix
target=restore-test-$suffix
bad=restore-bad-$suffix
envfile=$work/env
mkdir -p "$work/backups"
export RESTORE_BACKUP_DIR=$work/backups
cat >"$envfile" <<'EOF'
MONGO_ROOT_USER=test_root
MONGO_ROOT_PASSWORD=dummyroot1
MONGO_APP_USER=test_app
MONGO_APP_PASSWORD=dummyapp1
MONGO_BACKUP_USER=test_backup
MONGO_BACKUP_PASSWORD=dummybackup1
EOF
compose() { project=$1; shift; docker compose --env-file "$envfile" -f docker-compose.restore.yml -p "$project" "$@"; }
cleanup() {
  for project in "$source" "$target" "$bad"; do
    compose "$project" --profile recovery down -v >/dev/null 2>&1 || :
  done
  # Backup directory entries are root-owned; clean them only in this fixture.
  docker run --rm -v "$work:/fixture" mongo:7.0 sh -c 'rm -rf /fixture/backups' >/dev/null 2>&1 || :
  rm -rf "$work" || :
}
trap cleanup EXIT
compose "$source" --profile recovery create restore
compose "$source" up -d mongo
source_mongo() {
  compose "$source" exec -T mongo mongosh --quiet --username test_root --password dummyroot1 --authenticationDatabase admin "$@"
}
attempt=0
until source_mongo --eval 'db.getSiblingDB("congdoan_portal").runCommand({connectionStatus:1}).ok' >/dev/null 2>&1; do
  attempt=$((attempt + 1))
  [ "$attempt" -lt 90 ] || exit 1
  sleep 2
done
# Wait for actual network readiness rather than temporary init mongod.
attempt=0
until docker run --rm --network "${source}_congdoan-net" mongo:7.0 mongosh --quiet --host mongo --username test_app --password dummyapp1 --authenticationDatabase congdoan_portal --eval 'db.adminCommand({ping:1}).ok' >/dev/null 2>&1; do
  attempt=$((attempt + 1))
  [ "$attempt" -lt 90 ] || exit 1
  sleep 2
done
source_mongo --eval 'db.getSiblingDB("congdoan_portal").fixture.insertOne({_id:"test", value:"dummy-recovery"})'
docker run --rm -v "${source}_backend_uploads:/public" -v "${source}_backend_private_uploads:/private" mongo:7.0 sh -ec '
  mkdir -p /public/documents /private/documents
  printf legacy >/public/documents/legacy.txt
  printf private >/private/documents/private.txt'
docker run --rm --network "${source}_congdoan-net" \
  -e MONGO_URI='mongodb://test_backup:dummybackup1@mongo:27017/congdoan_portal?authSource=congdoan_portal' \
  -e BACKUP_ONCE=1 -v "$work/backups:/backups" \
  -v "${source}_backend_uploads:/source/public:ro" \
  -v "${source}_backend_private_uploads:/source/private:ro" \
  -v "$PWD/scripts/backup.sh:/backup.sh:ro" mongo:7.0 sh /backup.sh
# Root-owned backups are intentionally private. Give the CI user access to its dummy fixture.
docker run --rm -v "$work/backups:/backups" mongo:7.0 chown -R "$(id -u):$(id -g)" /backups
backup=$(find "$work/backups" -maxdepth 1 -type d -name 'congdoan_*' | head -n 1)
[ -n "$backup" ]
sh scripts/restore.sh "$backup" "$target" "$envfile"
compose "$target" exec -T mongo mongosh --quiet --username test_app --password dummyapp1 --authenticationDatabase congdoan_portal \
  --eval 'const row=db.getSiblingDB("congdoan_portal").fixture.findOne({_id:"test"}); if(row?.value!=="dummy-recovery") quit(1)'
docker run --rm -v "${target}_backend_uploads:/public:ro" -v "${target}_backend_private_uploads:/private:ro" mongo:7.0 sh -ec '
  test "$(cat /public/documents/legacy.txt)" = legacy
  test "$(cat /private/documents/private.txt)" = private'
if sh scripts/restore.sh "$backup" "$target" "$envfile"; then
  echo "ERROR: existing recovery project was accepted" >&2; exit 1
fi
printf corrupt >>"$backup/uploads.tar.gz"
if sh scripts/restore.sh "$backup" "$bad" "$envfile"; then
  echo "ERROR: damaged backup passed validation" >&2; exit 1
fi
echo "PASS: authenticated database, public/private files, existing-project refusal, corrupted backup refusal."
