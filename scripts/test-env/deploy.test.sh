#!/usr/bin/env bash
# Checks of scripts/test-env/deploy.sh in its dry run (no account, no network): it applies the
# migrations before it deploys every function, and changes nothing else on the project. Run by CI.
set -euo pipefail
cd "$(dirname "$0")/../.."
out=$(env -u GITHUB_ACTIONS -u GITHUB_STEP_SUMMARY DRY_RUN=1 DEPLOY_COMMIT=dry-run-commit bash scripts/test-env/deploy.sh 2>&1)
failures=0
check() { # name: the command after it must succeed
  local name=$1
  shift
  if "$@"; then echo "ok - $name"; else echo "not ok - $name"; failures=$((failures + 1)); fi
}
line_of() { grep -nE -- "$1" <<<"$out" | head -n 1 | cut -d: -f1; }

push=$(line_of 'dry-run: supabase db push')
deploy=$(line_of 'supabase functions deploy')
count=$(node --input-type=module -e "import { functionNames } from './tooling/functions-deploy/vendor.mjs'; console.log(functionNames().length)")
check 'applies the migrations' test -n "$push"
check 'deploys the functions after the migrations' test -n "$deploy" -a "${push:-0}" -lt "${deploy:-0}"
check 'deploys every function (none named)' grep -qE -- "deploy admin-create-kid .*whatsapp-reset --remote" <<<"$out"
check 'reports the commit and the count' grep -qF -- "commit dry-run-commit, $count functions deployed" <<<"$out"
# Deploy-only: no secrets, no Vault, no auth settings, no seed, no admin.
check 'sets no secret and no auth setting' bash -c '! grep -qE -- "(POST|PATCH|PUT|DELETE) [^ ]*/(secrets|config/auth)" <<<"$1"' _ "$out"
check 'writes no table, no Vault, no user' bash -c '! grep -qiE -- "vault|insert into|/auth/v1|/invite" <<<"$1"' _ "$out"
check 'checks the production mark' grep -qE -- 'POST [^ ]*/database/query' <<<"$out"
# A re-run of an old run, or a run of a commit main has moved past in server code, changes nothing.
latest=$(line_of 'dry-run: server-check deployable test' || true)
check 'checks the deployed server code before the migrations' test -n "$latest" -a "${latest:-99999}" -lt "${push:-0}"
older=$(env -u GITHUB_ACTIONS -u GITHUB_STEP_SUMMARY DRY_RUN=1 DRY_SERVER_STATE=superseded bash scripts/test-env/deploy.sh 2>&1) && code=0 || code=$?
check 'refuses when the server runs newer server code, changing nothing' bash -c '[ "$1" != 0 ] && grep -q "already runs newer server code" <<<"$2" && ! grep -q "db push" <<<"$2"' _ "$code" "$older"
# The commit's migrations must follow the project's: nothing is pushed and no function deployed.
order=$(env -u GITHUB_ACTIONS -u GITHUB_STEP_SUMMARY DRY_RUN=1 'DRY_APPLIED=[{"version":"20991231000000"}]' bash scripts/test-env/deploy.sh 2>&1) && code=0 || code=$?
check 'refuses migrations that do not follow the project, changing nothing' bash -c '[ "$1" != 0 ] && grep -q "sorts before 20991231000000" <<<"$2" && ! grep -qE "db push|functions deploy" <<<"$2"' _ "$code" "$order"
# GitHub unreadable: a warning, and the deploy goes on (test only; production refuses).
unread=$(env -u GITHUB_ACTIONS -u GITHUB_STEP_SUMMARY DRY_RUN=1 DRY_SERVER_STATE=unreadable bash scripts/test-env/deploy.sh 2>&1) && code=0 || code=$?
check 'deploys with a warning when GitHub cannot be read' bash -c '[ "$1" = 0 ] && grep -q "warning" <<<"$2" && grep -q "db push" <<<"$2"' _ "$code" "$unread"
# A failed function deploy after the migrations: one more try, then a red run that says the
# database is already updated.
once=$(env -u GITHUB_ACTIONS -u GITHUB_STEP_SUMMARY DRY_RUN=1 DRY_FUNCTIONS_FAIL=once bash scripts/test-env/deploy.sh 2>&1) && code=0 || code=$?
check 'tries the function deploy once more, with a warning' bash -c '[ "$1" = 0 ] && grep -q "functions retry" <<<"$2" && grep -q "supabase functions deploy" <<<"$2" && grep -q "warning functions: .*first_try_failed" <<<"$2"' _ "$code" "$once"
always=$(env -u GITHUB_ACTIONS -u GITHUB_STEP_SUMMARY DRY_RUN=1 DRY_FUNCTIONS_FAIL=always bash scripts/test-env/deploy.sh 2>&1) && code=0 || code=$?
check 'stops after the second failure and says the database is updated' bash -c '[ "$1" != 0 ] && [ "$(grep -c "function deploy failed" <<<"$2")" = 2 ] && grep -q "database is already updated" <<<"$2"' _ "$code" "$always"
[ "$failures" = 0 ] || { echo "$failures check(s) failed"; exit 1; }
