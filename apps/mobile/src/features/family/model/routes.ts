// Where the parent's pages live (app/(parent)/(family)/parent/...).
import type { Href } from 'expo-router';

const kid = (kidId: string) => `/parent/kids/${encodeURIComponent(kidId)}`;

export const familyRoutes = {
  home: '/parent' as Href,
  kids: '/parent/kids' as Href,
  addKid: '/parent/kids/new' as Href,
  kid: (kidId: string) => kid(kidId) as Href,
  edit: (kidId: string) => `${kid(kidId)}/edit` as Href,
  deviceCode: (kidId: string) => `${kid(kidId)}/device-code` as Href,
  reports: (kidId: string) => `${kid(kidId)}/reports` as Href,
  mistakes: (kidId: string) => `${kid(kidId)}/mistakes` as Href,
  section: (kidId: string, sectionId: string) =>
    `${kid(kidId)}/section/${encodeURIComponent(sectionId)}` as Href,
  review: (kidId: string, attemptId: string) =>
    `${kid(kidId)}/review/${encodeURIComponent(attemptId)}` as Href,
};
