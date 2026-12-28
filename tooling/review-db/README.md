# Review database (local PostgreSQL 16)

A local PostgreSQL 16 with the schema of a checkout, for workspaces without Docker, where the
Supabase stack cannot run: to compare answers before and after a change, to show a race on two
connections, to read as a given user, to run pgTAP files before pushing.

It is not Supabase. Around `supabase/schema/public.sql` it has stand-ins (`standins.sql`) for
what Supabase provides, so the CI `db` job stays the record: a result seen here is "seen on a
local database". Timings are this machine's, not the hosted database's. The server uses trust
authentication and listens on localhost only: keep it in a throwaway workspace.

## Get PostgreSQL 16 and pgTAP

`apt-get update && apt-get install -y postgresql-16-pgtap` (add `postgresql-16` if the binaries
are missing). Without pgTAP everything works except `tap.sh`.

## Build

```sh
sh tooling/review-db/build.sh
```

As root it runs the server as the system user `postgres`; as another user it runs it as that
user, who must be able to write the data directory. It refuses anything else with a message.
It makes the cluster once, starts it if it is down, and builds the template database once from
`standins.sql`, this checkout's `supabase/schema/public.sql`, what the migrations do outside the
public schema or as data (`migration-extras.mjs`: triggers on `auth.users`, policies on
`storage.objects`, cron jobs, the rows of `app_settings`, `consent_texts`, `plans` and
`storage.buckets`, read from `supabase/migrations` each time, failing on a write it cannot
place), then `supabase/seed.sql`, as `supabase db reset` does. Run again, it changes nothing and
prints the commit the template was built from.

| Variable             | Default                                            |
| -------------------- | -------------------------------------------------- |
| `REVIEW_DB_DATA`     | `/var/lib/postgresql/review-db`                    |
| `REVIEW_DB_PORT`     | `54329`                                            |
| `REVIEW_DB_TEMPLATE` | `igskool_tmpl`                                     |
| `REVIEW_DB_BIN`      | `pg_config --bindir`, else `/usr/lib/postgresql/16/bin` |

To rebuild the template after pulling: `update pg_database set datistemplate = false where
datname = 'igskool_tmpl'`, `drop database igskool_tmpl`, run `build.sh`.

## Use

Connect with `psql -h localhost -p 54329 -U postgres -d <db>` (no password). Work in a database
of your own, never in the template:
`createdb -h localhost -p 54329 -U postgres -T igskool_tmpl rev_mine`.

**Read as a user.** `postgres` bypasses RLS: switch role. A session is strong only with an
`auth.sessions` row and one more row that matches the claim: `parent_sessions` for a parent,
`verified_sessions` for an editor, a teacher or an admin, `kid_sessions` (`kid_id`, `device_id`,
`session_id`) for a kid. With `feature.parent_second_step` on, a parent needs a `verified_sessions`
row too (docs/adr/0132). Without them every read is empty but the user's own profile, so first
make sure that a read which must answer does: an empty answer from a weak session says nothing
about a policy. The rule is `session_strength()`. The demo parent of `seed.sql`:

```sql
begin;
insert into auth.sessions (id, user_id) values
  ('5e550000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000004'),
  ('5e550000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000004');
insert into public.parent_sessions (parent_id, device_id, session_id, platform)
  values ('00000000-0000-4000-8000-000000000004', 'review-db', '5e550000-0000-4000-8000-000000000001', 'app');
set local role authenticated; -- or anon, or service_role
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-000000000004",
  "role": "authenticated", "session_id": "5e550000-0000-4000-8000-000000000001"}', true);
select count(*) from public.profiles where role = 'kid'; -- 1 (strong)
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-000000000004",
  "role": "authenticated", "session_id": "5e550000-0000-4000-8000-000000000002"}', true);
select count(*) from public.profiles where role = 'kid'; -- 0 (weak)
rollback;
```

**Try a branch's new migrations.** In a database made from a template of `main`, load them in
name order: `psql -h localhost -p 54329 -U postgres -v ON_ERROR_STOP=1 -d rev_mine -f <file>`.

**Run pgTAP files.** `sh tooling/review-db/tap.sh rev_mine supabase/tests/010_schema.test.sql ...`
runs `000_helpers.test.sql` first, then each file, and prints the counts, failures and first
error of each; exit status 1 when anything failed. Set `REVIEW_DB_PORT` as for `build.sh`.

**Compare a hand-edited `supabase/schema/public.sql`** with the migrated schema: make database
A from the template of `main` plus the branch's migrations; make database B with
`createdb -T template0`, then `standins.sql` and the edited `public.sql`; dump both with
`pg_dump -h localhost -p 54329 -U postgres --schema-only --schema=public --quote-all-identifiers`,
drop the `\restrict` and `\unrestrict` lines (`sed -E '/^\\(un)?restrict /d'`) and `diff`. Empty
means they match here. The CI dump is made by the Supabase CLI and is formatted differently:
compare local dumps with local dumps only. The other way to get the file is CI's own dump, which
the `db` job prints when the snapshot differs:
`gh api repos/<owner>/<repo>/actions/jobs/<db job id>/logs | node tooling/schema-snapshot/from-log.mjs`.

## Known differences

- pgTAP, at `403cff08`: every file passes here but one case of `120_people_settings`, "a consent
  change is audited with its version and length, not its words" (case 53 today). The migrations'
  rows are replayed on the final schema, so the `app_settings` audit trigger records the
  `2026-12-08` consent insert, which the real migration made before that trigger existed.
- `authenticated` has no statement limit here; the hosted one has 8 seconds
  (`set statement_timeout = '8s'` to mimic it).
- The default collation is ICU `en-US`, because CI's `initcap('t_kid3')` keeps `T_kid3`
  (`100_notifications` case 9) and C does not. The hosted locale itself was not checked.
- Auth: the tables hold only the columns named in `standins.sql`; there is no Auth server, no
  sign-in, no JWT, no hook call, and no `auth.mfa_factors` or `auth.refresh_tokens`. Claims are
  whatever `request.jwt.claims` says.
- Storage has its two tables, grants and the migrations' policies, but no functions and no API.
  Cron jobs are recorded in `cron.job` and never run; `net.http_post` sends nothing; the vault is
  empty.
