// The parent's kids: the list with their numbers (kids_progress_summary), and the account
// functions of W03 (create-kid, update-kid, delete-kid, device-code).
import {
  PROGRESS_RPC,
  createKidResponse,
  deleteKidResponse,
  deviceCodeResponse,
  kidSummaryRow,
  updateKidResponse,
  type CreateKidRequest,
  type CreateKidResponse,
  type DeviceCodeResponse,
  type KidSummaryRow,
  type UpdateKidRequest,
} from '@ig-skool/shared';
import { z } from 'zod';
import { db, functionParser, parseResult } from '@/lib/db';
import { callFunction } from '@/lib/functions';

export async function fetchKids(): Promise<KidSummaryRow[]> {
  const result = await db().rpc(PROGRESS_RPC.kidsSummary, {});
  return parseResult(z.array(kidSummaryRow), result, 'kids summary');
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
