# 0127 Pro per kid: a family plan with seats, free lessons, website-only payment, up to 10 kids

- Status: accepted (built in stages; nothing changes for users until app_settings.free_period is turned off)
- Date: 2026-12-26
- Work items: W242 (this record, 10 kids, no free week), then W243 to W246 in the order below
- Replaces in ADR 0085: the whole of decision 2 (the free week and its memory), decision 7 (3 kids after the switch), the order of coverage in decisions 1 and 9, "the level must equal the number of kid profiles", "there is no choosing of covered kids", and selling in the iPhone app as the plan of record (decisions 3, 5 and 6, now a fallback). Everything else of 0085 stands.

## Context

The owner decided on 26 December 2026:

- A parent can add up to **10** kids.
- **Some lessons are free for every kid.** An admin chooses them in the panel, later.
- Every other lesson needs **Pro, for that kid**. A parent subscribes for specific kids of theirs and pays by card.
- **The free week is cancelled**; the free lessons replace it.
- **Payment is on the website only**, when Pro comes. For now everything stays free: `free_period` stays true, and **the first store release is entirely free**, so no payment question arises in its review.
- An admin can make any kid Pro and take it back.

What limits the design: the server already has one live subscription per family, plans with a `level`, prorated upgrades, a webhook route and a mock. No subscription exists anywhere yet, every plan is inactive, and no card provider is chosen. If Apple ever insists on its own purchase in the iPhone app, a customer there holds one subscription of a group at a time, so "one subscription per kid" could not be sold there.

## Decision

### Who sees a lesson

With `free_period` on: everyone sees everything, as today. With it off, a live lesson is open to a kid when **the lesson is free, or the kid has a current entitlement**. The rule lives in `can_access_lesson()` and nowhere else.

- `lessons.is_free` is **false by default, for every lesson that exists and every new one**: "Pro". Turning payments on therefore never opens something by accident, and the other way round: **the free lessons must be marked before `free_period` is turned off**, or a kid without Pro sees none.
- Only an admin changes it, on the lesson or for a whole chapter, and each change is in `audit_log`. Publishing from the repository never writes it.
- A chapter's exam is open with an entitlement, or when the chapter has live lessons and **all** of them are free. One Pro lesson closes it: the exam asks about the whole chapter.
- A parent opens every free lesson, and the others while at least one of their kids has access (0085, unchanged). A kid's year plays no part, because every kid sees every book (0112).

### Seats

- **A plan is a number of seats.** `plans.level` is that number, 1 to 10: level 1 covers one kid, level 4 covers four. Each is monthly or yearly, so 20 plans in place of 6. Levels 4 to 10 continue the owner's price of 500 EGP a month or 5,000 EGP a year for each kid, and stay inactive like the first six.
- **The parent never has to think in seats.** They choose kids, and the number of kids chosen is the plan. The words on screen are "Pro for Omar and Sara", not "level 2".
- **`pro_seats(kid_id, parent_id, assigned_at)`** says which kids hold one: a kid has at most one seat, and only from their own parent. `recompute_family_access()` writes the `pro` entitlements for the kids with a seat, the longest-held first, up to the level. A smaller plan that waits for the renewal names the kids who stay (`subscriptions.pending_kid_ids`); the others keep Pro to the renewal date. So `entitlements` stays the one source of access.
- **One request says it all: the kids and the period.** `billing-intent` and `web-change-plan` take no plan code; the number of kids is the plan. More kids than are paid for is charged now and may only add; fewer kids or another period waits for the renewal; other kids inside the plan is free and at once.
- **The chosen kids travel with the purchase.** The intent carries them, checked to be the caller's own, and the seats are written in the same transaction that applies the payment. The provider only ever knows the plan.
- **An empty seat is filled freely.** A seat is empty after a kid's account is deleted.
- **Moving a seat is limited: 2 moves in any 30 days for a family.** Taking a seat from a kid who keeps their account is a move. The limit allows a mistake and a change of mind in the same month, and stops ten kids taking turns on one seat. The count is kept in `pro_seat_moves`, checked under the family's lock.
- **Adding a kid is never blocked by the plan.** The new kid has the free lessons until the parent gives them a seat. `create-kid` no longer answers `upgrade_required`, and a plan no longer has to cover every kid.

