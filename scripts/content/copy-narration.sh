#!/usr/bin/env bash
# Copies the kept narration recordings (the private "narration" bucket, <lesson folder>/<hash>.mp3,
# docs/CONTENT_PIPELINE.md) from the test project to the production project, so production
# videos get the same voice without a new recording or any ElevenLabs credit. Only files that
# production does not hold yet are copied; the test project is only read. Run by the
# "Publish lessons to production" workflow before it opens the run (docs/adr/0060).
#
# Needs SUPABASE_ACCESS_TOKEN (production), TEST_ACCESS_TOKEN (the repository secret
# SUPABASE_ACCESS_TOKEN of the test project), curl, jq. Optional PROJECT_REF, TEST_PROJECT_REF.
# Without TEST_ACCESS_TOKEN it copies nothing and says so. DRY_RUN=1 prints every call
# (DRY_MARK stands in for the production project's mark).
set -Eeuo pipefail
cd "$(dirname "$0")/../.."

LOG=copy-narration
TITLE='Copy narration'
PROJECT_NAME=ig-skool-production
REF_VARIABLE=SUPABASE_PRODUCTION_PROJECT_REF
TOKEN_SECRET=SUPABASE_PRODUCTION_ACCESS_TOKEN
# shellcheck source=scripts/lib/hosted.sh
. scripts/lib/hosted.sh
NAME='^year-(7|8|9|10|11|12)(/[a-z0-9-]+){1,2}/[0-9a-f]{64}\.mp3$'

step check 'A value is missing: read the line above.'
if [ -z "$DRY_RUN" ] && [ -z "${TEST_ACCESS_TOKEN:-}" ]; then
  echo "copy-narration.skipped no_test_token (videos without a kept recording get no voice)"
  exit 0
fi
need_tools

recordings() { sql "select name as n from storage.objects where bucket_id = 'narration' order by name" | jq -r '.[].n | strings'; }
storage() { # method url [file]: the Storage API with the side's service key
  local headers=(-H "apikey: $KEY")
  [ -n "$BEARER" ] && headers+=(-H "Authorization: Bearer $KEY")
  if [ "$1" = GET ]; then curl -sSf "${headers[@]}" -o "$3" "$2"; else
    curl -sSf -X POST "${headers[@]}" -H 'Content-Type: audio/mpeg' --data-binary "@$3" "$2" >/dev/null
  fi
}

step production 'The production project could not be read. Run the workflow again.'
find_project
# Writes only to a project that "Production environment" has set up and marked (its narration
# bucket comes with the migrations), as the publishing run that follows requires too.
mark=$(environment_mark)
[ "$mark" = production ] || fail 'This project is not marked as production. Run the "Production environment" workflow first.'
PROD_REF=$REF PROD_URL=$URL
have=$(recordings)
service_key
PROD_KEY=$KEY PROD_BEARER=$BEARER

step test 'The test project could not be read. Check the repository secret SUPABASE_ACCESS_TOKEN, or untick "copy narration".'
SUPABASE_ACCESS_TOKEN="${TEST_ACCESS_TOKEN:-}" PROJECT_NAME=ig-skool-test PROJECT_REF="${TEST_PROJECT_REF:-}"
REF_VARIABLE=SUPABASE_TEST_PROJECT_REF TOKEN_SECRET=SUPABASE_ACCESS_TOKEN
[ -n "$DRY_RUN" ] && PROJECT_REF=dryruntestprojectref
find_project
[ "$REF" != "$PROD_REF" ] || fail 'The test and production projects are the same project. Correct SUPABASE_TEST_PROJECT_REF or SUPABASE_PRODUCTION_PROJECT_REF.'
wanted=$(recordings)
service_key

step copy 'A recording could not be copied. Run the workflow again.'
work=$(mktemp -d)
copied=0
while IFS= read -r name; do
  [[ "$name" =~ $NAME ]] || continue
  grep -qxF "$name" <<<"$have" && continue
  if [ -n "$DRY_RUN" ]; then echo "dry-run: copy narration/$name"; continue; fi
  storage GET "$URL/storage/v1/object/narration/$name" "$work/r.mp3"
  KEY=$PROD_KEY BEARER=$PROD_BEARER storage POST "$PROD_URL/storage/v1/object/narration/$name" "$work/r.mp3"
  copied=$((copied + 1))
done <<<"$wanted"
rm -rf "$work"
echo "copy-narration.done copied=$copied"
