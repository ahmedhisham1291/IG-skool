/** One thing an admin can do with an account: what it does, then its button. */
function ActionRow({ hint, children }: { hint: string; children: React.ReactNode }) {
  return (
    <li className="flex flex-col gap-3 border-b border-line py-4 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <p className="max-w-[440px] text-text-muted type-body">{hint}</p>
      {children}
    </li>
  );
}

export { ActionRow };
