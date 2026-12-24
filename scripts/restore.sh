#!/bin/sh
# Restore into a NEW isolated Compose project, not an existing deployment.
set -eu
if [ "$#" -ne 3 ]; then
  echo "Usage: $0 <backup-directory> <new-project-starting-with-restore-> <staging-env-file>" >&2
  exit 2
fi
project=$2
case "$project" in
  restore-?*) ;;
  *) echo "Use a new project name beginning with restore-." >&2; exit 2 ;;
esac
case "$project" in
  *[!a-z0-9_-]*) echo "Invalid Compose project name." >&2; exit 2 ;;
esac
RESTORE_BACKUP_DIR=$(cd "$1" && pwd -P)
export RESTORE_BACKUP_DIR
env_file=$(cd "$(dirname "$3")" && pwd -P)/$(basename "$3")
[ -f "$env_file" ] || { echo "Missing staging env file." >&2; exit 2; }
repo=$(cd "$(dirname "$0")/.." && pwd -P)
compose() { docker compose --env-file "$env_file" -f "$repo/docker-compose.restore.yml" -p "$project" "$@"; }
for file in db.archive.gz uploads.tar.gz SHA256SUMS; do
  [ -f "$RESTORE_BACKUP_DIR/$file" ] || { echo "Missing backup file: $file" >&2; exit 2; }
done
# Refuse reuse, even when a previous run left only volumes/networks.
existing_containers=$(docker ps -aq --filter "label=com.docker.compose.project=$project")
existing_volumes=$(docker volume ls -q --filter "label=com.docker.compose.project=$project")
existing_networks=$(docker network ls -q --filter "label=com.docker.compose.project=$project")
if [ -n "$existing_containers$existing_volumes$existing_networks" ]; then
  echo "Project already exists. Refusing to change it. Choose a new project name." >&2
  exit 1
fi
# Also refuse an unlabelled volume with the same generated name.
for volume in mongo_data backend_uploads backend_private_uploads; do
  if docker volume inspect "${project}_$volume" >/dev/null 2>&1; then
    echo "Target volume already exists; refusing restore." >&2
    exit 1
  fi
done
if docker network inspect "${project}_congdoan-net" >/dev/null 2>&1; then
  echo "Target network already exists; refusing restore." >&2
  exit 1
fi
compose config --quiet
compose up -d mongo
if ! compose --profile recovery run --rm --no-deps restore; then
  echo "Restore FAILED. The isolated project is left intact for investigation; do not use it." >&2
  exit 1
fi
echo "Restore complete in isolated project: $project"
echo "Inspect recovered data and attachments before planning any live migration."
