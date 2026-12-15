// A-23: finds every object in a zod schema that accepts unknown keys. A request body with only an
// unknown field proves nothing for a schema with a required field or a discriminator, since it is
// refused for the missing field; this walks the schema itself, through unions, discriminated
// unions, arrays, records, tuples, intersections, pipes, lazy schemas and every wrapper.
import type { z } from 'zod';

type Def = { type: string } & Record<string, unknown>;

const defOf = (schema: unknown): Def => (schema as z.core.$ZodType)._zod.def as unknown as Def;

/** The paths of the objects that are not strict (`z.strictObject` or `.strict()`). */
export function looseObjects(schema: z.core.$ZodType): string[] {
  const loose: string[] = [];
  const seen = new Set<unknown>();
  const walk = (node: unknown, path: string): void => {
    if (seen.has(node)) return;
    seen.add(node);
    const def = defOf(node);
    const children: [unknown, string][] = [];
    switch (def.type) {
      case 'object': {
        if (def.catchall === undefined || defOf(def.catchall).type !== 'never') loose.push(path);
        for (const [key, value] of Object.entries(def.shape as Record<string, unknown>))
          children.push([value, `${path}.${key}`]);
        break;
      }
      case 'union':
        (def.options as unknown[]).forEach((o, i) => children.push([o, `${path}|${i}`]));
        break;
      case 'intersection':
        children.push([def.left, `${path}&left`], [def.right, `${path}&right`]);
        break;
      case 'array':
        children.push([def.element, `${path}[]`]);
        break;
      case 'record':
        children.push([def.valueType, `${path}{}`]);
        break;
      case 'tuple':
        (def.items as unknown[]).forEach((t, i) => children.push([t, `${path}[${i}]`]));
        if (def.rest) children.push([def.rest, `${path}[...]`]);
        break;
      case 'pipe':
        children.push([def.in, path], [def.out, path]);
        break;
      case 'lazy':
        children.push([(def.getter as () => unknown)(), path]);
        break;
      default:
        if (def.innerType) children.push([def.innerType, path]);
    }
    for (const [child, at] of children) walk(child, at);
  };
  walk(schema, '$');
  return loose;
}
