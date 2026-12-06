#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

PORT="${NORTH_PORT:-8765}"
URL="http://127.0.0.1:${PORT}"

PY=""
for candidate in python3 python py; do
  if command -v "$candidate" >/dev/null 2>&1; then PY="$candidate"; break; fi
done

if [ -z "$PY" ]; then
  echo "Python 3 was not found on this computer." >&2
  echo "Install it from https://www.python.org/downloads/ and run this script again," >&2
  echo "or see the \"Run it\" section of README.md for other options." >&2
  exit 1
fi

# Open a browser once the server is actually accepting connections.
(
  for _ in $(seq 1 40); do
    if curl -sf -o /dev/null "$URL" 2>/dev/null; then break; fi
    sleep 0.25
  done
  if command -v open >/dev/null 2>&1; then open "$URL"
  elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$URL"
  fi
) >/dev/null 2>&1 &

printf 'NORTH is running at %s\nPress Ctrl+C to stop.\n' "$URL"
exec "$PY" -m http.server "$PORT" --bind 127.0.0.1
