# 0128 Families an admin adds

- Status: accepted (the owner's decisions of 26 December 2026)
- Date: 2026-12-26
- Work item: W243

## Context

For support, the owner wants an admin to add parents, add kids to the admin's own account or under a chosen parent, and make sign-in codes for any kid. An account an admin adds must be **active immediately**: a first design, in which the parent first accepted a pending request, was rejected. Two rules stay: no kid profile exists without a `consents` row, and an admin never sets, sees or sends a parent's password or code.

## Decision

- **A kid under a parent** (`admin-create-kid`) goes through the same code as `create-kid` (`_shared/new_kid.ts`): current consent version, family limit of 10, no kid left when a step fails. The kid is active at once. The admin ticks a statement, shown with the consent text, that the parent asked for this and agreed; without `parent_agreed: true` the call is refused.
- **The consent row tells the truth about itself.** `parent_id` is the parent, `method` is `admin` in place of `parent`, `recorded_by` is the admin. Clients cannot write `consents` at all, and `create-kid` refuses unknown fields, so a parent cannot forge such a row and an admin cannot pass one off as the parent's own.
- **The parent is always told.** A trigger on that consent row raises the `kid_added` notification, so no such kid can exist without it. An email goes out as well; if it fails, the kid stays and the failure is logged. The child's page, in the phone app and on the website, shows who recorded the consent, when, and its words (`kid_consent()`). The parent removes the child with the delete path that exists.
- **Kids of the admin's own account** use `create-kid`, `device-code`, `kid-sign-out`, `update-kid` and `delete-kid` as a parent does. `parent_id` is the admin, who accepts the consent for themselves. They are outside the family limit, which exists to stop one paying family from sharing, and they have no paid places. An admin with kids cannot be given another role, as a parent with kids cannot.
- **On another family's kid an admin has one power more: a code.** `device-code` takes any kid from an admin, with the same limits per kid; the code replaces the parent's unused one and is never shown again. Each is audited as `device_code.create_for_parent`, and the notification is raised in the same transaction. Its event points at the audit row, because an unused code may be replaced before the event is read. Changing, signing out or deleting another family's kid stays refused (`not_found`).
- **A parent an admin adds** (`invite-parent`) exists at once, so kids can be added before the first sign-in. Supabase Auth sends the link; the parent chooses the password and passes the second step like everyone. The link opens the website, so inviting is offered only while the parent area is on (`PARENT_WEB`).
- **What an admin learns about an address.** `invite-parent` says that an address already has an account. The People page finds accounts by email already, so this tells an admin nothing new, and a silent success would leave them waiting for an email that never comes.
- **A sign-up that is not confirmed is never invited.** Somebody typed its password, perhaps not the owner of the address. If the invitation confirmed that account, the password would work until the real parent chose a new one. `invite_target()` now says whether an account came from an invitation, and only such a one gets the link again.

## Consequences

- An admin's word stands for a parent's agreement. Whether that satisfies the law on children's data is a question for a lawyer, next to those in docs/adr/0104. The words of the consent did not change, so its version did not; the privacy policy and the terms did.
- An admin has no inbox, so the notifications about their own kids go to nobody.
- An app that has not taken the update yet does not know the two new kinds of notification.
