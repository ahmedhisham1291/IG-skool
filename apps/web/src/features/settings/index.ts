// Settings for admins: the free period, the exam defaults and the guardian consent text.
// Server-side exports are for route files; the screen takes the settings and its action as props.

export { saveSettings } from './api/actions';
export { getSettings } from './api/queries';
export { fromForm, toForm } from './model/form';
export type { SaveSettings } from './model/types';
export { SettingsScreen } from './screens/settings-screen';
export { settingsGallery } from './screens/gallery';
