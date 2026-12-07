// Next.js instrumentation: starts error monitoring on the server, and sends every error that
// escapes a page, a route handler, a server action or the proxy to the logger, by the kind of
// route and the error's class only (docs/adr/0024-error-monitoring.md).

import type { Instrumentation } from 'next';

import { logger } from '@/lib/logger';
import { requestFailure, startMonitoring } from '@/lib/monitoring';

export function register() {
  startMonitoring();
}

export const onRequestError: Instrumentation.onRequestError = (error, _request, context) => {
  logger.error('web.request_failed', requestFailure(error, context.routeType));
};
