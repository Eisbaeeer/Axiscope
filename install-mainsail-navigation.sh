#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
CONFIG_DIR="${1:-${HOME}/printer_data/config}"
AXISCOPE_URL="${AXISCOPE_URL:-http://voron.fritz.box:3000}"
SOURCE_FILE="${SCRIPT_DIR}/integrations/mainsail/navi.json"
THEME_DIR="${CONFIG_DIR}/.theme"
TARGET_FILE="${THEME_DIR}/navi.json"

if ! command -v python3 >/dev/null 2>&1; then
    echo "Error: python3 is required." >&2
    exit 1
fi

if [[ ! -f "${SOURCE_FILE}" ]]; then
    echo "Error: navigation template not found: ${SOURCE_FILE}" >&2
    exit 1
fi

mkdir -p "${THEME_DIR}"

if [[ -f "${TARGET_FILE}" ]]; then
    BACKUP_FILE="${TARGET_FILE}.backup.$(date +%Y%m%d-%H%M%S)"
    cp -a "${TARGET_FILE}" "${BACKUP_FILE}"
    echo "Existing navigation backed up to: ${BACKUP_FILE}"
fi

python3 - "${SOURCE_FILE}" "${TARGET_FILE}" "${AXISCOPE_URL}" <<'PY'
import json
import os
import sys

source_file, target_file, axiscope_url = sys.argv[1:4]

with open(source_file, "r", encoding="utf-8") as handle:
    template = json.load(handle)

if not isinstance(template, list) or not template:
    raise SystemExit("Navigation template must be a non-empty JSON array.")

axiscope_entry = next(
    (entry for entry in template
     if isinstance(entry, dict) and entry.get("title") == "Axiscope"),
    None,
)
if axiscope_entry is None:
    raise SystemExit('Navigation template has no entry titled "Axiscope".')

axiscope_entry["href"] = axiscope_url

if os.path.exists(target_file):
    with open(target_file, "r", encoding="utf-8") as handle:
        entries = json.load(handle)
    if not isinstance(entries, list):
        raise SystemExit("Existing navi.json must contain a JSON array; file left unchanged.")
else:
    entries = []

# Replace only the Axiscope entry and preserve all other custom navigation links.
entries = [
    entry for entry in entries
    if not (isinstance(entry, dict) and entry.get("title") == "Axiscope")
]
entries.append(axiscope_entry)

temporary_file = target_file + ".tmp"
with open(temporary_file, "w", encoding="utf-8") as handle:
    json.dump(entries, handle, indent=2, ensure_ascii=False)
    handle.write("\n")

os.replace(temporary_file, target_file)
print(f"Installed Axiscope navigation link: {axiscope_url}")
print(f"File: {target_file}")
PY

echo "Reload Mainsail and enable Axiscope under Settings > Navigation if it is hidden."
