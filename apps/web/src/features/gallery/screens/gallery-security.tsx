import { SecurityScreen, type Method, type SecurityActions } from '@/features/auth';
import { PanelShell, allNavItems } from '@/features/panel';
import { strings } from '@/strings';
import {
  mockChangePassword,
  mockRemoveMethod,
  mockSignOut,
  mockStartPhone,
  mockStartTotp,
  mockVerify,
} from '../api/mock-actions';
import { MOCK_IDS, mockPhoneEnrolment, mockUsers } from '../model/mock-data';

const totp: Method = { factorId: MOCK_IDS.totpFactor, kind: 'totp' };
const whatsapp: Method = {
  factorId: MOCK_IDS.phoneFactor,
  kind: 'whatsapp',
  maskedPhone: mockPhoneEnrolment.maskedPhone,
};
const setup = { startTotp: mockStartTotp, startPhone: mockStartPhone, finish: mockVerify };
const actions: SecurityActions = {
  changePassword: mockChangePassword,
  authenticator: setup,
  number: setup,
  removeMethod: mockRemoveMethod,
  signOutEverywhere: mockSignOut,
};

/** The Security page with mock data: both second steps, or one with a dialog open. */
function GallerySecurity({ state }: { state: 'both' | 'remove' | 'one' }) {
  const items = allNavItems(strings.panel.nav).filter((i) => i.area === 'admin');
  return (
    <PanelShell items={items} user={mockUsers.admin} signOut={mockSignOut} activeHref="">
      <SecurityScreen
        state={{ methods: state === 'one' ? [totp] : [totp, whatsapp], whatsappOn: true }}
        passwordContext={{ email: mockUsers.admin.email, firstName: 'Mona' }}
        actions={actions}
        initialOpen={state === 'remove' ? { remove: whatsapp } : null}
      />
    </PanelShell>
  );
}

export { GallerySecurity };
