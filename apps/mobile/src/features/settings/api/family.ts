// delete-family (W03): the parent's account, every kid and all their data.
import { deleteFamilyResponse } from '@ig-skool/shared';
import { functionParser } from '@/lib/db';
import { callFunction } from '@/lib/functions';
import { DELETE_WORD } from '../model/legal';

export async function deleteFamily(): Promise<void> {
  await callFunction(
    'delete-family',
    { confirm: DELETE_WORD },
    { parse: functionParser(deleteFamilyResponse, 'delete-family') },
  );
}
