// Terms of use. In force without a lawyer's review (the owner's decision, W55; docs/adr/0059),
// written on the safe side under Egyptian law (W173, docs/adr/0104).
// The review(...) notes are internal questions for a later legal review: the page never shows them.
import { strings } from '@/strings';
import { list, p, review, type LegalDocument } from './document';

const { operator, email } = strings.publisher;

export const termsOfUse: LegalDocument = {
  slug: 'terms',
  title: 'Terms of use',
  summary: 'The agreement between families and the operator of IG-Skool for using IG-Skool.',
  version: '2026-12-28',
  sections: [
    {
      id: 'about',
      heading: 'About these terms',
      blocks: [
        p(
          `These terms are an agreement between you and ${operator} ("we"), who operates IG-Skool, for the IG-Skool phone app and web panel. This version applies from the date shown at the top of this page. The privacy policy explains how we handle personal data.`,
        ),
        p('IG-Skool is offered in Egypt.'),
        review(
          'For the lawyer: IG-Skool is operated by an individual, not a company. Confirm that the name is the full legal name, that the limits of liability still hold for an individual, and whether a full street address must be stated here.',
        ),
      ],
    },
    {
      id: 'service',
      heading: 'The service',
      blocks: [
        p(
          'IG-Skool offers maths lesson videos, from Year 7 to Year 12, notes, quizzes and exams, with progress and grades for each child. It is free during the launch period. If paid plans are added later, we will tell parents in advance, and nothing will be charged without the parent choosing a plan.',
        ),
        p(
          'IG-Skool is an independent study aid. It is not made, approved or endorsed by any exam board, school or curriculum body. Grades in the app are for practice and are not exam results; we cannot promise any result in a real exam.',
        ),
      ],
    },
    {
      id: 'accounts',
      heading: 'Accounts',
      blocks: [
        list(
          'A family account is made by a parent or legal guardian who is an adult under Egyptian law.',
          'The parent creates the accounts of their children, aged about 11 to 18 (Year 7 to Year 12), after accepting the guardian consent, and is responsible for how those accounts are used. At the parent’s request an administrator may add a child to the parent’s account; the parent is told at once and can remove the child.',
          'Keep your password and sign-in codes to yourself. Our staff sign in with two steps. A child signs in only with a one-time code from the parent’s account, or from our support at the parent’s request; give it only to your own child.',
          `Tell us at ${email} if you think someone else has used your account.`,
        ),
      ],
    },
    {
      id: 'use',
      heading: 'Using IG-Skool fairly',
      blocks: [
        p('You agree not to:'),
        list(
          'share an account or let someone else take a quiz or exam for a child;',
          'record, copy, download or share the lesson videos, questions or solutions;',
          'try to read answers before submitting, get around the limits on exam attempts, or reach data that is not yours;',
          'take the app apart, overload it, or use it to harm others.',
        ),
      ],
    },
    {
      id: 'content',
      heading: 'Lessons and other content',
      blocks: [
        p(
          'The lessons, videos, notes and questions belong to us or to those who licensed them to us. You may use them for the personal study of the children in your family.',
        ),
        review(
          "For the lawyer: check the app's name and listing, the rules for children under 13 (Years 7 and 8), and that every lesson, video and question is owned or licensed.",
        ),
      ],
    },
    {
      id: 'availability',
      heading: 'Availability and changes',
      blocks: [
        p(
          'IG-Skool needs an internet connection: videos and questions are not stored on the phone. We work to keep it available and may change, add or remove lessons and features. When a change matters to you, we tell you in advance where we can.',
        ),
      ],
    },
    {
      id: 'ending',
      heading: 'Ending the agreement',
      blocks: [
        p(
          'A parent can delete the family account, or one child, in the app at any time; this deletes the data as the privacy policy explains. We may suspend or close an account that breaks these terms, and tell the parent why unless the law does not allow it.',
        ),
      ],
    },
    {
      id: 'liability',
      heading: 'Responsibility',
      blocks: [
        p(
          'We provide IG-Skool with care, but we cannot promise it will always be free of errors or interruptions. Nothing in these terms limits the rights that you have under Egyptian law, including consumer protection law, that cannot be given up by agreement.',
        ),
        review(
          'For the lawyer: write any limits of liability that Egyptian law allows for a free service used by children, and confirm the consumer rights that apply (Consumer Protection Law No. 181 of 2018).',
        ),
      ],
    },
    {
      id: 'law',
      heading: 'Law and disputes',
      blocks: [
        p(
          `These terms are governed by the laws of the Arab Republic of Egypt. Please write to ${email} first, so that we can try to settle any problem together. A dispute that cannot be settled that way goes to the competent courts of Giza, Egypt, unless Egyptian law gives you the right to go to another court.`,
        ),
        review(
          'For the lawyer: confirm the governing law, the choice of the courts of Giza, and whether Arabic versions of the terms are required.',
        ),
      ],
    },
    {
      id: 'changes',
      heading: 'Changes to these terms',
      blocks: [
        p(
          'If we change these terms, we tell parents by email or in the app before the new terms apply. Continuing to use IG-Skool after that means accepting them; a parent who does not accept can delete the account.',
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
