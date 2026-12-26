-- One WhatsApp number per account (docs/adr/0123). The rule holds for verified numbers only: a
-- number becomes phone_e164 after its code was checked, so nobody can hold a number they do not
-- control. A pending number is no claim: any number of accounts may have the same one pending,
-- the first to prove it gets it, and confirm_second_step() raises 23505 for the others, which
-- two-step-whatsapp answers as phone_taken.
create unique index whatsapp_steps_phone_key on public.whatsapp_steps (phone_e164);
comment on index public.whatsapp_steps_phone_key is
  'A verified WhatsApp number belongs to one account. Pending numbers are not unique on purpose.';
