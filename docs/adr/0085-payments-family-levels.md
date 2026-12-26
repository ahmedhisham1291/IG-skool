# 0085 Payments: one family subscription in three levels, a server free week, one entitlement table

- Status: accepted (built in stages; nothing changes for users until app_settings.free_period is turned off). The free week, who a plan covers, the family limit and where parents pay are replaced by [0127](0127-pro-per-kid-with-seats.md)
- Date: 2026-12-15
- Work items: W140 (schema and access), W141 (free week and family limit); later stages follow the design

## Context

The owner decided on 15 Dec 2026:
- Parents pay on the iPhone with Apple's in-app purchase, and on the web panel by card or Apple Pay.
- The subscription is **per parent (family)**, in three levels: Pro 1, Pro 2 and Pro 3 for 1, 2 or 3 kids. Each is monthly or yearly, and one price covers every school year.
- Prices: 500 EGP a month or 5,000 EGP a year per kid, so Pro 1 = 500 / 5,000, Pro 2 = 1,000 / 10,000, Pro 3 = 1,500 / 15,000.
- **The level must equal the number of kid profiles.** A parent on Pro 1 moves up to add a second kid; moving down needs a profile deleted first. There is no choosing of covered kids.
- Each of a family's first 3 kid profiles (for life) is free for 7 days from its creation. A kid added while on Pro still gets its free week if the family has one left; the move up is due by the end of that week.
- A kid whose access ended sees "ask your parent", never a purchase screen.
- Confirmed at 07:15: at most 3 kids per family once payments start (bigger families keep their profiles but come down to 3 before buying); existing kids get a fresh free week at the switch, counting toward the 3; a parent may watch lessons while at least one of their kids has access, teachers always; web prices equal Apple's; web refunds: cancel any time with access to the end of the paid period, a full refund within 14 days of a first payment or a yearly renewal, none after; Apple decides refunds of Apple purchases.

What exists today and constrains the design:
- Apple allows one active subscription per subscription group per Apple ID.
- Stripe is not available to an Egyptian business.
- The web panel is staff only.
- `plans`, `subscriptions` and `entitlements` exist unused.
- `can_access_lesson()` opens content only while `app_settings.free_period` is true.
- A family may have 8 kids (`check_family_kid_limit()`).
- `docs/WORK_ITEMS.md` held "Payment through RevenueCat" for after launch.

## Decision

1. **Access has one source: `entitlements`**, per kid (`kind` trial, pro or grant), written only by Edge Functions with the service role.
   - One SQL routine rebuilds a family's `pro` rows from the active subscription (level, period end, grace, pending downgrade) and the kids in order of profile creation. The first *L* kids are covered; creation order matters only in the short windows where the level is below the number of kids.
   - `can_access_lesson()`, `can_access_section()` and the unit-test check call one helper.
   - `free_period` stays the master switch, so nothing changes until it is turned off.