### No free week

`create-kid` grants none, `delete-family` remembers none, and `TRIAL_MEMORY_KEY` is not read any more. Nothing is deleted: the rows of `entitlements` (kind `trial`), `family_billing` and `trial_memory` stay (a `trial_memory` row until its own `expires_at`, docs/DATA_MAP.md). **A free week already given keeps opening lessons until its own end date**, also if `free_period` were turned off before it. It is a promise already made, none lasts more than 7 days after this change reaches production, and ignoring it would need a new rule to take something away. No user, store or consent text ever named the free week, so none changes and there is no new consent version.

### An admin's grant

An entitlement of kind `grant` for one kid, with an optional end. It is a separate row from the paid one, so giving or removing it never touches a subscription or a seat, and a kid with both keeps the paid access when the grant is removed. The reason is written to `audit_log` only: a parent and a kid may read their entitlement rows, and must not find an internal note there.

### The family limit

`family.max_kids` is 10 now and may be 1 to 10. There is no second limit after the switch. Kids an admin adds to their own account are outside it (W243).

### Paying: on the website, and the apps say nothing about it

- Everything up to the provider is built behind `WebPaymentProvider` with the mock. Card details are typed on the provider's hosted page only: we have no card form and store no card data. Until a provider is chosen, `WEB_PAYMENT_PROVIDER` is unset, the plans are inactive and `free_period` is on: three locks, as in 0085.
- **The phone apps hold no purchase, no price, no word of upgrading or subscribing, and no link or sentence that leads to paying elsewhere.** A locked lesson says "Not included for you" and nothing more; "ask your parent", the wording of 0085, is gone because it hints at a purchase.
- Parents hear about Pro by email and on the website. No push and no in-app notification is about buying.
- **Apple's purchase stays the recorded fallback.** The pieces of 0085 for it (the `apple` provider value, `store_product_id`, the `apple` answer of `billing-intent`) stay switched off and untouched, for the case that Apple refuses an iPhone app whose Pro is sold on the web only. Seats fit it: one subscription group with a level per number of kids.

## Options considered

- **One provider subscription per kid on the web.** Closest to the owner's words, but a parent of three has three renewals, three failures and three refunds, nothing built today fits it, and the Apple fallback would need a second model.
- **Keep "the level equals the number of kids".** No table of seats, but it contradicts the decision: a parent of four could not pay for one.
- **A waiting time on each seat instead of a count of moves.** It punishes the honest mistake (the wrong child tapped) most.
- **Free by default, Pro when marked.** Kinder on the day of the switch, but a forgotten lesson would be given away without anyone noticing.

## Stages

1. W242: this record, the limit of 10, the free week removed, neutral words in the phone app.
2. W243: kids an admin adds to their own account or under a parent, and parents invited by an admin.
3. W244: an admin's grants.
4. W245: free lessons, the access rules, and the panel's Free or Pro choice.
5. W246: seats, the 20 plans and the choice of kids on the website, up to the provider line. `grant_free_week()` and `remember_family_trials()`, which W242 leaves answering "none" for the functions deployed before it, are dropped later, once production has run W242.

## Consequences

- An upgrade can no longer charge twice (0085, "left for the stage that connects a real provider"): one open upgrade for a subscription, applied only to the plan its price came from, and refunded when it could not be applied. Still open there: what happens to a second first payment for the same family (`duplicate`) and to a paid transaction that matches nothing. Whether we refund those by ourselves or through support is the owner's decision.
- The terms and the consent name no number of kids, so neither changes.
