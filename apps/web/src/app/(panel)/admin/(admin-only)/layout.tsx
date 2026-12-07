import { requireRole } from '@/features/access';

// People, reports and settings: admins only (CLAUDE.md, "Product rules": an editor manages
// content but not people). The proxy sends everyone else away first.
export default async function AdminOnlyLayout({ children }: LayoutProps<'/admin'>) {
  await requireRole(['admin']);
  return children;
}