2. **The free week is ours, not Apple's.** `create-kid` grants it while `family_billing.trials_used < 3`; the counter survives `delete-kid`.
   - On Pro with no free week left and too low a level, `create-kid` answers `billing.upgrade_required`.
   - After a family is deleted, a keyed hash of the email (and the Apple or Google subject, and a verified WhatsApp number) keeps the count for 12 months.
   - This memory runs whenever `TRIAL_MEMORY_KEY` is set, whatever `free_period` says (`delete-family`, `_shared/trial_memory.ts`). The key is set on production only after a privacy policy version that names these hashes is published (docs/SETUP.md, step 3a of the second step's secrets).
   - No Apple introductory offers are configured.
3. **On Apple, one subscription group "IG Skool Pro" with six products** (Pro 3, Pro 2, Pro 1 at levels 1–3, each monthly and yearly).
   - Upgrades are immediate with Apple's prorated refund; downgrades and monthly↔yearly changes apply at renewal.
   - Family Sharing, multiseat and introductory offers are off.
   - The purchase carries a server-issued `appAccountToken`; the server binds `originalTransactionId` to the family. One active Pro per family; another family's transaction is refused on restore.
4. **On the web, the same three levels as one provider subscription per family**, through a `WebPaymentProvider` port: Paymob first, Geidea as the fallback, a mock for tests.
   - Upgrades are immediate with a prorated charge; downgrades apply at renewal.
   - Webhooks are checked by signature, a 24-hour freshness bound on the signed time, a replay table, and a fetch from the provider's API before anything is written.
   - A family cannot hold Pro on both routes.
5. **The phone uses expo-iap and our own verification** of App Store signed transactions and Server Notifications V2, not RevenueCat (a third party holding family purchase data). This replaces "Payment through RevenueCat" in `docs/WORK_ITEMS.md`.
6. **Purchase screens exist only in the parent account**, behind `feature.payments`. The iPhone app never mentions or links to web payment (Egypt storefront, guidelines 3.1.1(a) and 3.1.3).
7. **Family kid limit** becomes the setting `family.max_kids`: 8 until the switch, 3 after it, if the owner confirms. Existing families with more kids keep their profiles; by default they must delete down to 3 before buying Pro.

8. **Who sees content with `free_period` off** (`content_open_for()`): editors and admins as before; teachers always; a kid while it holds a current entitlement; a parent while at least one of their kids does. Lessons still need to be live and of the kid's year.
9. **Coverage in `recompute_family_access()`**: the family's best subscription in status active, in_grace, billing_retry, cancelled or duplicate, still inside its period (or grace) gives the level. Active and grace statuses cover to the later of the period end and the grace end; cancelled covers to the period end only. A pending lower level ends the kids above it at the renewal date. Kids are counted by profile creation (`created_at`, then id).
10. **Kids never read a plan or a price**: the plans read policy excludes the kid role.

## Rejected

- **One subscription group per kid ("child places")**: it allowed separate payment per kid, but needed 16 products and a per-place mapping, iPhone Settings showed "child place N", and App Review acceptance was unconfirmed.
- **A parent's choice of which kids a level covers**: the owner wants the level to equal the number of kids.

## Consequences

- New functions (`billing-state`, `billing-intent`, `apple-transaction`, `apple-notifications`, `web-checkout`, `web-change-plan`, `web-cancel`, `web-billing-webhook`, `billing-jobs`, `billing-grant`) join the CLAUDE.md list.
- New tables `family_billing`, `trial_memory`, `billing_intents` and `billing_events`; the last three are service-role only.
- The phone needs one new native build for expo-iap; later payment changes go over the air.
- The web panel gains a parent area (sign-in with the second step, a Plans page).
- A not-paying family with two kids must buy Pro 2 when the first free week ends, even while the second kid is still free.
- Android later maps directly to Google Play Billing base plans and plan changes.

## Stage P3 (W142): the web route on the server, behind a provider port

Built: `billing-intent` (web only; `apple` answers not_configured until P5), `web-checkout`, `web-change-plan`, `web-cancel`, `web-billing-webhook`; the `WebPaymentProvider` port with a mock; `billing_payments`; `web_billing_apply()` and `web_billing_schedule()`. The Paymob adapter is not built: the owner has no merchant account and the sandbox questions of design 6.1 are open.

Choices:
1. **Three locks keep it invisible.** `free_period` stays true (access answers do not change, proven by pgTAP against a snapshot of every answer); the six Pro plans stay inactive and `billing-intent` and `web-checkout` sell only active plans (`feature_off`); `WEB_PAYMENT_PROVIDER` is unset on the hosted projects, so every new function answers `not_configured`. The mock is accepted only on the local stack, like `WHATSAPP_MOCK_CODE`; `paymob` is refused until its adapter exists. No `feature.payments` switch is added yet: it gates entry points, and P3 has none (P4 adds it with the first screen).
2. **Every charge we start has an intent with its expected amount**: a new subscription (the plan's price) or an upgrade (the prorated difference, computed by the server from the database's prices, `prorateUpgrade()` in `packages/shared`). The provider returns the intent id as `merchant_ref`; a renewal carries only the provider's subscription id and must equal the price of the plan it renews at (a waiting change first). A payment that matches nothing is recorded as `mismatch` in `audit_log` and opens nothing; the owner refunds it from the provider's dashboard.
3. **Webhooks**: the size and a per-address limit, then the signature over the raw body, then the signed time (at most 24 hours old, at most 5 minutes ahead), then the transaction is fetched from the provider's API and only that is used. `web_billing_apply()` records the event id in `billing_events` and applies in one database transaction with the family locked; a transaction already in `billing_payments` is never applied twice, so a replay, a second event about the same transaction, or the confirmation of a charge the function already applied are all `duplicate`. Late arrivals: a failure older than the last applied event is ignored; renewals only lengthen the period; a refund seen before its payment uses up the intent so the payment cannot open anything later. A transaction of the other environment (sandbox in production) is `ignored`.
4. **An intent pays once, even after it expired.** The 30 minutes bound starting a checkout; a payment that completes later is still honoured, because the money was taken.
5. **Plan changes** (`planChange()` in `packages/shared`): a higher level in the same period is charged now and keeps the renewal date; a lower level or a change of period waits for the renewal; choosing the current plan takes a waiting change back. Every target must cover every kid. A family in grace must settle the renewal before moving up.
6. **Cancel and refund** (owner, 07:18): `web-cancel` stops renewals and access runs to the period end (`cancelled`). With `refund`, only within 14 days of a first payment or a yearly renewal (`refundablePayments()`), that payment and the upgrades paid after it are refunded in full and access ends at once (`refunded`); otherwise `refund_closed` and nothing changes. A refund made in the provider's dashboard arrives by webhook and also ends access at once.
7. **While a cancelled subscription still runs, the family cannot buy a new one** (`conflict`); it buys again after the period ends.
8. **A second web subscription from a race** (two checkouts paid) is stored as `duplicate`, as for Apple; telling the parent is P7.
9. New error codes: `level_too_low`, `too_many_kids`, `plan_elsewhere`, `refund_closed`. The phone's text for `plan_elsewhere` is the design's neutral "managed outside this app", with no link and no word about paying elsewhere.
10. **The phone asks `billing-state` for the signed-in kid's own outline only** (review of 15 December). `billing-state` answers a parent or a kid; a teacher opening a kid's page got `forbidden` once `free_period` was off, and the whole page failed. Another user's outline (a teacher's kid page) shows the lessons as open and leaves every access decision to RLS and the functions, as before; it never showed a lock to anyone but the kid.

