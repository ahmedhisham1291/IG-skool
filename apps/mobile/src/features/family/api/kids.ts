// The parent's kids: the list with their numbers (kids_progress_summary), the account
// functions (create-kid, update-kid, delete-kid, device-code, kid-sign-out) and the child's
// signed-in device (kid_sessions, readable by the parent under RLS).
import {
  PROGRESS_RPC,
  createKidResponse,
  deleteKidResponse,
  deviceCodeResponse,
  kidSignOutResponse,
  kidSummaryRow,
  schoolYearSchema,
  updateKidResponse,
  type CreateKidRequest,
  type CreateKidResponse,
  type DeviceCodeResponse,
  type KidSummaryRow,
  type SchoolYear,
  type UpdateKidRequest,
} from '@ig-skool/shared';
import { z } from 'zod';
import { db, dbError, functionParser, parseResult } from '@/lib/db';
import { callFunction } from '@/lib/functions';

export async function fetchKids(): Promise<KidSummaryRow[]> {
  const result = await db().rpc(PROGRESS_RPC.kidsSummary, {});
  return parseResult(z.array(kidSummaryRow), result, 'kids summary');
}

/** The child's school year (adr 0030), from their profile row, which the parent may read. */
export async function fetchKidSchoolYear(kidId: string): Promise<SchoolYear> {
  const result = await db().from('profiles').select('school_year').eq('id', kidId).single();
  return parseResult(
    z.object({ school_year: schoolYearSchema }).transform((row) => row.school_year),
    result,
    'kid school year',
  );
}

export function createKid(body: CreateKidRequest): Promise<CreateKidResponse> {
  return callFunction('create-kid', body, {
    parse: functionParser(createKidResponse, 'create-kid'),
  });
}

export async function updateKid(body: UpdateKidRequest): Promise<void> {
  await callFunction('update-kid', body, {
    parse: functionParser(updateKidResponse, 'update-kid'),
  });
}

export async function deleteKid(kidId: string): Promise<void> {
  await callFunction(
    'delete-kid',
    { kid_id: kidId },
    { parse: functionParser(deleteKidResponse, 'delete-kid') },
  );
}

export function requestDeviceCode(kidId: string): Promise<DeviceCodeResponse> {
  return callFunction(
    'device-code',
    { kid_id: kidId },
    { parse: functionParser(deviceCodeResponse, 'device-code') },
  );
}

/** When the child's one signed-in device signed in, or null when no device is signed in. */
export async function fetchKidDevice(kidId: string): Promise<{ startedAt: string } | null> {
  const { data, error } = await db()
    .from('kid_sessions')
    .select('started_at')
    .eq('kid_id', kidId)
    .maybeSingle();
  if (error) throw dbError(error, 'kid device');
  return data ? { startedAt: data.started_at } : null;
}

export async function signOutKidDevice(kidId: string): Promise<void> {
  await callFunction(
    'kid-sign-out',
    { kid_id: kidId },
    { parse: functionParser(kidSignOutResponse, 'kid-sign-out') },
  );
}
