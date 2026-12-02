#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Exercise the committed snapshot with the server's restrictive execution conditions.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${TMPDIR:?Set TMPDIR to your scratch directory}"
image="${NODE_IMAGE:-node:22}"
if docker info >/dev/null 2>&1; then docker_cmd=(docker); else docker_cmd=(sudo -n docker); fi
if [[ -n "$(git diff --name-only HEAD -- game screenshots vendor main.ts)" ]]; then
  printf 'Commit game assets before exercising the committed snapshot.\n' >&2
  exit 1
fi
sandbox="$(mktemp -d "$TMPDIR/dew-sandbox.XXXXXX")"
mkdir -p "$sandbox/bot" "$sandbox/first" "$sandbox/second"
git archive HEAD | tar -x -C "$sandbox/bot"
chmod -R a+rX "$sandbox/bot"
chmod 777 "$sandbox/first" "$sandbox/second"
for pass in first second; do
  timeout 20s "${docker_cmd[@]}" run --rm \
    --network none --read-only --user 65534:65534 \
    --memory 512m --memory-swap 512m --cpus 1 --pids-limit 64 \
    --workdir / \
    --mount "type=bind,src=$sandbox/bot,dst=/bot,readonly" \
    --mount "type=bind,src=$sandbox/$pass,dst=/output" \
    --entrypoint /usr/bin/env "$image" \
    -i PATH=/usr/local/bin:/usr/bin:/bin MAKEFUN_OUTPUT_DIR=/output \
    /usr/bin/timeout 10s /usr/local/bin/node /bot/main.ts
  node tests/artifact.test.mjs "$sandbox/$pass"
done
python3 - "$sandbox" <<'PY'
import hashlib,json,pathlib,sys
root=pathlib.Path(sys.argv[1])
def manifest(folder):
    return {str(p.relative_to(folder)):hashlib.sha256(p.read_bytes()).hexdigest()
            for p in folder.rglob('*') if p.is_file()}
a,b=manifest(root/'first'),manifest(root/'second')
assert a==b, 'Output differs between executions'
print(json.dumps({'result':'PASS','runs':2,'same_bytes':True,'files':len(a),
                  'uid':65534,'memory_mb':512,'network':'none','cwd':'/',
                  'repository':'read-only /bot','write_target':'/output','wall_limit_seconds':10,
                  'evidence_dir':str(root)}))
PY
