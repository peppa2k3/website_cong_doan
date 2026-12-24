#!/bin/sh
set -eu
: "${MONGO_URI:?Configure the dedicated backup connection string}"
BACKUP_DIR=/backups
RETENTION_DAYS=14
INTERVAL_SECONDS=86400
umask 077
mkdir -p "$BACKUP_DIR"

while true; do
  STAMP=$(date -u +"%Y%m%d_%H%M%S")
  DEST="$BACKUP_DIR/congdoan_$STAMP"
  STAGING=$(mktemp -d "$BACKUP_DIR/.partial.XXXXXX")
  # Copy both volumes, including legacy files. Online DB/file snapshots are
  # not atomic; schedule quiesced backups for a consistent recovery point.
  if mongodump --uri="$MONGO_URI" --db=congdoan_portal --archive="$STAGING/db.archive.gz" --gzip &&
     tar -czf "$STAGING/uploads.tar.gz" -C /source public private &&
     (cd "$STAGING" && sha256sum db.archive.gz uploads.tar.gz > SHA256SUMS) &&
     mv "$STAGING" "$DEST"; then
    echo "[Backup] Complete: $DEST"
    find "$BACKUP_DIR" -maxdepth 1 -name 'congdoan_*' -type d -mtime "+$RETENTION_DAYS" -exec rm -rf {} \;
    [ "${BACKUP_ONCE:-0}" != 1 ] || exit 0
  else
    echo "[Backup] FAILED: $STAMP" >&2
    rm -rf "$STAGING"
    [ "${BACKUP_ONCE:-0}" != 1 ] || exit 1
  fi
  sleep "$INTERVAL_SECONDS"
done
