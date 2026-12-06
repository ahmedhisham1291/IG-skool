'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';

import { strings } from '@/strings';
import { useToast } from '@/ui/toast';
import { NOTICE_PARAM, readNotice } from '../model/notices';

const MESSAGES = {
  two_step_on: strings.auth.setup.done,
  password_saved: strings.auth.password.saved,
} as const;

/** Shows the `?notice=` of the URL once as a toast, then removes it from the address. */
function NoticeToast() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const notice = readNotice(params.get(NOTICE_PARAM));

  React.useEffect(() => {
    if (!notice) return;
    toast({ title: MESSAGES[notice], tone: 'success' });
    const rest = new URLSearchParams(params);
    rest.delete(NOTICE_PARAM);
    const query = rest.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [notice, params, pathname, router, toast]);

  return null;
}

export { NoticeToast };
