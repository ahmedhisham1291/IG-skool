import { describe, expect, it } from 'vitest';
import {
  createKidRequest,
  deleteFamilyRequest,
  deviceCodeRequest,
  deviceCodeResponse,
  inviteTeacherRequest,
  kidAuthEmail,
  formatKidCode,
  kidCodeSchema,
  kidSignInRequest,
  kidSignInResponse,
  kidSignOutRequest,
  normalizeKidCode,
  setRoleRequest,
  updateKidRequest,
} from './accounts.ts';

const KID = '10000000-0000-4000-8000-000000000007';
const DEVICE = 'b1f0c7e2-3a4d-4e5f-8a9b-0c1d2e3f4a5b';

describe('kid-sign-in', () => {
  it('takes an 8-digit code, the device id and an optional Turnstile pass', () => {
    expect(kidSignInRequest.safeParse({ code: '01234567', device_id: DEVICE }).success).toBe(true);
    expect(
      kidSignInRequest.safeParse({ code: '01234567', device_id: DEVICE, turnstile_token: 'p' })
        .success,
    ).toBe(true);
  });

  it('refuses other codes, short device ids, long passes and unknown fields', () => {
    for (const code of ['0123456', '012345678', '0123 4567', '0123456a', '']) {
      expect(kidSignInRequest.safeParse({ code, device_id: DEVICE }).success).toBe(false);
    }
    expect(kidSignInRequest.safeParse({ code: '01234567', device_id: 'short' }).success).toBe(
      false,
    );
    expect(
      kidSignInRequest.safeParse({
        code: '01234567',
        device_id: DEVICE,
        turnstile_token: 'x'.repeat(2049),
      }).success,
    ).toBe(false);
    expect(
      kidSignInRequest.safeParse({ code: '01234567', device_id: DEVICE, kid_id: KID }).success,
    ).toBe(false);
  });

  it('reads a typed or pasted code', () => {
    expect(normalizeKidCode(' 1234 5678 ')).toBe('12345678');
    expect(normalizeKidCode('1234-5678')).toBe('12345678');
    expect(kidCodeSchema.safeParse(normalizeKidCode('1234 567a')).success).toBe(false);
    expect(normalizeKidCode('١٢٣٤ ٥٦٧٨')).toBe('12345678');
    expect(kidCodeSchema.safeParse(normalizeKidCode('۱۲۳۴-۵۶۷۸')).success).toBe(true);
    expect(kidCodeSchema.safeParse('١٢٣٤٥٦٧٨').success).toBe(false);
  });

  it('shows a code in two groups of four, also while it is typed', () => {
    expect(formatKidCode('12345678')).toBe('1234 5678');
    expect(formatKidCode('12345')).toBe('1234 5');
    expect(formatKidCode('1234')).toBe('1234');
    expect(formatKidCode('12 34-56 78 9')).toBe('1234 5678');
    expect(formatKidCode('١٢٣٤٥٦٧٨')).toBe('1234 5678');
    expect(formatKidCode('۱۲۳۴۵')).toBe('1234 5');
  });

  it('reads the answer', () => {
    expect(kidSignInResponse.parse({ access_token: 'a', refresh_token: 'b' })).toEqual({
      access_token: 'a',
      refresh_token: 'b',
    });
    expect(kidSignInResponse.safeParse({ access_token: 'a' }).success).toBe(false);
  });
});

describe('create-kid', () => {
  it('trims and lower-cases the username', () => {
    const parsed = createKidRequest.parse({
      first_name: ' Laila ',
      username: ' Laila_K ',
      school_year: 7,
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
          school_year: 7,
          consent_text_version: 'v1',
        }).success,
      ).toBe(false);
    }
  });

  it('accepts names in any script and refuses digits', () => {
    const base = { username: 'laila', school_year: 7, consent_text_version: 'v1' };
    expect(createKidRequest.safeParse({ ...base, first_name: 'ليلى' }).success).toBe(true);
    expect(createKidRequest.safeParse({ ...base, first_name: "Anne-Marie O'Neil" }).success).toBe(
      true,
    );
    expect(createKidRequest.safeParse({ ...base, first_name: 'L4ila' }).success).toBe(false);
  });
});

describe('the other requests', () => {
  it('changes the first name or the school year in update-kid: no kid password exists', () => {
    expect(updateKidRequest.safeParse({ kid_id: KID }).success).toBe(false);
    expect(updateKidRequest.safeParse({ kid_id: KID, first_name: 'Omar' }).success).toBe(true);
    expect(updateKidRequest.safeParse({ kid_id: KID, school_year: 9 }).success).toBe(true);
    expect(updateKidRequest.safeParse({ kid_id: KID, school_year: 13 }).success).toBe(false);
    expect(updateKidRequest.safeParse({ kid_id: KID, school_year: '8' }).success).toBe(false);
    expect(
      updateKidRequest.safeParse({ kid_id: KID, first_name: 'Omar', password: 'a b c d e f' })
        .success,
    ).toBe(false);
  });

  it('needs a school year from 7 to 12 in create-kid', () => {
    const base = { first_name: 'Laila', username: 'laila', consent_text_version: 'v1' };
    expect(createKidRequest.safeParse(base).success).toBe(false);
    expect(createKidRequest.safeParse({ ...base, school_year: 6 }).success).toBe(false);
    expect(createKidRequest.safeParse({ ...base, school_year: 12 }).success).toBe(true);
  });

  it('refuses a password in create-kid', () => {
    expect(
      createKidRequest.safeParse({
        first_name: 'Laila',
        username: 'laila',
        school_year: 7,
        consent_text_version: 'v1',
        password: 'a b c d e f',
      }).success,
    ).toBe(false);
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
    expect(kidSignOutRequest.safeParse({ kid_id: 'kid1' }).success).toBe(false);
    expect(kidSignOutRequest.safeParse({ kid_id: KID }).success).toBe(true);
  });

  it('reads a new code with and without its lifetime in seconds', () => {
    const answer = { code: '48207153', expires_at: '2026-12-07T09:10:00Z' };
    expect(deviceCodeResponse.parse(answer)).toEqual(answer);
    expect(deviceCodeResponse.parse({ ...answer, expires_in_s: 600 }).expires_in_s).toBe(600);
    expect(deviceCodeResponse.safeParse({ ...answer, expires_in_s: -1 }).success).toBe(false);
  });

  it('builds the internal kid address from random digits, never a username', () => {
    expect(kidAuthEmail('0123456789abcdef0123456789abcdef')).toBe(
      'kid-0123456789abcdef0123456789abcdef@kids.igskool.invalid',
    );
    expect(() => kidAuthEmail('laila_k')).toThrow();
  });
});
