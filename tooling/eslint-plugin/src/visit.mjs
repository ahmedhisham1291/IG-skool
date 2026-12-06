// AST helpers shared by the rules.

/** Visitors that call `check(node, source)` for every static import, re-export, dynamic import and require. */
export function importSources(check) {
  function literal(node, sourceNode) {
    if (sourceNode && sourceNode.type === 'Literal' && typeof sourceNode.value === 'string') {
      check(node, sourceNode.value);
    }
  }
  return {
    ImportDeclaration: (node) => literal(node, node.source),
    ExportNamedDeclaration: (node) => literal(node, node.source),
    ExportAllDeclaration: (node) => literal(node, node.source),
    ImportExpression: (node) => literal(node, node.source),
    CallExpression(node) {
      const callee = node.callee;
      const isRequire = callee.type === 'Identifier' && callee.name === 'require';
      const isMock =
        callee.type === 'MemberExpression' &&
        callee.object.type === 'Identifier' &&
        callee.object.name === 'jest';
      if ((isRequire || isMock) && node.arguments.length > 0) literal(node, node.arguments[0]);
    },
  };
}

const GLOBAL_OBJECTS = new Set(['globalThis', 'window', 'self', 'global']);

/** Nodes that use the global `fetch`: `fetch(...)`, `globalThis.fetch`, `window.fetch`. */
export function globalFetchReferences(sourceCode, program) {
  const scope = sourceCode.getScope(program);
  // Configured globals (browser, node) are resolved to variables without definitions and leave
  // `through`, so collect both.
  const refs = [...scope.through];
  for (const variable of scope.variables) {
    if (variable.defs.length === 0) refs.push(...variable.references);
  }
  const found = [];
  for (const ref of refs) {
    const id = ref.identifier;
    if (id.name === 'fetch') {
      found.push(id);
    } else if (GLOBAL_OBJECTS.has(id.name)) {
      const parent = id.parent;
      const isMember = parent && parent.type === 'MemberExpression' && parent.object === id;
      const prop = isMember ? parent.property : null;
      const name = prop && (prop.type === 'Identifier' ? prop.name : prop.value);
      if (name === 'fetch') found.push(parent);
    }
  }
  return found;
}
