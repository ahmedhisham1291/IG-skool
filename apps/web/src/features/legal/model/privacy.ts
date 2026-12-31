// Privacy policy. In force without a lawyer's review (the owner's decision, W55; docs/adr/0059),
// written on the safe side (W173, docs/adr/0104): it names only what the code collects at launch.
// The review(...) notes are internal questions for a later legal review: the page never shows them.
import { strings } from '@/strings';
import { list, p, review, type LegalDocument } from './document';

const { operator, email } = strings.publisher;

export const privacyPolicy: LegalDocument = {
  slug: 'privacy',
  title: 'Privacy policy',
  summary:
    'What IG-Skool collects about parents and children, why, who helps us run the service, how long we keep it, and how to see, correct or delete it.',
  version: '2026-12-31',
  sections: [
    {
      id: 'about',
      heading: 'About this policy',
      blocks: [
        p(
          `IG-Skool is an app for learning maths from Year 7 to Year 12, with lesson videos, notes, quizzes and exams. IG-Skool is operated by ${operator} ("we"), who decides how the data described here is used. This policy applies to the IG-Skool phone app and web panel; its version and date are shown at the top of this page.`,
        ),
        p(
          'IG-Skool is offered in Egypt. Many of its users are children, so we collect as little as we can: only what the lessons, the progress and the safety of accounts need.',
        ),
        p(`Questions about privacy go to ${email}.`),
        review(
          'For the lawyer: IG-Skool is operated by an individual, not a company. Confirm that the name is the full legal name, that an individual may be the data controller on these words, and whether a full street address or a data protection officer must be stated here.',
        ),
      ],
    },
    {
      id: 'who',
      heading: 'Who uses IG-Skool',
      blocks: [
        list(
          'Parents and legal guardians, who create a family account and the accounts of their children. An administrator may open a parent account by an invitation to the parent’s email address.',
          'Children aged about 11 to 18 (Year 7 to Year 12), who learn with the account their parent made for them, or that an administrator added at the parent’s request. Children cannot create an account themselves.',
          'Our own staff, who prepare the lessons and look after accounts.',
        ),
      ],
    },
    {
      id: 'collect',
      heading: 'What we collect and why',
      blocks: [
        p('From parents:'),
        list(
          'Email address and password, to create the account and sign in. The password is stored only in a scrambled form (a hash) that cannot be read back.',
          'Name, if an administrator entered it when they invited you, or if Apple or Google shared it with us: to show it to you in the app and on the website, and so that our administrators know whose account it is. We do not ask for a name when you sign up.',
          'If your account has a second sign-in step, as our staff’s accounts do: the key your authenticator app shares with us, stored encrypted.',
          'If you sign in with Apple or Google: the account identifier, email address and name they share with us. Children never use these.',
          'Your acceptance of the guardian consent, with its version and time, as a record that you agreed before a child account was made. When an administrator adds a child at your request, the record says that the administrator confirmed your agreement.',
          'Notification settings and, if you allow notifications, a push token for your phone.',
        ),
        p('From children, through the account the parent creates:'),
        list(
          'A username, a first name and the school year the parent chooses. The username is shown over the lesson video. We do not ask a child for an email address, a phone number, a password, a photo or a date of birth.',
          'Learning records: how much of each lesson video was watched, quiz and exam answers, the questions a hint was read on, scores, grades, completed lessons, study points and the answers of a starting test, and what a parent or child sets for studying: a weekly goal, a reminder, the date of a school exam and a gift the parent promises. These are the service itself: they show progress to the child and the parent.',
          'Files and links our staff add for that one child.',
          'A scrambled form of a random identifier that the app creates for the phone the child signs in on (not a hardware or advertising identifier), so that a child is signed in on one phone at a time.',
          'The one-time sign-in codes that the parent, or an administrator helping them, creates (8 digits, valid for 10 minutes, used once), kept only in a scrambled form.',
          'Notifications in the app and, if allowed, a push token.',
        ),
        p(
          'From our staff: name, email address, second sign-in step, and a record of important actions (such as changing a role) for security.',
        ),
        p(
          'From everyone, technical data that any online service handles: when the app or the panel talks to our servers, they receive the IP address and the type of app or browser (the user agent). We keep them with each signed-in session, so that you can stay signed in and sign other devices out, and in a security log of sign-ins. We also count requests per account, per phone and per IP address, to stop people guessing codes and passwords.',
        ),
        p(
          'When a parent signs in on our website, we keep a cookie in that browser with a random identifier, for a year. It names nobody and is not used to follow anyone: it lets us tell the parent when somebody signs in to their account from a new browser. We store it only in a scrambled form.',
        ),
        p(
          'When a parent signs in through the phone app, we also keep a scrambled form of a random identifier that the app creates for that phone (not a hardware or advertising identifier), for the same reason: it lets us tell the parent when somebody signs in to their account from a new phone. We keep it until a sign-in on another phone replaces it or the account is deleted.',
        ),
        p(
          'If something fails on our servers, in the web panel, or in the phone app while an adult is signed in, an error report goes to our error-report service (Sentry). A report holds the name of the error, a short error code, the app version and the role of the signed-in person (for example "parent"). It holds no names, usernames, email addresses, account identifiers or messages. Like any online service, Sentry sees the IP address the report comes from. The phone app sends no error reports while a child is signed in.',
        ),
        p(
          'We do not collect location, contacts, photos, sound, the microphone, the camera or an advertising identifier. The phone app contains no advertising and no analytics. The app blocks screenshots and screen recording to protect the lessons; nothing is recorded by us. The app is free: we collect no payment details.',
        ),
        p(
          'We do not send sign-in codes by WhatsApp or text message, and we do not ask for phone numbers. If we add that option later, we will update this policy and tell parents before it is offered.',
        ),
      ],
    },
    {
      id: 'not',
      heading: 'What we do not do',
      blocks: [
        list(
          'No advertising, and no advertising or behavioural tracking: we do not follow anyone across other apps or websites or build profiles for marketing.',
          'We do not sell personal data, rent it, or share it for marketing.',
          'We do not use children’s data for anything other than their learning in IG-Skool.',
          'No public profiles, no chat and no messages between users.',
          'Expo Observe, a performance and crash monitoring service of Expo, is switched off in the phone app. We will update this policy before we switch it on.',
        ),
      ],
    },
    {
      id: 'consent',
      heading: 'Guardian consent',
      blocks: [
        p(
          "A parent or legal guardian must accept the guardian consent before an account is made for a child. We store which version was accepted and when. If you ask us to add a child for you, an administrator records your agreement, you are told at once by a notification and by email, and you can read the consent on the child’s page and delete the child’s account. When the consent words change in a way that matters, we ask the parent to accept them again. A parent can see and correct the child's details, see their progress, and delete the child's account at any time; deleting it withdraws the consent.",
        ),
        review(
          'For the lawyer: Law No. 151 of 2020 treats all data of children (under 18) as sensitive and asks for the written consent of the guardian. Confirm that the in-app acceptance, stored with its version and hash, counts as written consent, whether the consent must also be in Arabic, and whether the parent must be identified in a stronger way.',
        ),
      ],
    },
    {
      id: 'access',
      heading: "Who can see a child's data",
      blocks: [
        list(
          'The child.',
          "The child's parent.",
          'Our administrators, when needed to run the service and answer support requests.',
        ),
        p('Our content editors manage lessons and questions and do not see children.'),
      ],
    },
    {
      id: 'providers',
      heading: 'Companies that help us run the service',
      blocks: [
        p(
          'These providers process data for us, only to do their part of the service and under their own data protection commitments. We give each one only the data its part needs, and we choose providers that protect it at least as well as this policy does:',
        ),
        list(
          'Supabase: database, sign-in, file storage and server functions. Our database is in Frankfurt, Germany (European Union).',
          'Mux: lesson video streaming. It receives the IP address and the playback requests; we do not use its viewer analytics and send it no names or account identifiers.',
          'Cloudflare Turnstile: the bot check on sign-up, sign-in and code requests, also when a child types a sign-in code. It receives the IP address and browser and device signals, only to tell people from bots.',
          'Resend: emails such as the email confirmation code, the weekly progress report and staff invitations. It receives the email address and the text of each email; the weekly report names each child by first name, with their grades.',
          'Expo: push notifications and app updates. For notifications it receives the push token, a random installation identifier, and the title and text of each notification, and Apple and Google deliver them to phones. For updates it receives the phone’s request: the IP address, another random installation identifier, the operating system and the app version, and, if the app or an update failed to start, the error message and the identifier of that update.',
          'Sentry: error reports, as described above.',
          'Vercel: hosting of the web panel and of the page with the bot check that the phone app shows. It receives the requests, with the IP address and, for the panel, the sign-in cookies.',
          'Apple and Google: sign-in with their accounts for parents who choose it.',
        ),
        p(
          'Some providers store or process data outside Egypt, in the European Union, the United States and other countries where they run their services.',
        ),
        review(
          'For the lawyer: check the agreement with each provider, and whether moving data out of Egypt needs a licence or permit from the Personal Data Protection Center, a contract clause or the consent of the parent.',
        ),
      ],
    },
    {
      id: 'keep',
      heading: 'How long we keep data',
      blocks: [
        list(
          'Account and learning data: while the account exists.',
          'Children’s sign-in codes: they expire after 10 minutes and are deleted within two days after that.',
          'Sessions, with their IP address and user agent: until you sign out, sign that device out, or delete the account.',
          'The security log of sign-ins: 90 days.',
          'Request counts used against guessing: two days.',
          'Notifications in the app: 180 days.',
          'The authenticator key, if the account has a second sign-in step, as our staff’s accounts do: while the account exists; removed when you remove that step or delete the account.',
          'The record of important actions (who did what and when, with account identifiers but no names or contact details): two years, then it is deleted automatically.',
        ),
      ],
    },
    {
      id: 'choices',
      heading: 'Deleting data and your choices',
      blocks: [
        list(
          'Delete the whole family: in the app, Settings, then Delete family account. This deletes the parent account, every child account and their learning records at once.',
          'Delete one child: in the app, open the child, then Remove under Manage. Their sign-in, progress and grades are deleted at once.',
          'See and correct: a parent sees each child’s details, progress and exam answers in the app, and changes names, the school year and, if the account has one, the second sign-in step at any time.',
          'Turn push notifications and the weekly email off in Settings.',
          `Without the app: write to ${email} from the email address of the account to ask for a copy of your data, a correction, or the deletion of the account. We check that the request comes from the account holder before we act on it.`,
        ),
        p(
          'After a deletion, the data is removed from the live service at once and from our backups when they expire, within 30 days. We keep only the record of important actions, which holds account identifiers that no longer lead to any person, and request counts for up to two days.',
        ),
      ],
    },
    {
      id: 'security',
      heading: 'Security',
      blocks: [
        p(
          'Our staff sign in with two steps. Data travels encrypted. Every request is checked on our servers against who may see what. Passwords and codes are never stored in plain text, written to logs or sent by email. If a security incident puts your data at risk, we tell you and the authorities as the law requires.',
        ),
      ],
    },
    {
      id: 'law',
      heading: 'Laws and your rights',
      blocks: [
        p(
          `Egypt's Personal Data Protection Law (Law No. 151 of 2020) gives you rights over your data and your children's data: to know what we hold, to get a copy, to have it corrected or deleted, to withdraw your consent, and to object. Write to ${email} to use them. We confirm that we received your request within six working days and then answer it as soon as we can.`,
        ),
        review(
          "For the lawyer: confirm the legal basis for each use of data, the licence or permit from the Personal Data Protection Center that processing children's data needs (the grace period of the executive regulations, Decree No. 816 of 2025, ended on 31 October 2026), whether a data protection officer must be appointed, the deadline for answering requests, and whether this policy must also be published in Arabic.",
        ),
      ],
    },
    {
      id: 'changes',
      heading: 'Changes to this policy',
      blocks: [
        p(
          'The version and date of this policy are shown at the top of this page. When it changes in a way that matters, we tell parents by email or in the app before the change takes effect. If a change means we would collect more about children or use it in a new way, we ask parents to accept the guardian consent again first.',
        ),
      ],
    },
    {
      id: 'contact',
      heading: 'Contact',
      blocks: [p(`IG-Skool is operated by ${operator}. Email: ${email}.`)],
    },
  ],
};
