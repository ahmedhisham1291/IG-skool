'use server';

// Stand-ins for the Plan page in the gallery: every action answers after a pause and pays nothing.
import { galleryPause, guardGallery } from '@/lib/gallery';

const PAUSE_MS = 600;

export async function mockStartCheckout() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return { ok: true as const, data: { url: '/gallery/plan-running' } };
}

export async function mockChangePlan() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return {
    ok: true as const,
    data: {
      change: 'kids_changed' as const,
      level: 2,
      pending_level: null,
      renews_at: null,
      charged_cents: 0,
    },
  };
}

export async function mockCancelPlan() {
  guardGallery();
  await galleryPause(PAUSE_MS);
  return {
    ok: true as const,
    data: { status: 'cancelled' as const, access_ends_at: null, refunded_cents: 0 },
  };
}
