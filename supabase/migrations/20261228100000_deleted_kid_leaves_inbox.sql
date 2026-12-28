-- Finding 14-B1: a parent's inbox rows about a child ("Sam scored 35% in ...") name the child in the
-- text and in data.kid_id, but the only foreign key was to the row's owner, so they outlived the
-- child by up to 180 days. The child a row names is now a column with a foreign key of its own: the
-- row goes with the child, in the same transaction, whoever owns it and however the child is
-- deleted. A row written while the child is being deleted is refused, and its event tried again.

-- Once: the rows that name a child who is already gone. Every row that names a child has carried
-- data.kid_id since the first version of send-notification.
delete from public.notifications n
where n.data ->> 'kid_id' is not null
  and not exists (select 1 from public.profiles p where p.id::text = n.data ->> 'kid_id');

alter table public.notifications
  add column kid_id uuid generated always as ((data ->> 'kid_id')::uuid) stored,
  add constraint notifications_kid_id_fkey
    foreign key (kid_id) references public.profiles (id) on delete cascade;
comment on column public.notifications.kid_id is
  'The child the title or the body names, read from data.kid_id; null when it names none. The row is deleted with that child.';

-- Deleting a child reads its own rows only, not every inbox.
create index notifications_kid_idx on public.notifications (kid_id) where kid_id is not null;
