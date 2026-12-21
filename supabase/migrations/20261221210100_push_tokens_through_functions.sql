-- Review of 21 December, night: a signed-in user could insert and update `push_tokens` rows
-- directly, past what register_push_token() holds (one token for a kid, ten for an adult, a token
-- moved from its previous owner, never held by two users). Neither app writes the table: both call
-- register_push_token() and unregister_push_token() (security definer). Direct inserts and updates
-- go; a user still reads and deletes their own rows.

drop policy "push_tokens: own insert" on public.push_tokens;
drop policy "push_tokens: own update" on public.push_tokens;
revoke insert, update on public.push_tokens from authenticated;
