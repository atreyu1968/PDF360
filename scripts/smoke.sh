#!/bin/sh
set -eu
base="${1:-http://127.0.0.1:8080}"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
for route in /es/ /es/studio/ /es/scan/ /es/ai/ /es/admin/ /es/import/ /es/drive/ /es/drive-editor/ /es/addons/ /es/addons/privacy/ /es/tools/ /es/tools/merge-pdf/ /es/tools/split-pdf/ /es/tools/compress-pdf/ /es/workflow/ /favicon.svg /manifest.webmanifest /pdf360-192.png /pdf360-512.png /LICENSE.txt; do
  curl -fsS --max-time 30 "$base$route" -o "$tmp/response"
  test -s "$tmp/response"
  printf 'OK %s\n' "$route"
done
curl -fsS "$base/es/" -o "$tmp/home"
grep -q 'PDF360' "$tmp/home"
grep -q 'Tus PDF, en un solo lugar' "$tmp/home"
curl -fsSI "$base/es/" > "$tmp/headers"
grep -qi '^Cross-Origin-Opener-Policy: same-origin' "$tmp/headers"
grep -qi '^Cross-Origin-Embedder-Policy: require-corp' "$tmp/headers"
curl -fsSI "$base/pdf360-source.tar.gz" >/dev/null
# Validate actual binary packages rather than trusting an HTTP 200 fallback.
mkdir "$tmp/addons"
for f in pdf360-chrome-edge.zip pdf360-google-drive.zip SHA256SUMS; do
  curl -fsS "$base/addons/$f" -o "$tmp/addons/$f"
done
(cd "$tmp/addons" && sha256sum -c SHA256SUMS && unzip -t pdf360-chrome-edge.zip && unzip -t pdf360-google-drive.zip)
curl -fsS "$base/es/addons/" -o "$tmp/addons-page"
grep -q 'Tu espacio documental, conectado' "$tmp/addons-page"
echo 'HTTP smoke checks passed; this does not certify PDF processing.'
