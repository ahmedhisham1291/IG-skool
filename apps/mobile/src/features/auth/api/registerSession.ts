import { AppError, registerSessionRequest, registerSessionResponse } from '@ig-skool/shared';
import { callFunction } from '@/lib/functions';
import { getDeviceId } from '@/lib/deviceId';
import type { KidDevice } from '../model/types';

export interface RegisterOptions {
  code?: string;
  sendWhatsapp?: boolean;
  /** The Turnstile pass of a WhatsApp code request, while Turnstile is on. */
  captchaToken?: string;
}

/**
 * Registers this device for the signed-in kid. The registered device passes at once; a new one
 * (and a kid's first device) needs the parent's code, which can also go to the parent's WhatsApp.
 */
export async function registerSession(options: RegisterOptions = {}): Promise<KidDevice> {
  const body = registerSessionRequest.parse({
    device_id: await getDeviceId(),
    ...(options.code ? { code: options.code } : {}),
    ...(options.sendWhatsapp ? { send_whatsapp: true } : {}),
    ...(options.sendWhatsapp && options.captchaToken
      ? { captcha_token: options.captchaToken }
      : {}),
  });
  return callFunction('register-session', body, {
    parse: (data) => {
      const parsed = registerSessionResponse.safeParse(data);
      if (!parsed.success) throw new AppError('internal', 'unexpected register-session answer');
      const answer = parsed.data;
      if (answer.status === 'registered') return { status: 'registered' };
      return {
        status: 'code_required',
        whatsappAvailable: answer.whatsapp_available,
        sentTo: answer.sent_to,
      };
    },
  });
}
