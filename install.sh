#!/usr/bin/env bash
# Install this checkout on a remote Linux host. The remote directory must be new.
set -euo pipefail
if [[ $# -lt 1 || $# -gt 2 || ! $1 =~ ^[a-zA-Z0-9_][a-zA-Z0-9_.@-]*$ ]]; then
  echo 'Usage: bash install.sh user@server [ssh-port]' >&2
  exit 2
fi
target=$1
port=${2:-22}
[[ $port =~ ^[0-9]{1,5}$ ]] && (( 10#$port >= 1 && 10#$port <= 65535 )) || exit 2
cd -- "$(dirname -- "$0")"
ssh_cmd=(ssh -p "$port" -o ConnectTimeout=10 -o StrictHostKeyChecking=ask "$target")
"${ssh_cmd[@]}" 'set -eu
  docker compose version
  docker info >/dev/null
  if test -e /opt/tideline || test -L /opt/tideline; then
    echo "Existing /opt/tideline left untouched. Follow the README for updates." >&2
    exit 1
  fi
  if test -n "$(docker ps -aq --filter label=com.docker.compose.project=tideline)"; then
    echo "A Compose project named tideline already exists." >&2
    exit 1
  fi'
COPYFILE_DISABLE=1 tar -czf - .dockerignore .env.example compose.yaml Dockerfile public tests LICENSE.md bank.mjs answers.mjs game.mjs server.mjs README.md package.json |
  "${ssh_cmd[@]}" 'set -eu
    umask 022
    mkdir /opt/tideline
    cd /opt/tideline
    tar -xzf -
    docker compose config --quiet
    docker compose up --build --wait --wait-timeout 120
    docker compose exec -T tideline node -e "fetch(\"http://127.0.0.1:3187/healthz\").then(async r=>{console.log(await r.text());if(!r.ok)process.exit(1)})"'
echo 'Ready on the remote host at http://127.0.0.1:3187. Add the HTTPS route separately.'
