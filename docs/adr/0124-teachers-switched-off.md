# 0124: Teachers and classes are switched off, not removed

Date: 2026-12-26. Decided by the owner: "There is no teachers at all will use this app or website, only parents, admin, kids."

## Decision

One switch, `feature.teachers` in `app_settings`, off by default and on every project (migration `20261226200000`). Nothing is deleted: the tables, the `teacher` role, its policies and helpers, the screens and their tests stay.

While it is off:

- **Panel.** No Classes page or menu item, no "Invite a teacher" or "Resend invite", no Teachers tab on People, no class filter on Attachments. `/admin/classes` is not found; the `/teacher` area says that nothing is here.
- **Phone.** The teacher area shows a neutral page with Sign out.
- **Server.** `invite-teacher` and `set-role` (to `teacher`) answer `feature_off`. Restrictive policies refuse inserts into `classes` and `class_members` from any signed-in session, admins too, and since `20261226231100` also an update of `class_members` and a new teacher in `classes.teacher_id`; the panel's actions refuse first. Taking the role away, renaming a class, deleting a class and removing a kid from one still work.
- **Texts.** The words about teachers in shared screens, notifications, the invite email, the legal pages, the guardian consent (version `2026-12-26-3`, `20261226170100`) and the store texts are gone for good, not switched.

`teacher_mode` (the phone's class list) stays a second switch that counts only when this one is on.

## Limits

- An account that already has the role keeps it: it can sign in, and row-level security still lets it read its own classes. Deactivate it on People, or change its role with `set-role`. People still calls such a person "Teacher".
- `content_open_for()` still opens content to teachers after the free period (docs/adr/0085). It was left as it is, since nobody can become a teacher.
- The `editor` role is untouched. No screen invites an editor or gives a role, so there was nothing to hide; People keeps its Editors tab.

## Turning teachers back on

1. In the project's SQL editor: `update public.app_settings set value = 'true' where key = 'feature.teachers';`. The apps follow within 10 minutes. From then on Settings, Features lists the switch, so an admin can turn it off there.
2. Before inviting anyone, put teachers back into the privacy policy, the terms, the guardian consent (a new version) and the store texts: each says who sees a child's data. The words are in the change that added this record.
