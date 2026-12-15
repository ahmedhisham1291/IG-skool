// Privacy policy. In force without a lawyer's review (the owner's decision, W55; docs/adr/0059).
// The review(...) notes are internal questions for a later legal review: the page never shows them.
import { list, p, review, type LegalDocument } from './document';

export const privacyPolicy: LegalDocument = {
  slug: 'privacy',
  title: 'Privacy policy',
  summary:
    'What IG Skool collects about parents, children and teachers, why, who helps us run the service, and how to delete it.',
  version: '2026-12-15',
  sections: [
    {
      id: 'about',
      heading: 'About this policy',
      blocks: [
        p(
          'IG Skool is an app for learning maths from Year 7 to Year 12, with lesson videos, notes, quizzes and exams. It is run by vehiclecoders, Giza, Egypt ("we"). This policy applies to the IG Skool phone app and web panel; its version and date are shown at the top of this page.',
        ),
        p('Questions about privacy go to info@vehiclecoders.com.'),
        review(
          'For the lawyer: confirm that "vehiclecoders" is the full legal name of the publisher, and whether its legal form, commercial registration number and full street address must be stated here.',
        ),
      ],
    },
    {
      id: 'who',
      heading: 'Who uses IG Skool',
      blocks: [
        list(
          'Parents and guardians, who create a family account and the accounts of their children.',
          'Children aged about 11 to 18 (Year 7 to Year 12), who learn with the account their parent made for them. Children cannot create an account themselves.',
          'Teachers, who are invited by us and see only the children in their classes.',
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
          'Name, to address you in the app and in emails.',
          'WhatsApp number, if you choose it for the second sign-in step. We use it only to send sign-in codes, through Twilio on WhatsApp.',
          'If you choose an authenticator app for the second sign-in step: the key it shares with us, stored encrypted.',
          'If you sign in with Apple or Google: the account identifier and email address they share with us.',
          'Your acceptance of the guardian consent, with its version and time, as a record that you agreed before a child account was made.',
          'Notification settings and, if you allow notifications, a push token for your phone.',
        ),
        p('From children, through the account the parent creates:'),
        list(
          'A username, a first name and the school year the parent chooses, which decides the lessons the child sees. A child has no password: they sign in with a one-time code from their parent’s account (8 digits, valid for 10 minutes, used once). We do not ask a child for an email address, a phone number, a photo or a date of birth.',
          'Learning records: how much of each lesson video was watched, quiz and exam answers, scores, grades and completed lessons. These are the service itself: they show progress to the child, the parent and the teacher.',
          'A random identifier for the phone the child signs in on, and the one-time sign-in codes the parent creates (kept only in a scrambled form, and deleted within a day after they expire).',
          'Notifications in the app and, if allowed, a push token.',
        ),
        p(
          'From teachers and staff: name, email address, second sign-in step, classes, and a record of important actions (such as changing a role) for security.',
        ),
        p(
          'From everyone, technical data: the IP address and basic request details are processed when the app talks to our servers, to protect sign-in against abuse (rate limits and a bot check) and to deliver video. If the app or the panel fails, an error report with the app version, the device type and the operating system is sent to our error-report service (Sentry) so that we can fix it.',
        ),
        p(
          'From the phone app, performance and crash data: the app sends Expo Observe, a service of Expo, how long the app takes to start and to show its screens, and a report when the app crashes, with the app version, the device model, the operating system version and a random identifier for that installation of the app. It receives no names, usernames, email addresses or account identifiers, and it does not record the app’s network requests. We use it only to find and fix slow screens and crashes.',
        ),
        p(
          'We do not collect location, contacts, photos, the microphone or an advertising identifier. The app blocks screenshots and screen recording to protect the lessons; nothing is recorded by us.',
        ),
      ],
    },
    {
      id: 'not',
      heading: 'What we do not do',
      blocks: [
        list(
          'No advertising, and no advertising or behavioural tracking: we do not follow anyone across other apps or websites or build profiles for marketing.',
          'The only outside service that measures how the app runs is Expo Observe, for the performance and crash data described above.',
          'We do not sell personal data or share it for marketing.',
          'No public profiles and no messages between users.',
        ),
      ],
    },
    {
      id: 'consent',
      heading: 'Guardian consent',
      blocks: [
        p(
          "A parent or guardian must accept the guardian consent before an account is made for a child. We store which version was accepted and when. A parent can see and change the child's details, see their progress, and delete the child's account at any time.",
        ),
        review(
          'For the lawyer: confirm the age from which a child may agree alone in each launch country, whether the consent words are enough under each law, and whether a parent must be verified in a stronger way.',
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
          "Teachers of the child's classes, for the children in those classes only.",
          'Our administrators, when needed to run the service and answer support requests.',
        ),
        p('Our content editors manage lessons and questions and do not see children.'),
      ],
    },
    {
      id: 'providers',
      heading: 'Companies that help us run the service',
      blocks: [
        p('These providers process data for us, only to do their part of the service:'),
        list(
          'Supabase: database, sign-in, file storage and server functions.',
          'Mux: lesson video streaming. It receives the IP address and playback requests; we do not use its viewer analytics.',
          'Twilio, with WhatsApp (Meta): the second-step sign-in codes for adults, sent to and checked for a WhatsApp number, if that option is used. Twilio receives the phone number.',
          'Cloudflare Turnstile: the bot check on sign-up, sign-in and code requests. It receives the IP address and browser and device signals.',
          'Resend: emails such as the weekly progress report and teacher invitations. It receives the email address and the text of each email; the weekly report names each child by first name, with their grades.',
          'Expo: push notifications, building the app and app updates. For notifications it receives the push token and the title and text of each notification, and Apple and Google deliver them to phones. For updates it receives the phone’s request: the IP address and the app version.',
          'Expo Observe (Expo): start-up and screen times and crash reports of the phone app, with a random installation identifier and no names or account identifiers.',
          'Sentry: error reports.',
          'Apple and Google: sign-in with their accounts, if you choose it.',
          'Vercel: hosting of the web panel. It receives the requests to the panel, with the IP address and the sign-in cookies.',
        ),
        p(
          'These providers may store and process data outside your country, in the countries where they run their services.',
        ),
        review(
          'For the lawyer: check the agreement with each provider, and whether moving data to these countries needs a permit, a contract clause or consent under the laws that apply.',
        ),
      ],
    },
    {
      id: 'keep',
      heading: 'How long we keep data',
      blocks: [
        list(
          'Account and learning data: while the account exists.',
          'After an account is deleted: removed from the live service at once, and from backups when those backups expire.',
          'Sign-in codes: they expire after 10 minutes. WhatsApp codes are made and checked by Twilio and never stored by us; children’s codes are stored only in a scrambled form.',
          'The WhatsApp number and the authenticator key of the second step: while the account exists; removed when you remove that step or delete the account.',
          'The security record of important actions: two years, then it is deleted automatically.',
        ),
      ],
    },
    {
      id: 'choices',
      heading: 'Deleting data and your choices',
      blocks: [
        list(
          'Delete the whole family: in the app, Settings, then Delete family account. This deletes the parent account, every child account and their learning records.',
          'Delete one child: in the app, open the child, then Remove under Manage. Their sign-in, progress and grades are deleted.',
          'Change names and the sign-in steps in the app at any time.',
          'Turn push notifications and the weekly email off in Settings.',
          'Ask for a copy of your data, a correction, or deletion by writing to info@vehiclecoders.com.',
        ),
      ],
    },
    {
      id: 'security',
      heading: 'Security',
      blocks: [
        p(
          'Adults sign in with two steps. Data travels encrypted. Every request is checked on our servers against who may see what. Passwords and codes are never stored in plain text, written to logs or sent by email.',
        ),
      ],
    },
    {
      id: 'law',
      heading: 'Laws and your rights',
      blocks: [
        p(
          'Data protection laws give you rights over your data, such as access, correction and deletion. Write to info@vehiclecoders.com to use them.',
        ),
        review(
          "For the lawyer: Egypt's Personal Data Protection Law (Law No. 151 of 2020) and its executive regulations (2025) may apply, as may the laws of other countries where families use the app. Confirm which laws apply, the legal basis for each use of data, any registration, licence or data protection officer that is required, how children's data must be handled, and the deadline for answering requests.",
        ),
      ],
    },
    {
      id: 'changes',
      heading: 'Changes to this policy',
      blocks: [
        p(
          'When this policy changes in a way that matters, we tell parents by email or in the app before the change takes effect.',
        ),
      ],
    },
    {
      id: 'contact',
      heading: 'Contact',
      blocks: [p('vehiclecoders, Giza, Egypt. Email: info@vehiclecoders.com.')],
    },
  ],
};
