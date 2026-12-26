# 0126. IG-Skool is operated by a person

26 December 2026. The owner has no registered company and asked to remove the trade name the legal pages, the consent and the store texts used, and to be reached at `support@ig-skool.com`.

- Everything a user or a store reads says "IG-Skool is operated by Ahmed Hisham, an individual based in Giza, Egypt". The web app keeps the words and the address once, in `publisher` in `apps/web/src/strings.ts`; the privacy policy and the terms take them from there. The phone app shows neither: it links to those pages and shows the consent text of the server.
- The guardian consent is version `2026-12-26-4`. The stored earlier versions keep the old name, because a version is never edited: they are the record of what a parent accepted.
- `tooling/brand-guard` refuses the old name in user-facing files. It does not look for it in the migrations, which hold the stored versions.
- No street address, phone number or registration is stated. Whether Egyptian law asks an individual for more is a question for a lawyer (docs/RELEASE.md, step 1).
