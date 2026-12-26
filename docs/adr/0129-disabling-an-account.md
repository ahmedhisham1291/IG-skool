# 0129 Disabling an account found abusing the service

- Status: accepted (the owner's decision of 26 December 2026)
- Date: 2026-12-26
- Work item: W247

## Context

An admin must be able to stop a parent or a kid when abuse is found, and undo it. `profiles.deactivated_at`, `admin_set_deactivated()` and a button on the person page existed already. Four things were missing: the kids of a deactivated parent kept their sessions and lessons, no reason was kept, an admin could be the target, and the person was told that their session had ended, without a hint of what to do.

## Decision

- **One rule of who is active**, `account_active(user)`: not disabled, and for a kid the parent not disabled either. `session_strength()` uses it, and `strong_session()` and `guard_call()` rest on that, so every table policy and every function refuses, also with a token made before. Nothing in the apps decides it.
- **Disabling a parent stops all their kids, without marking them.** The purpose is to stop abuse, and a family shares its codes. Because the kids' rows are not touched, enabling the parent restores exactly who was disabled before: a kid disabled on their own stays disabled. The people page shows such a kid as "Stopped with the parent".
- **At once.** Sessions of the person, and of a parent's kids, are ended in the same transaction, with the registered devices and any unused sign-in code. After enabling, a kid needs a new code. A video token already given by the video service runs out by itself within 2 hours; it cannot be renewed.
- **An attempt in progress is left as it is.** The guard refuses the submit before anything is read, so nothing is half marked. The clock of an exam runs on, and the attempt ends as any unfinished one.
- **What the person sees.** `kid-sign-in` answers as for a wrong code. An adult who signs in again with the right password gets `account_disabled`: "This account is not available. Please contact us at support@ig-skool.com." Only a live session gets that answer, so it tells a stranger nothing, and it names no reason.
- **A reason is required**, 3 to 300 characters, kept in `audit_log` with the admin and the time, and shown to admins on the person page. A repeat changes nothing, so the first reason stays.
- **Never an admin.** Neither the caller nor another admin can be the target; an admin's access is taken away with `set-role`.
- **The right to delete stays.** A disabled parent cannot sign in to delete the family, so they ask by email, which the privacy policy offers to everyone, and an admin runs "Delete family" (`admin-delete-family`). It works only for a disabled parent, asks for the word DELETE, and uses the same steps as `delete-family`.
- **A paid plan is neither cancelled nor refunded.** Money is decided by a person, not by this switch (docs/OPERATIONS.md, "Disabling an account").

## Options considered

- **Marking every kid when the parent is disabled.** Enabling could not tell which kids had been disabled on their own.
- **Banning the user in Supabase Auth.** It stops the password sign-in too, with Auth's own words, and would be a second source of the same fact.
- **Letting a disabled parent sign in only to delete.** Every function that signs a person in would need an exception for disabled accounts, in the one place that must have none.
