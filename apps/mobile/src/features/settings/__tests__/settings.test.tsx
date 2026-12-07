import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { legalPages, legalUrl } from '@/lib/legal';
import { isDeleteConfirmed } from '../model/legal';
import { DeleteFamilyView } from '../screens/DeleteFamilyScreen';
import { SettingsView } from '../screens/SettingsScreen';

const words = strings.settings;

describe('legal links and the delete word', () => {
  it('builds links on the web panel, or none without it', () => {
    expect(legalUrl('https://igskool.example/', 'privacy')).toBe('https://igskool.example/privacy');
    expect(legalUrl(null, 'terms')).toBeNull();
    expect(legalPages('https://igskool.example')).toEqual(['privacy', 'terms']);
    expect(legalPages(null)).toEqual([]);
  });

  it('accepts the word whatever its case', () => {
    expect(isDeleteConfirmed(' delete ')).toBe(true);
    expect(isDeleteConfirmed('DELETE')).toBe(true);
    expect(isDeleteConfirmed('delet')).toBe(false);
  });
});

describe('SettingsView', () => {
  it('links to Security, the children and delete family, and confirms sign-out', async () => {
    const props = {
      name: 'Mona',
      notifications: null,
      legalPages: [] as const,
      onLegal: jest.fn(),
      onSecurity: jest.fn(),
      onChildren: jest.fn(),
      onSignOut: jest.fn(),
      signingOut: false,
      onDeleteFamily: jest.fn(),
    };
    await render(<SettingsView {...props} />);
    expect(screen.queryByText(words.legal)).toBeNull();
    await fireEvent.press(
      screen.getByRole('button', { name: `${words.security}, ${words.securityHint}` }),
    );
    expect(props.onSecurity).toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: words.children }));
    expect(props.onChildren).toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: words.deleteFamily }));
    expect(props.onDeleteFamily).toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: strings.home.signOut }));
    expect(props.onSignOut).not.toHaveBeenCalled();
    const buttons = screen.getAllByRole('button', { name: strings.home.signOut });
    await fireEvent.press(buttons[buttons.length - 1]!);
    expect(props.onSignOut).toHaveBeenCalled();
  });
});

describe('DeleteFamilyView', () => {
  it('deletes only after the word is typed', async () => {
    const onDelete = jest.fn();
    await render(
      <DeleteFamilyView onDelete={onDelete} deleting={false} error={null} onBack={jest.fn()} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: words.delete.submit }));
    expect(onDelete).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByLabelText(words.delete.type), 'delete');
    await fireEvent.press(screen.getByRole('button', { name: words.delete.submit }));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
