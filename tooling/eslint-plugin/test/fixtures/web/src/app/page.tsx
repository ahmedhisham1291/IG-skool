// Violations: a route reaches into a feature's screens/ and imports Supabase directly.
import { createClient } from '@supabase/supabase-js';
import { Home } from '@/features/home/screens/Home';

export default function Page() {
  return [createClient, Home];
}