Left for later stages: the Paymob adapter and its sandbox checks; the web Plans page, `feature.payments` and the mock checkout page (P4); `delete-family` cancelling a web subscription at the provider, and payments of a deleted family (P4 or P7; no subscription can exist while the plans are inactive); reminders, expiry after grace and reconciling silent subscriptions (P7); whether `billing_payments` must outlive a deleted family for tax records (accountant, P8).

Also left for the stage that connects a real provider (review of 15 December, confirmed, not fixed in P3 because no charge can happen yet):
- **An upgrade can charge twice, or charge without applying.** Two `web-change-plan` calls at once (a double tap) each make an upgrade intent and each charge the card; `web_billing_paid_intent()` applies an upgrade without checking that the subscription is still on the plan the price was computed from (the intent holds no source plan), so both apply and two upgrade payments are stored. An upgrade charged while `web-cancel` runs answers `mismatch` after the money was taken, with no refund. Needed: the source plan on the intent and `mismatch` unless the subscription is still on it; at most one open upgrade intent per subscription, checked under the subscription's row lock; a refund through the provider port when a charge succeeded and its apply did not.
- **A paid transaction answered `mismatch` or `ignored` is neither refunded nor stopped.** A second checkout paid for an intent already used leaves no `billing_payments` row and a provider subscription that keeps renewing as `unknown`. A `duplicate` subscription cannot be cancelled through `web-cancel` (`coveringSubscription` and `web_billing_schedule()` see only live or cancelled ones), and `web_billing_renewed()` ignores it, so its later charges are not recorded. Whether to refund by itself or through support is the owner's decision.

## Review 15 December: paid places follow the kids

`recompute_family_access()` ran only on provider events, so with `free_period` off a kid added to a paying family had only its free week (or nothing) until the next renewal, and a deleted kid's place did not move. `grant_free_week()`, which `create-kid` calls for every kid, now ends on every path by recomputing the family; `delete-kid` recomputes after the kid is gone. If that last call fails, the deletion stands (a retry would answer not_found), the failure is logged by event name, and the family's next kid change or provider event recomputes it. No trigger on `profiles`: it would also fire inside the cascade of a whole family's deletion. Every path locks the parent's `profiles` row first, then `family_billing`, then `subscriptions`, then the family's kid rows. `recompute_family_access()` takes a key-share lock on the kid rows (by id) right after the parent's row and before it touches `entitlements`. A kid deletion locks only the kid's own rows, so the recompute either waits for a deletion already under way and no longer sees the kid, or the deletion waits for the recompute to commit. Without that lock, the recompute and the deletion could deadlock, or the recompute's foreign-key check could fail.

## Review 20 December night: a kid that create-kid undoes gives its free week back

`create-kid` deletes the new kid when a step after its auth user fails. When `grant_free_week()` committed and only its answer was lost (a timeout, a dropped connection), the deletion took the kid's trial row with it and left `family_billing.trials_used` one higher: the family lost one of its three free weeks for life for a kid that was never made. `create-kid` now calls `revoke_free_week(parent, kid)` (service role only) before it deletes the kid. It takes the same locks as the grant (the parent's `profiles` row, then `family_billing`), removes the kid's `free_week` trial row and only then lowers `trials_used` by one, never below 0. With no such row (the grant never ran, found no week left, or the revoke ran already) it changes nothing, so it is called on every failure, and a second call or one waiting on the lock gives nothing back twice. A count that started from `trial_memory` goes back to the remembered number. A kid of another parent is refused. If the revoke fails, the kid is still deleted and the failure is logged by event name. A grant that is still queued when the kid is deleted cannot commit afterwards (it refuses a kid that is gone), but one that commits between the revoke and the deletion still costs a week; that window is two calls wide and is accepted. While a lost grant is outstanding, a concurrent `create-kid` of the same family may see the higher count and give its kid no week.
