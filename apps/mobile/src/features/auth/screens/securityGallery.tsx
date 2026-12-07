// Security screen states for the development gallery (W24), with mock data only.
import type { GalleryEntry } from '@/ui';
import { strings } from '@/strings';
import { maskPhone } from '../model/phone';
import { SAMPLE_PASSPHRASE } from '../model/samples';
import type { Method } from '../model/security';
import { SecurityView, type SecurityViewProps } from './SecurityScreen';

const noop = () => undefined;
const g = 'Security';
const totp: Method = { kind: 'totp', maskedPhone: null };
const whatsapp: Method = {
  kind: 'whatsapp',
  maskedPhone: maskPhone('+201001234821'),
};

const base: SecurityViewProps = {
  methods: { status: 'ready', methods: [totp, whatsapp] },
  whatsappOn: true,
  context: { firstName: 'Mona' },
  onChangePassword: noop,
  changing: false,
  passwordError: null,
  passwordSaved: false,
  onAddTotp: noop,
  onWhatsapp: noop,
  onRemove: noop,
  removing: false,
  removeError: null,
  onRetry: noop,
  onSignOutEverywhere: noop,
  signingOut: false,
  onBack: noop,
};

export const securityGallery: GalleryEntry[] = [
  {
    id: 'security',
    title: 'Security, both second steps',
    group: g,
    render: () => <SecurityView {...base} />,
  },
  {
    id: 'security-one',
    title: 'Security, one second step, current password wrong',
    group: g,
    render: () => (
      <SecurityView
        {...base}
        methods={{ status: 'ready', methods: [whatsapp] }}
        passwordError={strings.security.currentWrong}
        initial={{ current: 'not it', password: SAMPLE_PASSPHRASE }}
      />
    ),
  },
  {
    id: 'security-last-step',
    title: 'Security, the last second step cannot go',
    group: g,
    render: () => (
      <SecurityView
        {...base}
        methods={{ status: 'ready', methods: [whatsapp] }}
        totpOn={false}
        initialConfirm={whatsapp}
        removeError={strings.errors.last_step}
      />
    ),
  },
  {
    id: 'security-loading',
    title: 'Security, loading',
    group: g,
    render: () => <SecurityView {...base} methods={{ status: 'loading' }} />,
  },
  {
    id: 'security-remove',
    title: 'Security, remove a second step',
    group: g,
    render: () => <SecurityView {...base} initialConfirm={whatsapp} />,
  },
  {
    id: 'security-everywhere',
    title: 'Security, sign out everywhere',
    group: g,
    render: () => <SecurityView {...base} initialConfirm="everywhere" />,
  },
];
