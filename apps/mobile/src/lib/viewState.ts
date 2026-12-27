// What a screen shows for a server read: loading, an error with Retry, or the data. Views take
// this as a plain prop, so the gallery can show every state with mock data.
import { toAppError, type ShownError } from '@ig-skool/shared';
import { showError } from './errors';

export type ViewState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string | ShownError; offline: boolean; retrying: boolean }
  | { status: 'ready'; data: T };

interface QueryLike<T> {
  data: T | undefined;
  error: unknown;
  isFetching: boolean;
}

/** A TanStack query as a view state, with the error in the user's words. */
export function toViewState<T>(query: QueryLike<T>): ViewState<T> {
  if (query.data !== undefined) return { status: 'ready', data: query.data };
  if (query.error) {
    return {
      status: 'error',
      message: showError(query.error),
      offline: toAppError(query.error).code === 'network',
      retrying: query.isFetching,
    };
  }
  return { status: 'loading' };
}
