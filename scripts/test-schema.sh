#!/usr/bin/env bash
set -euo pipefail

for file in schema/postgres/*.sql; do
  echo "Applying $file"
  psql -v ON_ERROR_STOP=1 -f "$file" >/dev/null
done

echo 'PostgreSQL schema migrations passed.'
