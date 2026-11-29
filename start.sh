#!/usr/bin/env bash
# Exit immediately on error
set -o errexit

PORT=${PORT:-10000}
echo "Starting GapFinder AI on port $PORT..."
exec python -m uvicorn backend.app.main:app --host 0.0.0.0 --port "$PORT"
