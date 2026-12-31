/**
 * The three legal pages, in one place.
 *
 * The copy lives here rather than inside the page components so that the text
 * can be reviewed, edited and reused without touching JSX — and so the pages
 * cannot drift apart: they all speak about the same company, the same contact
 * address and the same services, taken from `site.ts`.
 *
 * Every statement here is a statement about the site as it is actually built.
 * The site runs no analytics and sets no advertising cookies, and the policy
 * says so — a cookie policy that describes tracking the site does not do is
 * worse than no policy at all.
 */

import { COMPANY } from './site';

export interface LegalSection {
  heading: string;
  /** Paragraphs of plain text. */
  paragraphs?: string[];
  /** Optional bullet list under the paragraphs. */
  bullets?: string[];
}

export interface LegalDocument {
  /** The page's own title, used in the hero and in the browser tab. */
  title: string;
  /** One line under the title. */
  intro: string;
  /** When this version took effect. */
  updated: string;
  sections: LegalSection[];
}

/** Where a reader writes to us about any of this. */
const CONTACT = COMPANY.emails.business;

/** The three ways this site can put a cookie on a visitor's machine, and what
 *  each one is allowed to do. The page and the dialog share this list, so the
 *  explanation and the switches can never describe different categories. */
export const COOKIE_CATEGORIES: {
  id: 'necessary' | 'analytics' | 'marketing';
  name: string;
  description: string;
  /** Necessary cookies cannot be switched off — the site breaks without them. */
  locked: boolean;
}[] = [
  {
    id: 'necessary',
    name: 'Strictly necessary',
    description:
      'Your cookie preferences, and the small amount of state the site needs to remember them. Without these, the site cannot remember which choices you made.',
    locked: true,
  },
  {
    id: 'analytics',
    name: 'Analytics',
    description:
      'Anonymous measurement of how the site is used — which pages are read, which are not. These cookies are not set today. The switch below records your decision so it is honoured the moment they are.',
    locked: false,
  },
  {
    id: 'marketing',
    name: 'Marketing',
    description:
      'Measurement of campaigns and advertising, so we can tell whether a piece of outreach was worth sending. These cookies are not set today. The switch below records your decision so it is honoured the moment they are.',
    locked: false,
  },
];

export const PRIVACY_POLICY: LegalDocument = {
  title: 'Privacy Policy',
  intro:
    'What this site collects, why it collects it, and what you can ask us to do about it.',
  updated: '30 December 2026',
  sections: [
    {
      heading: 'Who we are',
      paragraphs: [
        'PROPELLER is a China innovation intelligence and execution partner, based in Shanghai, China. We help overseas AI and robotics companies understand, enter and build in this market.',
        'This policy covers www.globalpropeller.com — the site you are reading now. It does not cover the separate platforms we link to (LinkedIn, YouTube, Instagram, Substack), which have their own policies.',
      ],
    },
    {
      heading: 'What this site collects',
      paragraphs: [
        'There are no accounts, no login, no newsletter sign-up and no contact form on this site. Reading it does not require you to tell us anything about yourself.',
        'In practice, four things happen:',
      ],
      bullets: [
        'If you email us, we keep your email address and what you wrote — because we have to be able to answer you.',
        'Our hosting provider records standard server logs, including your IP address, the page you requested and your browser’s user-agent string. These logs exist to keep the site running and to investigate abuse.',
        'Fonts are loaded from Google Fonts and background video is streamed from Cloudinary. Both are third parties: the request reaches them, and with it your IP address.',
        'Your cookie preferences are stored in your own browser’s local storage, not on our servers.',
      ],
    },
    {
      heading: 'How we use it',
      paragraphs: [
        'To answer your enquiry, to deliver and protect this site, and to understand which parts of it are worth the effort. We do not sell your information, and we do not use it for advertising.',
      ],
    },
    {
      heading: 'Who else sees it',
      paragraphs: [
        'Only the processors that keep the site running: our hosting provider, the CDN that streams our video, and the service that delivers our fonts. Each receives the information it needs to do its job and nothing more.',
        'We will also disclose information where the law requires it — for example, a valid legal process, or to protect the rights and safety of anyone.',
      ],
    },
    {
      heading: 'How long we keep it',
      paragraphs: [
        'Enquiries are kept for as long as we need them to do the work, and afterwards only for as long as the law requires. Server logs are kept by our hosting provider for a short period and then deleted.',
      ],
    },
    {
      heading: 'Your rights',
      paragraphs: [
        'You can ask us what information we hold about you, ask us to correct it, ask us to delete it, object to how we use it, or withdraw a consent you gave — including the cookie choices on this site, which you can change at any time through the Cookie Settings link in the footer.',
        'If you are in the EU or the UK, you also have the right to complain to your local data protection authority. If you are in China, you can write to us to exercise your rights under the Personal Information Protection Law.',
        `Write to ${CONTACT} and we will deal with the request. We do not charge for it and we do not make it difficult.`,
      ],
    },
    {
      heading: 'Changes to this policy',
      paragraphs: [
        'If this policy changes, the date at the top changes with it, and the new version replaces this one on this page.',
      ],
    },
  ],
};

