// The input of the Settings switch; the action parses it again on the server.

import { z } from 'zod';

export const weeklyEmailSchema = z.strictObject({ on: z.boolean() });
export type WeeklyEmailInput = z.infer<typeof weeklyEmailSchema>;
