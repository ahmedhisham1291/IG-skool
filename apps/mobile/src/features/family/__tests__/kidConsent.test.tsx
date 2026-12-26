// The consent kept for a child: who gave it, and its words on request (docs/adr/0128).
import { fireEvent, render, screen } from '@testing-library/react-native';
import { formatDay } from '@/lib/format';
import { strings } from '@/strings';
import { KidConsent } from '../components/KidConsent';
import { sampleKidConsent } from '../model/samples';

const words = strings.family.kid.consent;
const day = formatDay(sampleKidConsent.accepted_at);

it('says that IG-Skool recorded it, and shows the words when asked', async () => {
  await render(<KidConsent consent={sampleKidConsent} />);
  expect(screen.queryByText(/Sample words/)).toBeNull();
  await fireEvent.press(screen.getByText(words.recorded(day)));
  expect(screen.getAllByText(/Sample words/).length).toBeGreaterThan(0);
  expect(screen.getByText(strings.family.consent.version(sampleKidConsent.version))).toBeTruthy();
});

it('says that the parent accepted it when they did', async () => {
  await render(<KidConsent consent={{ ...sampleKidConsent, recorded_by_admin: false }} />);
  expect(screen.getByText(words.accepted(day))).toBeTruthy();
  expect(screen.queryByText(words.recorded(day))).toBeNull();
});
