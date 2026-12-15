import { describe, it } from 'node:test';
import { RuleTester } from 'eslint';
import plugin from '../src/index.mjs';

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ROOT = '/repo/apps/mobile';
const options = [
  { root: ROOT, routesDir: 'app', dataModules: ['src/lib/db', 'src/lib/functions'] },
];
const tester = new RuleTester({ languageOptions: { ecmaVersion: 'latest', sourceType: 'module' } });

const file = (rel) => `${ROOT}/${rel}`;
const ok = (rel, code) => ({ filename: file(rel), code, options });
const bad = (rel, code, messageId) => ({
  filename: file(rel),
  code,
  options,
  errors: [{ messageId }],
});

tester.run('app-boundaries', plugin.rules['app-boundaries'], {
  valid: [
    ok('app/index.tsx', "import { HomeScreen } from '@/features/home';"),
    ok('app/index.tsx', "import { strings } from '@/strings';"),
    ok('src/features/home/screens/Home.tsx', "import { Card } from '@/ui/Card';"),
    ok('src/features/home/screens/Home.tsx', "import { useLessons } from '../hooks/useLessons';"),
    ok('src/features/home/hooks/useLessons.ts', "import { listLessons } from '../api/lessons';"),
    ok('src/features/home/api/lessons.ts', "import { createClient } from '@supabase/supabase-js';"),
    ok('src/features/home/api/lessons.ts', "import { supabase } from '@/lib/supabase';"),
    ok('src/features/home/api/lessons.ts', 'export const get = () => fetch("/x");'),
    ok('src/features/home/index.ts', "export { HomeScreen } from './screens/Home';"),
    ok('src/features/lessons/screens/L.tsx', "import { HomeCard } from '@/features/home';"),
    ok('src/ui/Card.tsx', "import { env } from '@/lib/env';"),
    ok('src/lib/env.ts', "import { strings } from '../strings';"),
    ok('src/lib/supabase.ts', "import { createClient } from '@supabase/supabase-js';"),
    ok('src/lib/errors.ts', "import { AppError } from '@ig-skool/shared';"),
    ok('__tests__/home.test.tsx', "import Home from '../app/index';"),
    ok('src/features/home/model/x.test.ts', "import { a } from '../screens/Home';"),
    ok('eslint.config.mjs', "import x from 'eslint-config-expo/flat.js';"),
    ok('src/features/home/screens/Home.tsx', 'const fetch = () => 1; fetch();'),
    ok('src/features/home/api/lessons.ts', "import { db } from '@/lib/db';"),
    ok(
      'src/features/home/api/lessons.ts',
      "import { staffClient } from '@/lib/data/staff-client';",
    ),
    ok('src/lib/images.ts', "import { callFunction } from './functions';"),
    ok('src/features/home/screens/Home.tsx', "import { userMessage } from '@/lib/errors';"),
    ok('src/features/home/screens/Home.tsx', "import { dbStats } from '@/lib/dbStats';"),
  ],
  invalid: [
    bad('src/ui/Card.tsx', "import { HomeScreen } from '@/features/home';", 'upward'),
    bad('src/lib/env.ts', "import { Card } from '@/ui/Card';", 'upward'),
    bad('src/lib/env.ts', "import Home from '../../app/index';", 'upward'),
    bad('src/strings.ts', "import { env } from './lib/env';", 'upward'),
    bad(
      'app/index.tsx',
      "import { Home } from '@/features/home/screens/Home';",
      'featureInternals',
    ),
    bad('src/features/a/api/x.ts', "import { b } from '@/features/b/model/b';", 'featureInternals'),
    bad('src/features/a/api/x.ts', "import { b } from '../../b/model/b';", 'featureInternals'),
    bad('src/features/home/model/m.ts', "import { get } from '../api/lessons';", 'featureUpward'),
    bad('src/features/home/hooks/h.ts', "import { C } from '../components/C';", 'featureUpward'),
    bad('src/features/home/screens/S.tsx', "import { home } from '..';", 'ownIndex'),
    bad(
      'src/features/home/screens/S.tsx',
      "import { createClient } from '@supabase/supabase-js';",
      'dataAccess',
    ),
    bad(
      'src/features/home/components/C.tsx',
      "import { supabase } from '@/lib/supabase';",
      'dataAccess',
    ),
    bad('src/features/home/components/C.tsx', 'fetch("/x");', 'dataAccess'),
    bad('src/features/home/screens/S.tsx', "import { db } from '@/lib/db';", 'dataAccess'),
    bad(
      'src/features/home/hooks/h.ts',
      "import { callFunction } from '@/lib/functions';",
      'dataAccess',
    ),
    bad(
      'src/features/home/model/m.ts',
      "import { DetailedError } from '@/lib/functions';",
      'dataAccess',
    ),
    bad(
      'src/features/home/screens/S.tsx',
      "import { staffClient } from '@/lib/data/staff-client';",
      'dataAccess',
    ),
    bad(
      'src/features/home/components/C.tsx',
      "import { db } from '../../../lib/db';",
      'dataAccess',
    ),
    bad('app/index.tsx', "import { staffClient } from '@/lib/data';", 'dataAccess'),
    bad('src/ui/Card.tsx', "import { db } from '@/lib/db';", 'dataAccess'),
    bad('src/ui/Card.tsx', 'globalThis.fetch("/x");', 'dataAccess'),
    bad('app/index.tsx', "const m = await import('@supabase/supabase-js');", 'dataAccess'),
    bad('src/lib/x.ts', "import { a } from '@ig-skool/web';", 'otherApp'),
    bad('src/lib/x.ts', "import { a } from '@ig-skool/shared/src/index';", 'sharedDeep'),
    bad('src/lib/x.ts', "import { a } from '../../../web/src/lib/utils';", 'escape'),
    bad('__tests__/x.test.ts', "import { a } from '../../web/src/lib/utils';", 'escape'),
    bad('src/lib/x.ts', "export * from '@/features/home';", 'upward'),
    bad('src/lib/x.ts', "const a = require('@/features/home');", 'upward'),
  ],
});

