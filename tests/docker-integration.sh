#!/bin/sh
# Local CI-only credentials, generated anew every run. Never contact an external AI provider.
set -eu
project=pdf360-integration
TOKEN="$(node -e 'process.stdout.write(require("node:crypto").randomBytes(32).toString("hex"))')"
export ADMIN_TOKEN_SHA256="$(printf '%s' "$TOKEN" | sha256sum | cut -d' ' -f1)"
tmp="$(mktemp -d)"
cat > "$tmp/ports.yaml" <<'YAML'
services:
  pdf360:
    ports:
      - "127.0.0.1:8081:80"
YAML
# The base frontend image has already been built by CI.
docker tag pdf360:ci pdf360:local
dc() { docker compose -p "$project" -f compose.coolify.yaml -f "$tmp/ports.yaml" "$@"; }
cleanup(){ dc down -v --remove-orphans || true; rm -rf "$tmp"; }
trap cleanup EXIT
dc build pdf360-ai
dc up -d --no-build
base=http://127.0.0.1:8081
for i in $(seq 1 60); do
  if curl -fsS "$base/api/ai/status" > "$tmp/status"; then break; fi
  sleep 1
done
node -e 'if(JSON.parse(require("fs").readFileSync(process.argv[1])).enabled!==false)process.exit(1)' "$tmp/status"
auth="Authorization: Bearer $TOKEN"
test "$(curl -s -o /dev/null -w '%{http_code}' "$base/api/admin/settings")" = 401
curl -fsS -H "$auth" "$base/api/admin/settings" > "$tmp/settings"
node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1]));if(d.settings.aiEnabled!==false)process.exit(1)' "$tmp/settings"
# Keep AI disabled throughout this integration test.
curl -fsS -X PUT -H "$auth" -H 'Content-Type: application/json' --data '{"aiEnabled":false,"maxPromptChars":12000,"maxConcurrent":1}' "$base/api/admin/settings" > "$tmp/settings"
test "$(curl -s -o /dev/null -w '%{http_code}' -H 'Authorization: Bearer synthetic-test-key' -H 'Content-Type: application/json' --data '{"model":"test","prompt":"synthetic"}' "$base/api/ai/analyze")" = 403
dc restart pdf360-ai
for i in $(seq 1 30); do
  if curl -fsS -H "$auth" "$base/api/admin/settings" > "$tmp/settings"; then break; fi
  sleep 1
done
node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1]));if(d.settings.maxPromptChars!==12000||d.settings.maxConcurrent!==1||d.settings.aiEnabled!==false)process.exit(1)' "$tmp/settings"
echo 'Docker integration passed: proxy, admin authentication, disabled AI and persistence after restart.'
