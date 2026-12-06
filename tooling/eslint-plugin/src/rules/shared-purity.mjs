// Keeps packages/shared pure TypeScript that runs in Node, Deno and React Native
// (CLAUDE.md, "Stack" and "Architecture rules"): no imports from the apps, no platform
// or framework modules, no data access. Test files may use Node built-ins.

import { builtinModules } from 'node:module';
import path from 'node:path';
import { isTestFile, packageName, resolveSource, toPosix } from '../classify.mjs';
import { globalFetchReferences, importSources } from '../visit.mjs';

const NODE_BUILTINS = new Set(builtinModules);

const PLATFORM_MODULES = [/^react$/, /^react-dom$/, /^react-native$/, /^next$/, /^expo(-.*)?$/];
const PLATFORM_SCOPES = ['@expo/', '@react-native/', '@supabase/'];

function classifyModule(spec) {
  const name = packageName(spec);
  if (name.startsWith('@ig-skool/')) return 'app';
  if (spec.startsWith('node:') || NODE_BUILTINS.has(name)) return 'node';
  if (PLATFORM_MODULES.some((re) => re.test(name))) return 'platform';
  if (PLATFORM_SCOPES.some((scope) => name.startsWith(scope))) return 'platform';
  return null;
}

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: { description: 'Keep packages/shared free of app, platform and data-access imports.' },
    schema: [
      {
        type: 'object',
        properties: { root: { type: 'string' } },
        required: ['root'],
        additionalProperties: false,
      },
    ],
    messages: {
      app: "'{{source}}' is an app or workspace package. packages/shared imports nothing from the apps.",
      escape: "'{{source}}' leaves packages/shared. It imports nothing from the apps.",
      node: "'{{source}}' is a Node built-in. packages/shared must also run in Deno and React Native.",
      platform:
        "'{{source}}' is a platform or framework module. packages/shared is pure TypeScript.",
      fetch: 'packages/shared does no I/O. Data access belongs in the apps and the functions.',
    },
  },
  create(context) {
    const { root } = context.options[0];
    const filename = context.filename;
    const rel = toPosix(path.relative(root, filename));
    // Config files next to src/ (vitest, eslint) are tooling, not the package.
    if (!rel.startsWith('src/')) return {};
    const isTest = isTestFile(rel);

    function check(node, source) {
      const target = resolveSource(source, { root, filename, alias: null });
      let messageId = null;
      if (target.kind === 'escape') messageId = 'escape';
      else if (target.kind === 'module') messageId = classifyModule(source);
      if (messageId === 'node' && isTest) messageId = null;
      if (messageId) context.report({ node, messageId, data: { source } });
    }

    return {
      ...importSources(check),
      'Program:exit'(program) {
        if (isTest) return;
        for (const node of globalFetchReferences(context.sourceCode, program)) {
          context.report({ node, messageId: 'fetch' });
        }
      },
    };
  },
};
