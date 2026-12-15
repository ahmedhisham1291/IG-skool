// Enforces the layers and feature boundaries of an app (CLAUDE.md, "Architecture rules"):
// routes -> features -> ui -> lib -> strings -> packages/shared, never upwards;
// another feature only through its index.ts; Supabase, fetch and the data-access modules
// (src/lib/supabase, src/lib/data/ and the app's `dataModules`) only in lib/ and a feature's api/;
// the app's `serverModules` (server readers) also in routes and entry files, never below them.

import {
  DEFAULT_DATA_MODULES,
  FEATURE_PART_RANK,
  LAYER_RANK,
  classifyAppPath,
  isDataModulePath,
  isServerModulePath,
  packageName,
  resolveSource,
  toPosix,
} from '../classify.mjs';
import { importSources, globalFetchReferences } from '../visit.mjs';
import path from 'node:path';

const OTHER_APPS = ['@ig-skool/mobile', '@ig-skool/web'];

function canAccessData(from) {
  return from.layer === 'lib' || (from.layer === 'features' && from.part === 'api');
}

/** Routes and entry files read on the server and pass the result down as props (docs/adr/0041). */
function canReadOnServer(from) {
  return canAccessData(from) || from.layer === 'routes' || from.layer === 'entry';
}

function isDataModule(spec) {
  return packageName(spec).startsWith('@supabase/');
}

function checkInternal(from, to, toRel, { dataModules, serverModules }) {
  if (isDataModulePath(toRel, dataModules) && !canAccessData(from)) return 'dataAccess';
  if (isServerModulePath(toRel, serverModules) && !canReadOnServer(from)) return 'serverData';
  if (to.layer === 'outside' || to.layer === 'test') return null;

  if (to.layer === 'features' && from.layer === 'features' && from.feature === to.feature) {
    if (to.part === 'index') return 'ownIndex';
    return FEATURE_PART_RANK[to.part] > FEATURE_PART_RANK[from.part] ? 'featureUpward' : null;
  }
  if (LAYER_RANK[to.layer] > LAYER_RANK[from.layer]) return 'upward';
  if (to.layer === 'features' && to.part !== 'index') return 'featureInternals';
  return null;
}

function checkModule(from, spec) {
  const name = packageName(spec);
  if (OTHER_APPS.includes(name)) return 'otherApp';
  if (name === '@ig-skool/shared' && spec !== name) return 'sharedDeep';
  if (isDataModule(spec) && !canAccessData(from)) return 'dataAccess';
  return null;
}

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: { description: 'Keep imports inside the layers and feature boundaries of CLAUDE.md.' },
    schema: [
      {
        type: 'object',
        properties: {
          root: { type: 'string' },
          routesDir: { type: 'string' },
          // Extra data-access modules of this app, added to DEFAULT_DATA_MODULES.
          dataModules: { type: 'array', items: { type: 'string' } },
          // Server readers of this app, by exact path: data access that routes may call too.
          serverModules: { type: 'array', items: { type: 'string' } },
        },
        required: ['root', 'routesDir'],
        additionalProperties: false,
      },
    ],
    messages: {
      upward:
        "'{{source}}' is in the {{to}} layer, above {{from}}. Layers point one way: routes, features, ui, lib, strings, packages/shared.",
      featureInternals:
        "'{{source}}' reaches into feature '{{feature}}'. Import it from its index.ts ('@/features/{{feature}}').",
      featureUpward:
        "'{{source}}' is the feature's {{toPart}}/, above {{fromPart}}/. Inside a feature: model, api, hooks, components, screens.",
      ownIndex:
        "'{{source}}' is this feature's own index.ts. Import the inner file directly to avoid a cycle.",
      dataAccess:
        "'{{source}}' is data access. Supabase and fetch belong in src/lib or a feature's api/ folder only.",
      serverData:
        "'{{source}}' reads data on the server. Call it from a route, src/lib or a feature's api/ folder and pass the result down as props.",
      otherApp: "'{{source}}' is another app. Apps share code only through packages/shared.",
      sharedDeep: "'{{source}}' reaches into packages/shared. Import from '@ig-skool/shared'.",
      escape:
        "'{{source}}' leaves this app's folder. Apps share code only through packages/shared.",
    },
  },
  create(context) {
    const { root, routesDir, dataModules: extra = [], serverModules = [] } = context.options[0];
    const dataModules = [...DEFAULT_DATA_MODULES, ...extra];
    const filename = context.filename;
    const rel = toPosix(path.relative(root, filename));
    if (rel.startsWith('..')) return {};
    const from = classifyAppPath(rel, { routesDir });
    const exempt = from.layer === 'test' || from.layer === 'outside';

    function check(node, source) {
      const target = resolveSource(source, { root, filename });
      let messageId = null;
      let data = { source };
      if (target.kind === 'escape') {
        messageId = 'escape';
      } else if (target.kind === 'module') {
        messageId = checkModule(exempt ? { layer: 'lib' } : from, source);
      } else if (!exempt) {
        const to = classifyAppPath(target.rel, { routesDir });
        messageId = checkInternal(from, to, target.rel, { dataModules, serverModules });
        data = { ...data, from: from.layer, to: to.layer, feature: to.feature ?? '' };
        data = { ...data, fromPart: from.part ?? '', toPart: to.part ?? '' };
      }
      if (messageId) context.report({ node, messageId, data });
    }

    return {
      ...importSources(check),
      'Program:exit'(program) {
        if (exempt || canAccessData(from)) return;
        for (const node of globalFetchReferences(context.sourceCode, program)) {
          context.report({ node, messageId: 'dataAccess', data: { source: 'fetch' } });
        }
      },
    };
  },
};