export const TERMS_OF_USE: LegalDocument = {
  title: 'Terms of Use',
  intro:
    'The rules for using this site — read them before you rely on anything you find here.',
  updated: '30 December 2026',
  sections: [
    {
      heading: 'Acceptance',
      paragraphs: [
        'By using this site you accept these terms. If you do not accept them, please stop using the site — there is no account to close and nothing to cancel.',
      ],
    },
    {
      heading: 'What this site is',
      paragraphs: [
        'This site describes what PROPELLER does and publishes news about Chinese technology companies. It is an information service.',
        'It is not advisory. Nothing here is investment, legal, accounting or tax advice, and nothing here is an offer, a recommendation or a solicitation. The market intelligence, factory assessments and ecosystem contacts we describe are sold as engagements — they are not on this site.',
      ],
    },
    {
      heading: 'The News column',
      paragraphs: [
        'Every article carries its original source and links back to it. The reporting is ours; the facts belong to the people who reported them. We quote and link, and we do not present another publisher’s work as our own.',
        'We correct what we get wrong. If you find an error, tell us and we will fix it and note the correction.',
      ],
    },
    {
      heading: 'Intellectual property',
      paragraphs: [
        'The PROPELLER name, wordmark, site design, written material and original reporting are ours or used under licence. You may quote from this site with a link back and a clear attribution.',
        'Material that belongs to someone else — a company’s logo, a third-party article, a photograph — stays the property of its owner. Our linking to it does not make it ours.',
      ],
    },
    {
      heading: 'Acceptable use',
      paragraphs: [
        'Do not attempt to disrupt the site, probe it without permission, scrape it at a rate that degrades it for others, or use it to send unsolicited commercial mail. We may block access to anyone doing so.',
      ],
    },
    {
      heading: 'Third-party links',
      paragraphs: [
        'This site links out to platforms we do not control — LinkedIn, YouTube, Instagram, Substack and others. We are not responsible for what is on them, how they handle your data, or what happens when you follow a link.',
      ],
    },
    {
      heading: 'Availability and changes',
      paragraphs: [
        'We may change, suspend or withdraw any part of the site, with or without notice. We may also update these terms; the date at the top tells you which version applies.',
      ],
    },
    {
      heading: 'No warranty',
      paragraphs: [
        'The site is provided as it is. We take care with it and we correct errors, but we make no warranty that it is uninterrupted, error-free or fit for a particular purpose, and we are not liable for a decision you make because of something you read here.',
        'Nothing in these terms limits liability that cannot lawfully be limited.',
      ],
    },
    {
      heading: 'Governing law',
      paragraphs: [
        'These terms are governed by the laws applicable where the PROPELLER entity you have contracted with is registered. Any dispute that cannot be settled amicably goes to the courts of that jurisdiction.',
      ],
    },
    {
      heading: 'Contact',
      paragraphs: [`Questions about these terms: ${CONTACT}.`],
    },
  ],
};

export const COOKIE_POLICY: LegalDocument = {
  title: 'Cookie Settings',
  intro:
    'This site does not track you. Here is exactly what it stores, and how to change your mind about it.',
  updated: '30 December 2026',
  sections: [
    {
      heading: 'What cookies are, in one line',
      paragraphs: [
        'A cookie is a small file a website asks your browser to remember. Local storage does the same job inside your browser, without leaving a file behind.',
      ],
    },
    {
      heading: 'What this site stores today',
      paragraphs: [
        'Today, one thing: your cookie preferences, kept in your own browser’s local storage. That is it. It never reaches our servers, and clearing your browser storage removes it.',
        'We run no analytics, and we set no advertising cookies.',
      ],
    },
    {
      heading: 'The three categories',
      paragraphs: ['The preferences you can set cover three categories:'],
      bullets: COOKIE_CATEGORIES.map(
        (category) => `${category.name} — ${category.description}`,
      ),
    },
    {
      heading: 'Third-party assets',
      paragraphs: [
        'Fonts are loaded from Google Fonts and background video is streamed from Cloudinary. Those requests reach a third party, which sees your IP address. We do not control what they do with it, and we cannot switch their cookies off from here — your browser can.',
      ],
    },
    {
      heading: 'Changing your choices',
      paragraphs: [
        'Open Cookie Settings from the footer at any time, move the switches, and save. Your browser’s own controls work too: clearing site data removes the stored preference completely.',
        'If you have not made a choice yet, the site assumes the strictest setting — necessary only.',
      ],
    },
  ],
};
