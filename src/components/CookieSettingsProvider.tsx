import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Switch } from './ui/switch';
import { COOKIE_CATEGORIES } from '../content/legal';
import { readConsent, writeConsent, type ConsentCategory, type CookieConsent } from '../lib/cookieConsent';
import { CookieSettingsContext } from '../lib/cookieConsentContext';

/**
 * The cookie preferences panel.
 *
 * It lives in the layout rather than on a page, so the footer link can open it
 * from anywhere — a visitor who wants to change a decision should not have to
 * find the page that explains it first.
 *
 * The choice is kept in the visitor's own browser. Nothing is sent to us.
 */
export default function CookieSettingsProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  // The server has no local storage, so the first render is always the strict
  // default. On the client the stored choice is read straight away — the
  // panel is only ever visible after a click, so there is nothing to mismatch.
  const [consent, setConsent] = useState<CookieConsent>(() => readConsent());

  const show = useCallback(() => setOpen(true), []);

  const toggle = useCallback((category: ConsentCategory, value: boolean) => {
    setConsent((current) => {
      const next: CookieConsent = { ...current, [category]: value } as CookieConsent;
      writeConsent(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ open, show, consent, toggle }),
    [open, show, consent, toggle],
  );

  return (
    <CookieSettingsContext.Provider value={value}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-[#0c1220] border-white/10 text-white max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-white text-xl">Cookie Settings</DialogTitle>
            <DialogDescription className="text-slate-400">
              This site sets no analytics or advertising cookies today. Your choices here
              are stored in this browser only, and are honoured the moment any such cookie
              is introduced.
            </DialogDescription>
          </DialogHeader>

          <ul className="divide-y divide-white/10 border-y border-white/10">
            {COOKIE_CATEGORIES.map((category) => {
              const enabled = consent[category.id];
              return (
                <li key={category.id} className="flex items-start gap-4 py-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">{category.name}</p>
                    <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                      {category.description}
                    </p>
                  </div>
                  <Switch
                    checked={enabled}
                    disabled={category.locked}
                    onCheckedChange={(next) => toggle(category.id, next)}
                    aria-label={`${category.name} cookies`}
                    className="mt-1 data-[state=checked]:bg-[#008080]"
                  />
                </li>
              );
            })}
          </ul>

          <DialogFooter className="sm:justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-sm text-white/60 hover:text-[#008080] transition-colors duration-200 px-3 py-2"
            >
              Close
            </button>
            <Link
              to="/cookie-settings"
              onClick={() => setOpen(false)}
              className="text-sm text-white/60 hover:text-[#008080] transition-colors duration-200 px-3 py-2"
            >
              What we store
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </CookieSettingsContext.Provider>
  );
}
