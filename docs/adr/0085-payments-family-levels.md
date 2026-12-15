# 0085 Payments: one family subscription in three levels, a server free week, one entitlement table

- Status: accepted (built in stages; nothing changes for users until app_settings.free_period is turned off)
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
