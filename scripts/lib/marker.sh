# Which environment a hosted project says it is: the app_settings key deployment.environment,
# written by the "Production environment" workflow. Prints production, test or none. A new, empty
# project (no migrations yet, so no app_settings table) is none. Sourced by scripts/lib/hosted.sh
# and scripts/content/publish-run.sh, which define sql (one query on the project, JSON rows).
# Fails (exit 1, nothing printed) when the project cannot be read, never answering none then:
# call it as mark=$(environment_mark) so that a failure stops the caller.
# shellcheck shell=bash

environment_mark() {
  local table
  table=$(sql "select to_regclass('public.app_settings') is not null as n" | jq -r '.[0].n | tostring')
  [ "$table" != false ] || { echo none; return 0; }
  [ "$table" = true ] || return 1
  sql "select coalesce((select value #>> '{}' from public.app_settings where key = 'deployment.environment'), 'none') as n" |
    jq -er '.[0].n // "none" | tostring'
}
