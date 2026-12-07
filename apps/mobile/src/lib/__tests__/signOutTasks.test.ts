import { idParam } from '../routeParams';
import { onBeforeSignOut, runBeforeSignOut } from '../signOutTasks';

describe('sign-out tasks', () => {
  it('runs every task, and a failing or hanging one does not block', async () => {
    const done: string[] = [];
    const stops = [
      onBeforeSignOut(async () => {
        done.push('a');
      }),
      onBeforeSignOut(async () => {
        throw new Error('offline');
      }),
      onBeforeSignOut(() => new Promise<void>(() => undefined)),
    ];
    await runBeforeSignOut(20);
    expect(done).toEqual(['a']);
    stops.forEach((stop) => stop());
    done.length = 0;
    await runBeforeSignOut(20);
    expect(done).toEqual([]);
  });
});

describe('route ids', () => {
  it('accepts only a uuid', () => {
    expect(idParam('00000000-0000-4000-8000-0000000000A1')).toBe(
      '00000000-0000-4000-8000-0000000000a1',
    );
    expect(idParam(['00000000-0000-4000-8000-0000000000a1', 'x'])).toBe(
      '00000000-0000-4000-8000-0000000000a1',
    );
    expect(idParam('../admin')).toBeNull();
    expect(idParam(undefined)).toBeNull();
  });
});
