# IG Skool

A learning app for Cambridge mathematics from Year 7 to Year 12 (Lower Secondary, IGCSE, AS and A Level): lesson videos, notes, quizzes and exams, with progress and grades for every kid. One phone app (iPhone and Android) and one web panel share a Supabase backend.

Rules for contributors and coding agents are in [`CLAUDE.md`](CLAUDE.md). Work is planned in [`docs/WORK_ITEMS.md`](docs/WORK_ITEMS.md) and tracked in [`docs/STATUS.md`](docs/STATUS.md). Accounts and keys a human must set up are listed in [`docs/SETUP.md`](docs/SETUP.md).

## Layout

| Folder | What it is |
| --- | --- |
| `apps/mobile` | Phone app: Expo SDK 58, Expo Router. Jest with React Native Testing Library. |
| `apps/web` | Web panel: Next.js App Router, Tailwind CSS, shadcn/ui. Vitest. |
| `packages/shared` | Pure TypeScript shared by the apps and the Edge Functions. Vitest. |
| `supabase` | Supabase CLI config, SQL migrations, `seed.sql`, Edge Functions (Deno) and pgTAP tests. |
| `tooling/eslint-plugin` | Local ESLint rules for the layers and feature boundaries. |

How the code is organised, and recipes for common changes, are in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). To report a vulnerability, see [`SECURITY.md`](SECURITY.md).

## Run it on a Mac

1. Install the tools (with [Homebrew](https://brew.sh)):

   ```sh
   brew install node@22 pnpm supabase/tap/supabase deno
   brew install --cask docker   # Docker Desktop, needed by the local Supabase stack
   ```

   Open Docker Desktop once so the Docker engine is running. For the iOS simulator install Xcode from the App Store; for Android install Android Studio. Or use the Expo Go app on a real phone.

2. Install the dependencies from the repository root:

   ```sh
   pnpm install
   ```

3. Start the local Supabase stack and load the schema and seed data:

   ```sh
   supabase start        # prints the local API URL and the anon and service role keys
   supabase db reset     # applies supabase/migrations and supabase/seed.sql
   ```

4. Copy the example environment files and fill them with the values `supabase start` printed:

   ```sh
   cp apps/web/.env.example apps/web/.env.local
   cp apps/mobile/.env.example apps/mobile/.env
   cp supabase/functions/.env.example supabase/functions/.env
   ```

5. Run the apps:

   ```sh
   pnpm --filter @ig-skool/web dev       # web panel on http://localhost:3000
   pnpm --filter @ig-skool/mobile start  # Expo dev server; press i for iOS, a for Android
   pnpm functions:sync                                          # copy packages/shared for the functions
   supabase functions serve --env-file supabase/functions/.env   # Edge Functions
   ```

## Checks

The same commands run in CI (`.github/workflows/ci.yml`):

```sh
pnpm lint        # ESLint in every package, then Prettier --check
pnpm typecheck   # TypeScript, strict
pnpm test        # Vitest and Jest
pnpm build       # web production build
pnpm --filter @ig-skool/mobile bundle   # expo export for iOS and Android
supabase test db                        # pgTAP, needs the local stack
pnpm functions:sync && (cd supabase/functions && deno test --allow-all)   # Edge Function tests
pnpm format      # fix formatting
```

CI jobs: `checks` (install, lint, typecheck, unit tests), `web-build`, `mobile-bundle`, `db` (Supabase start, `db reset`, `test db`), `functions` (`deno lint`, `deno test`, every function bundles for deployment), `secrets` (gitleaks) and `supply-chain` (actions pinned to SHAs, `pnpm audit --audit-level high`). The `CodeQL` workflow scans the code on every pull request and weekly.
