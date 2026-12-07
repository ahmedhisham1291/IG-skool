// health takes no input: any query parameter is refused, like an unknown field elsewhere.
import { z } from 'zod';

export const healthQuery = z.object({}).strict();

/** What an uptime monitor reads. No version, host, configuration or error detail. */
export interface HealthReport {
  status: 'ok';
  checks: { database: 'ok' };
  time: string;
}
