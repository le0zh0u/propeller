import { createContext, useContext } from 'react';
import type { ConsentCategory, CookieConsent } from './cookieConsent';

/**
 * The cookie preferences panel's shared state.
 *
 * It lives apart from the component that renders the panel: a file that
 * exports both a component and a helper breaks React Fast Refresh, and the
 * helper is the part that needs to be importable from anywhere.
 */
export interface CookieSettingsContextValue {
  /** Whether the panel is on screen. */
  open: boolean;
  /** Opens the panel. */
  show: () => void;
  /** The choice currently in force. */
  consent: CookieConsent;
  /** Turns one category on or off and remembers it immediately. */
  toggle: (category: ConsentCategory, value: boolean) => void;
}

export const CookieSettingsContext = createContext<CookieSettingsContextValue | null>(null);

export function useCookieSettings(): CookieSettingsContextValue {
  const context = useContext(CookieSettingsContext);
  if (!context) {
    throw new Error('useCookieSettings must be used inside CookieSettingsProvider');
  }
  return context;
}
