/**
 * Cookie preferences: what the visitor chose, and where it is kept.
 *
 * Two rules make this file worth its own place:
 *
 *   1. The choice lives in the visitor's own browser (local storage), never on
 *      our servers. Nothing here is sent anywhere.
 *   2. The default is the strictest one — necessary cookies only. A visitor
 *      who never opens the dialog is treated as if they said no to everything
 *      optional, which is the only reading that is safe when we cannot ask.
 *
 * The server-side render must not touch localStorage, so every read is
 * guarded: on the server the default is returned.
 */

export type ConsentCategory = 'necessary' | 'analytics' | 'marketing';

export interface CookieConsent {
  /** Always on. The site cannot remember preferences without it. */
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  /** When the visitor made the choice, or null if they never did. */
  decidedAt: string | null;
}

export const CONSENT_STORAGE_KEY = 'propeller.cookie-consent';

export const DEFAULT_CONSENT: CookieConsent = {
  necessary: true,
  analytics: false,
  marketing: false,
  decidedAt: null,
};

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

/** The stored choice, or the strict default when there is nothing valid stored. */
export function readConsent(): CookieConsent {
  if (typeof window === 'undefined') return DEFAULT_CONSENT;

  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return DEFAULT_CONSENT;

    const parsed = JSON.parse(raw) as Partial<CookieConsent>;
    return {
      necessary: true,
      analytics: isBoolean(parsed.analytics) ? parsed.analytics : false,
      marketing: isBoolean(parsed.marketing) ? parsed.marketing : false,
      decidedAt: typeof parsed.decidedAt === 'string' ? parsed.decidedAt : null,
    };
  } catch {
    // A corrupt or blocked store must not break the page.
    return DEFAULT_CONSENT;
  }
}

/** Stores the choice in the visitor's browser. */
export function writeConsent(consent: CookieConsent): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(consent));
  } catch {
    // Private browsing can refuse writes. The choice then lasts for the
    // session only, which is better than the page throwing.
  }
}
