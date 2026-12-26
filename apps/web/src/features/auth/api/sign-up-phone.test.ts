import { beforeEach, describe, expect, it, vi } from 'vitest';

// The number typed at sign-up reaches the set-up page (docs/adr/0130).
vi.mock('server-only', () => ({}));
type Options = { path: string; httpOnly: boolean; maxAge: number };
const jar = vi.hoisted(() => new Map<string, { value: string; options: Options }>());
vi.mock('next/headers', () => ({
  cookies: async () => ({
    set: (name: string, value: string, options: Options) => jar.set(name, { value, options }),
    get: (name: string) => jar.get(name),
    delete: (name: string) => jar.delete(name),
  }),
}));

const { forgetSignUpPhone, keepSignUpPhone, readSignUpPhone } = await import('./sign-up-phone');
const number = '+201001234821';

beforeEach(() => jar.clear());

describe('the number typed at sign-up', () => {
  it('is sent with the sign-up pages too, whose action renders the set-up page', async () => {
    await keepSignUpPhone(number);
    const [cookie] = [...jar.values()];
    expect(cookie?.options).toMatchObject({ path: '/', httpOnly: true, maxAge: 900 });
    await expect(readSignUpPhone()).resolves.toBe(number);
  });

  it('is gone once it has served, and a changed cookie fills nothing', async () => {
    await keepSignUpPhone(number);
    await forgetSignUpPhone();
    await expect(readSignUpPhone()).resolves.toBeUndefined();
    await keepSignUpPhone('<b>not a number</b>');
    await expect(readSignUpPhone()).resolves.toBeUndefined();
  });
});
