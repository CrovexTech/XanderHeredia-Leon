#!/bin/bash
set -e

cd "$(dirname "$0")"

echo ""
echo "Starting Xander Heredia website..."
echo "Open: http://localhost:8080"
echo ""

exec python3 server.py
