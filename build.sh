#!/usr/bin/env bash
# Exit immediately on error
set -o errexit

echo "=== 1. Building React Frontend ==="
cd frontend
npm install
npm run build
cd ..

echo "=== 2. Installing Backend Python Dependencies ==="
pip install --upgrade pip
pip install -r requirements.txt

echo "=== 3. Build Completed Successfully ==="
