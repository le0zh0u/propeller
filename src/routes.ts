/**
 * Every page of the site, in one list: its URL, its <title> and its meta
 * description.
 *
 * The app builds its <Routes> from this list (src/App.tsx), and the prerender
 * step (scripts/prerender.mjs) reads the very same list through the SSR
 * bundle. That way a page can never exist in the app but be missing from the
 * static HTML that search engines and AI crawlers read.
 */

export const SITE_URL = 'https://www.globalpropeller.com';

/**
 * The one line that says what PROPELLER is for.
 *
 * It rides on every page title, because the browser tab is the only piece of the
 * site a visitor sees before deciding whether to stay — so it carries the brand
 * and what the brand does, not just the name of the page.
 */
export const SITE_TAGLINE = "Decode, Access & Build with China's AI & Robotics Ecosystem";

/** The home page: the brand and the tagline, and nothing else. */
export const SITE_TITLE = `PROPELLER | ${SITE_TAGLINE}`;

/** Every other page keeps its own name in front: "News — PROPELLER | …". */
export function pageTitle(name: string): string {
  return `${name} — PROPELLER | ${SITE_TAGLINE}`;
}

export const APP_ROUTES = [
  {
    path: '/',
    title: SITE_TITLE,
    description:
      'PROPELLER is a China innovation intelligence and execution partner: strategic market intelligence, executive immersion inside the ecosystem, and on-the-ground venture execution for global AI and robotics companies.',
  },
  {
    path: '/compass',
    title: pageTitle('Compass'),
    description:
      'An unfiltered reality check on China’s AI and robotics ecosystem before you commit capital — scouting and validating the technologies, companies and investors worth your attention.',
  },
  {
    path: '/access',
    title: pageTitle('Access'),
    description:
      'Skip the PR tours: curated expeditions and executive immersion that put your leaders directly in front of vetted decision-makers across China’s AI and robotics hubs.',
  },
  {
    path: '/growth',
    title: pageTitle('Growth'),
    description:
      'Fractional leadership and venture execution on the ground: PROPELLER bridges your business needs with China’s most innovative technology providers and operators.',
  },
  {
    path: '/our-story',
    title: pageTitle('Our Story'),
    description:
      'Who we are, what we do, and why PROPELLER is not a tour operator and not a traditional consultancy — a China-native team built for cross-border innovation.',
  },
  {
    path: '/news',
    title: pageTitle('News'),
    description:
      'Weekly coverage of the Chinese technology companies we keep an eye on — what they shipped, who backed them, and why it matters for the global market.',
  },
  {
    path: '/news/:slug',
    title: pageTitle('News'),
    description:
      'Weekly coverage of the Chinese technology companies we keep an eye on — what they shipped, who backed them, and why it matters for the global market.',
  },
  {
    path: '/privacy-policy',
    title: pageTitle('Privacy Policy'),
    description:
      'What this site collects, why it collects it, and what you can ask us to do about it.',
  },
  {
    path: '/terms-of-use',
    title: pageTitle('Terms of Use'),
    description:
      'The rules for using this site — read them before you rely on anything you find here.',
  },
  {
    path: '/cookie-settings',
    title: pageTitle('Cookie Settings'),
    description:
      'This site does not track you. Here is exactly what it stores, and how to change your mind about it.',
  },
] as const;

export type RoutePath = (typeof APP_ROUTES)[number]['path'];
