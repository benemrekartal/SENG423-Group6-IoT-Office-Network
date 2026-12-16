#!/bin/sh
# Copies the publishable files from the local working project into this repository.
# The working project is only read, never changed.
# Usage: sh sync_from_workspace.sh [path-to-G6_Office_Network_IoT]
# (default: ../G6_Office_Network_IoT)
set -e
REPO="$(cd "$(dirname "$0")" && pwd)"
SRC="${1:-$REPO/../G6_Office_Network_IoT}"
[ -f "$SRC/tools/spec.js" ] || { echo "Working project not found at $SRC"; exit 1; }
rsync -a --prune-empty-dirs \
  --exclude='.git/' --exclude='.DS_Store' --exclude='~$*' --exclude='*.zip' \
  --exclude='/README.md' \
  --exclude='/FINAL_DELIVERY/' \
  --exclude='/tools/node_modules/' \
  --exclude='/09_Presentation/_backup_*/' \
  --exclude='/01_PacketTracer/_superseded/' \
  --exclude='*.docx.html' --exclude='/08_Report/*.html' \
  "$SRC/" "$REPO/"
# Remove a machine-specific local path (the variable is unused by the generator).
sed -i '' 's#^const SKILL = ".*";#const SKILL = process.env.PPTX_SKILL_DIR || ""; // local path removed for publication (unused)#' "$REPO/tools/gen_pptx.js"
echo "Synced from $SRC"
