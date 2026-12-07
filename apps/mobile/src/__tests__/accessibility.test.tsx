// The accessibility pass, kept as a test: every control on every gallery screen has an
// accessible name (a label or visible text) that a screen reader can say (docs/DESIGN.md).
import { render, screen } from '@testing-library/react-native';
import { gallery } from '@/gallery';

const ROLES = ['button', 'link', 'checkbox', 'radio', 'switch', 'tab', 'togglebutton'] as const;

interface Node {
  props: Record<string, unknown>;
  children: (Node | string)[];
}

function textOf(node: Node | string): string {
  if (typeof node === 'string') return node;
  return node.children.map(textOf).join('');
}

function accessibleName(node: Node): string {
  const label = node.props.accessibilityLabel ?? node.props['aria-label'];
  return (typeof label === 'string' ? label : textOf(node)).trim();
}

describe('accessibility', () => {
  it.each(gallery.map((entry) => [entry.id, entry] as const))(
    'every control of %s has a name',
    async (_id, entry) => {
      await render(<>{entry.render()}</>);
      const unnamed: string[] = [];
      for (const role of ROLES) {
        for (const element of screen.queryAllByRole(role)) {
          if (accessibleName(element as unknown as Node) === '') unnamed.push(role);
        }
      }
      expect(unnamed).toEqual([]);
    },
  );
});
