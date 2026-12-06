import { render } from '@testing-library/react-native';
import { gallery } from '@/gallery';

describe('gallery', () => {
  it('has unique ids that work as file names', () => {
    const ids = gallery.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
  });

  it.each(gallery.map((entry) => [entry.id, entry] as const))('renders %s', async (_id, entry) => {
    await render(<>{entry.render()}</>);
  });
});
