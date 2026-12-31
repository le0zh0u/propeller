import LegalPage from '../components/LegalPage';
import { COOKIE_POLICY } from '../content/legal';
import { useCookieSettings } from '../lib/cookieConsentContext';

/**
 * The page that explains what the site stores — and the button that opens the
 * panel where the visitor actually changes it.
 */
export default function CookieSettings() {
  const { show } = useCookieSettings();

  return (
    <LegalPage
      document={COOKIE_POLICY}
      action={
        <button
          type="button"
          onClick={show}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white/80 hover:text-[#008080] hover:border-[#008080]/50 transition-colors duration-300"
        >
          Manage cookie preferences
        </button>
      }
    />
  );
}
