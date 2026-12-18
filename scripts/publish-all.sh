#!/usr/bin/env bash
# 发布 registry/* 下所有尚未发布的包（跳过已在 npm 上存在的版本）。
# 用法：npm login 后，在仓库根目录执行 bash scripts/publish-all.sh
# 遇到 npm 429（新包发布限流）会等待后重试。
set -u
cd "$(dirname "$0")/.." || exit 1
ROOT=$PWD
MAX_ROUNDS=${MAX_ROUNDS:-12}
# 可选：显式指定 npm 配置文件（例如 CI 里的临时 npmrc）
NPM_FLAGS=()
if [ -n "${NPM_USERCONFIG_FILE:-}" ]; then NPM_FLAGS+=(--userconfig "$NPM_USERCONFIG_FILE"); fi
WAIT_ON_429=${WAIT_ON_429:-300}

for round in $(seq 1 "$MAX_ROUNDS"); do
  pending=0
  failed=0
  for d in registry/*/; do
    [ -f "$d/package.json" ] || continue
    name=$(node -e "console.log(require('./$d/package.json').name)")
    ver=$(node -e "console.log(require('./$d/package.json').version)")
    if npm view "${NPM_FLAGS[@]}" "$name@$ver" version >/dev/null 2>&1; then
      continue
    fi
    pending=$((pending+1))
    out=$(cd "$d" && npm publish "${NPM_FLAGS[@]}" --access public --ignore-scripts 2>&1)
    if [ $? -eq 0 ]; then
      echo "OK   $name@$ver"
    else
      failed=$((failed+1))
      echo "FAIL $name@$ver :: $(echo "$out" | tail -2 | tr '\n' ' ' | cut -c1-200)"
      if echo "$out" | grep -q "E429"; then
        echo "rate limited; waiting ${WAIT_ON_429}s ..."
        sleep "$WAIT_ON_429"
        break
      fi
    fi
  done
  if [ "$pending" -eq 0 ]; then
    echo "ALL PUBLISHED"
    exit 0
  fi
  if [ "$failed" -gt 0 ]; then
    sleep 30
  fi
done
echo "done with MAX_ROUNDS=$MAX_ROUNDS (some packages may remain unpublished)"