// Server readers (G-8): routes, entry files, src/lib and a feature's api/ may call them; nothing
// below a route may. Each is named exactly, so the plain modules beside them stay open.
const WEB = '/repo/apps/web';
const webOptions = [
  {
    root: WEB,
    routesDir: 'src/app',
    serverModules: ['src/lib/access', 'src/lib/access/staff', 'src/lib/feature-switches'],
  },
];
const wOk = (rel, code) => ({ filename: `${WEB}/${rel}`, code, options: webOptions });
const wBad = (rel, code) => ({
  filename: `${WEB}/${rel}`,
  code,
  options: webOptions,
  errors: [{ messageId: 'serverData' }],
});

tester.run('app-boundaries server readers', plugin.rules['app-boundaries'], {
  valid: [
    wOk('src/app/page.tsx', "import { getCurrentStaff } from '@/lib/access';"),
    wOk('src/app/page.tsx', "import { featureOn } from '@/lib/feature-switches';"),
    wOk('src/proxy.ts', "import { guardRequest } from '@/lib/access';"),
    wOk('src/lib/data/staff-client.ts', "import { getCurrentStaff } from '@/lib/access';"),
    wOk('src/features/a/api/q.ts', "import { getCurrentStaff } from '@/lib/access/staff';"),
    wOk('src/features/a/screens/S.tsx', "import { ROUTES } from '@/lib/access/routes';"),
    wOk(
      'src/features/a/screens/S.tsx',
      "import { featureLabel } from '@/lib/feature-switches-ui';",
    ),
  ],
  invalid: [
    wBad('src/features/a/screens/S.tsx', "import { ROUTES } from '@/lib/access';"),
    wBad(
      'src/features/a/components/C.tsx',
      "import { getCurrentStaff } from '@/lib/access/staff';",
    ),
    wBad('src/features/a/hooks/h.ts', "import { featureOn } from '@/lib/feature-switches';"),
    wBad('src/features/a/model/m.ts', "import { featureOn } from '../../../lib/feature-switches';"),
    wBad('src/ui/Bar.tsx', "import { getCurrentStaff } from '@/lib/access/index';"),
    wBad('src/features/a/screens/S.tsx', "export { getCurrentStaff } from '@/lib/access';"),
    wBad('src/features/a/components/C.tsx', "export * from '@/lib/feature-switches';"),
    wBad('src/features/a/hooks/h.ts', "const m = await import('@/lib/feature-switches');"),
  ],
});

const SHARED = '/repo/packages/shared';
const sharedOptions = [{ root: SHARED }];
const sOk = (rel, code) => ({ filename: `${SHARED}/${rel}`, code, options: sharedOptions });
const sBad = (rel, code, messageId) => ({
  filename: `${SHARED}/${rel}`,
  code,
  options: sharedOptions,
  errors: [{ messageId }],
});

tester.run('shared-purity', plugin.rules['shared-purity'], {
  valid: [
    sOk('src/errors.ts', "import { z } from 'zod';"),
    sOk('src/index.ts', "export * from './errors';"),
    sOk('src/errors.test.ts', "import { readFileSync } from 'node:fs';"),
    sOk('vitest.config.ts', "import { fileURLToPath } from 'node:url';"),
    sOk('eslint.config.mjs', "import igSkool from '@ig-skool/eslint-plugin';"),
  ],
  invalid: [
    sBad('src/x.ts', "import { env } from '@ig-skool/mobile';", 'app'),
    sBad('src/x.ts', "import { env } from '../../../apps/web/src/lib/env';", 'escape'),
    sBad('src/x.ts', "import { readFileSync } from 'node:fs';", 'node'),
    sBad('src/x.ts', "import path from 'path';", 'node'),
    sBad('src/x.ts', "import { View } from 'react-native';", 'platform'),
    sBad('src/x.ts', "import { useState } from 'react';", 'platform'),
    sBad('src/x.ts', "import * as SecureStore from 'expo-secure-store';", 'platform'),
    sBad('src/x.ts', "import { createClient } from '@supabase/supabase-js';", 'platform'),
    sBad('src/x.ts', 'export const get = () => fetch("/x");', 'fetch'),
  ],
});
