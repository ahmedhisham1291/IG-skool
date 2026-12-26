# 0130 Families an admin adds

- Status: accepted (the owner's decisions of 26 December 2026)
- Date: 2026-12-26
- Work item: W243

## Context

For support, the owner wants an admin to add parents, add kids to the admin's own account or under a chosen parent, and make sign-in codes for any kid. An account an admin adds must be **active immediately**: a first design, in which the parent first accepted a pending request, was rejected. Two rules stay: no kid profile exists without a `consents` row, and an admin never sets, sees or sends a parent's password or code.

## Decision

- **A kid under a parent** (`admin-create-kid`) goes through the same code as `create-kid` (`_shared/new_kid.ts`): current consent version, family limit of 10, no kid left when a step fails. The kid is active at once. The admin ticks a statement, shown with the consent text, that the parent asked for this and agreed; without `parent_agreed: true` the call is refused.
- **The consent row tells the truth about itself.** `parent_id` is the parent, `method` is `admin` in place of `parent`, `recorded_by` is the admin. Clients cannot write `consents` at all, and `create-kid` refuses unknown fields, so a parent cannot forge such a row and an admin cannot pass one off as the parent's own.
- **The parent is always told.** A trigger on that consent row raises the `kid_added` notification, so no such kid can exist without it. An email goes out as well; if it fails, the kid stays and the failure is logged. The year, the consent, the audit row and the notice are one transaction (`record_new_kid()`), and the database itself marks the consent: an admin adding to a parent's family can only be `admin`. The child's page, in the phone app and on the website, shows who recorded the consent, when, and its words (`kid_consent()`). The parent removes the child with the delete path that exists.
- **Kids of the admin's own account** use `create-kid`, `device-code`, `kid-sign-out`, `update-kid` and `delete-kid` as a parent does. `parent_id` is the admin, who accepts the consent for themselves. They are outside the family limit, which exists to stop one paying family from sharing, and they have no paid places. An admin with kids cannot be given another role, as a parent with kids cannot.
- **On another family's kid an admin has one power more: a code.** `device-code` takes any kid from an admin; the code replaces the parent's unused one and is never shown again. **No code is made that the parent is not told of**: an email goes out before the code exists, and when it cannot, the notification must be on; with neither, the answer is `not_configured` and nothing changes, whatever `feature.notifications` says. The code, its audit row (`device_code.create_for_parent`) and the notification are one transaction (`issue_kid_code()`), so the parent's unused code is lost only when the new one exists. Support has a budget of its own for each kid, the size of the parent's (3 in 15 minutes, 10 a day) and shared by all administrators: it cannot use up the parent's, and taking turns gives at most the two together. Its event points at the audit row, because an unused code may be replaced before the event is read. Changing, signing out or deleting another family's kid stays refused (`not_found`).
- **A parent an admin adds** (`invite-parent`) exists at once, so kids can be added before the first sign-in. Supabase Auth sends the link; the parent chooses the password and passes the second step like everyone. The link opens the website, so inviting needs two switches: `PARENT_WEB` on the website and `feature.parent_invites`, off by default, which `invite-parent` checks, because a function cannot read the website's variables. The link says that it is a parent's, and while the area is closed its page holds it back without spending it.
- **What an admin learns about an address.** `invite-parent` says that an address already has an account. The People page finds accounts by email already, so this tells an admin nothing new, and a silent success would leave them waiting for an email that never comes.
- **A sign-up that is not confirmed is never invited.** Somebody typed its password, perhaps not the owner of the address. If the invitation confirmed that account, the password would work until the real parent chose a new one. `invite_target()` now says whether an account came from an invitation, and only such a one gets the link again.

- **The address is the only lock until the parent finishes.** Whoever opens the link owns the account and the children in it. The panel asks for the address twice and warns before a child is added under a parent who has not signed in yet. A public sign-up on such an address gives its password nothing (the flow test proves it).
- **An older app never receives a kind of notification it does not know.** Its whole inbox would fail on one. `my_notifications()` and `unread_notification_count()` take the kinds the app knows (`p_kinds`); without them they answer the four kinds of before. From now on the app also leaves out a row of an unknown kind. A parent on an older build still gets the push and the email, and finds the notice in the inbox after the update.
- **The consent has a new version, 2026-12-26-5.** The one before said that only the parent chooses the child's details and makes the code. No parent has an account yet, so nobody is asked again.

## Consequences

- An admin's word stands for a parent's agreement. Whether that satisfies the law on children's data is a question for a lawyer, next to those in docs/adr/0104.
- An admin has no inbox, so the notifications about their own kids go to nobody. A code another admin makes for such a kid is told by email only, and not made without it.
- A parent reads that an administrator recorded the consent, not which one: `consents.recorded_by` has no grant for signed-in users.
