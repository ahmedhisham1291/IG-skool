-- Smoke test: proves the CI db job can reach the database and run pgTAP.
-- Real access-rule tests arrive with the schema (W02).
begin;
create extension if not exists pgtap with schema extensions;

select plan(2);

select ok(current_setting('server_version_num')::int >= 150000, 'Postgres is version 15 or newer');
select has_schema('public', 'the public schema exists');

select * from finish();
rollback;
