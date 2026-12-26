'use client';

import { strings } from '@/strings';
import { Button } from '@/ui/button';

export type ResetChannel = 'email' | 'whatsapp';

/** Where the reset code goes (docs/adr/0130). Shown only while WhatsApp is offered. */
function ChannelChoice({
  value,
  onChange,
}: {
  value: ResetChannel;
  onChange: (value: ResetChannel) => void;
}) {
  const t = strings.auth.reset;
  return (
    <div role="group" aria-label={t.channel} className="mb-6 grid grid-cols-2 gap-3">
      {(['email', 'whatsapp'] as const).map((channel) => (
        <Button
          key={channel}
          type="button"
          variant={channel === value ? 'primary' : 'secondary'}
          aria-pressed={channel === value}
          onClick={() => onChange(channel)}
        >
          {t.channels[channel]}
        </Button>
      ))}
    </div>
  );
}

export { ChannelChoice };
