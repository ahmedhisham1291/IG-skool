import { describe, expect, it } from 'vitest';
import {
  createKidRequest,
  deleteFamilyRequest,
  deviceCodeRequest,
  inviteTeacherRequest,
  kidAuthEmail,
  registerSessionRequest,
  registerSessionResponse,
  setRoleRequest,
  updateKidRequest,
} from './accounts.ts';

const KID = '10000000-0000-4000-8000-000000000007';
const DEVICE = 'b1f0c7e2-3a4d-4e5f-8a9b-0c1d2e3f4a5b';

describe('register-session', () => {
  it('accepts a device id alone, with a code, or with send_whatsapp', () => {
    expect(registerSessionRequest.safeParse({ device_id: DEVICE }).success).toBe(true);
    expect(registerSessionRequest.safeParse({ device_id: DEVICE, code: '012345' }).success).toBe(
      true,
    );
    expect(
      registerSessionRequest.safeParse({ device_id: DEVICE, send_whatsapp: true }).success,
    ).toBe(true);
  });

  it('refuses a code with send_whatsapp, bad codes, short device ids and unknown fields', () => {
    expect(
      registerSessionRequest.safeParse({ device_id: DEVICE, code: '012345', send_whatsapp: true })
        .success,
    ).toBe(false);
    expect(registerSessionRequest.safeParse({ device_id: DEVICE, code: '12345' }).success).toBe(
      false,
    );
    expect(registerSessionRequest.safeParse({ device_id: DEVICE, code: '12345a' }).success).toBe(
      false,
    );
    expect(registerSessionRequest.safeParse({ device_id: 'short' }).success).toBe(false);
    expect(registerSessionRequest.safeParse({ device_id: DEVICE, kid_id: KID }).success).toBe(
      false,
    );
  });

  it('reads both answers', () => {
    expect(registerSessionResponse.parse({ status: 'registered' })).toEqual({
      status: 'registered',
    });
    expect(
      registerSessionResponse.parse({
        status: 'code_required',
        whatsapp_available: true,
        sent_to: '+20 ••• ••• 4821',
      }),
    ).toMatchObject({ status: 'code_required' });
  });
});

describe('create-kid', () => {
  it('trims and lower-cases the username', () => {
    const parsed = createKidRequest.parse({
      first_name: ' Laila ',
      username: ' Laila_K ',
      password: 'river stone 42',
      consent_text_version: 'v1',
    });
    expect(parsed.username).toBe('laila_k');
    expect(parsed.first_name).toBe('Laila');
  });

  it('refuses usernames the database would refuse', () => {
    for (const username of ['ab', '_abc', 'a b c', 'abc!', 'a'.repeat(31)]) {
      expect(
        createKidRequest.safeParse({
          first_name: 'Laila',
          username,
          password: 'x',
          consent_text_version: 'v1',
        }).success,
      ).toBe(false);
    }
  });

  it('accepts names in any script and refuses digits', () => {
    const base = { username: 'laila', password: 'x', consent_text_version: 'v1' };
    expect(createKidRequest.safeParse({ ...base, first_name: 'ليلى' }).success).toBe(true);
    expect(createKidRequest.safeParse({ ...base, first_name: "Anne-Marie O'Neil" }).success).toBe(
      true,
    );
    expect(createKidRequest.safeParse({ ...base, first_name: 'L4ila' }).success).toBe(false);
  });
});

describe('the other requests', () => {
  it('needs something to change in update-kid', () => {
    expect(updateKidRequest.safeParse({ kid_id: KID }).success).toBe(false);
    expect(updateKidRequest.safeParse({ kid_id: KID, first_name: 'Omar' }).success).toBe(true);
  });

  it('needs the exact confirm word to delete a family', () => {
    expect(deleteFamilyRequest.safeParse({ confirm: 'DELETE' }).success).toBe(true);
    expect(deleteFamilyRequest.safeParse({ confirm: 'delete' }).success).toBe(false);
  });

  it('never lets set-role make a kid', () => {
    expect(setRoleRequest.safeParse({ user_id: KID, role: 'teacher' }).success).toBe(true);
    expect(setRoleRequest.safeParse({ user_id: KID, role: 'kid' }).success).toBe(false);
  });

  it('normalises the invited email', () => {
    expect(
      inviteTeacherRequest.parse({ email: ' T@Example.COM ', display_name: 'Ms T' }).email,
    ).toBe('t@example.com');
    expect(
      inviteTeacherRequest.safeParse({ email: 'not-an-email', display_name: 'Ms T' }).success,
    ).toBe(false);
  });

  it('refuses ids that are not uuids', () => {
    expect(deviceCodeRequest.safeParse({ kid_id: 'kid1' }).success).toBe(false);
  });

  it('builds the internal kid address', () => {
    expect(kidAuthEmail('laila_k')).toBe('laila_k@kids.igskool.invalid');
  });
});
