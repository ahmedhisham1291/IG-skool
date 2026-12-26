// Whether this parent was signed out because the account was opened somewhere else (docs/adr/0132).
import { db, dbError } from '@/lib/db';

/** The ended session's token still answers this one question until it runs out. */
export async function isSessionReplaced(): Promise<boolean> {
  const { data, error } = await db().rpc('my_session_replaced');
  if (error) throw dbError(error, 'my_session_replaced');
  return data === true;
}
