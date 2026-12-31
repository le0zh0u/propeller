import { useRef, useState } from 'react';
import { Linkedin, Youtube, Instagram, ExternalLink, Check, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { COMPANY, formatCityCountryLine } from '../content/site';
import { useCookieSettings } from '../lib/cookieConsentContext';

/* The contact address lives in src/content/site.ts — one source of truth, so
   the page, the structured data and llms.txt can never disagree. */
const CONTACT_EMAIL = COMPANY.emails.business;

type FooterLink = {
  label: string;
  to?: string; // internal route
  href?: string; // external link or mailto
  scrollTo?: string; // home section to scroll to after the route change
  icon?: LucideIcon; // brand marks keep their icon
  copyEmail?: string; // click copies the address and reveals it
};

/* Three columns, and nothing else: every entry below is a place the reader
   can actually go. The old Product column and its Portfolio / AI Platform /
   The Arch entries are gone — the three services moved to Resources, and the
   sections that only made sense as a second doorway into the services are no
   longer offered twice. */
const navColumns: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Resources',
    links: [
      { label: 'News', to: '/news' },
      {
        label: 'Substack',
        href: 'https://mingai01.substack.com/',
        icon: ExternalLink,
      },
      { label: 'Market Intelligence', to: '/compass' },
      { label: 'Executive Expeditions', to: '/access' },
      { label: 'Venture Execution', to: '/growth' },
    ],
  },
  {
    title: 'Company',
    links: [
      {
        label: 'YouTube',
        href: 'https://www.youtube.com/@PROPELLER_theArch',
        icon: Youtube,
      },
      {
        label: 'Instagram',
        href: 'https://www.instagram.com/propeller_global',
        icon: Instagram,
      },
      { label: 'Our Story', to: '/our-story' },
      // The engagement model is the closest thing the site has to an answer
      // sheet: what the three phases are and how a project moves through them.
      { label: 'FAQs', to: '/', scrollTo: 'services' },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: 'Email', copyEmail: CONTACT_EMAIL },
      {
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/company/globalpropeller/',
        icon: Linkedin,
      },
    ],
  },
];

export default function FooterSection() {
  const [emailStatus, setEmailStatus] = useState<'copied' | 'failed' | null>(null);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const holdRef = useRef(false);
  const closeTimer = useRef<number | null>(null);
  const { show: showCookieSettings } = useCookieSettings();

  async function handleCopyEmail(address: string) {
    let status: 'copied' | 'failed' = 'copied';
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      // Fallback for browsers/contexts where the async clipboard API is blocked
      try {
        const helper = document.createElement('textarea');
        helper.value = address;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(helper);
        status = ok ? 'copied' : 'failed';
      } catch {
        status = 'failed';
      }
    }
    setEmailStatus(status);
    // Keep the floating hint readable for a moment even if the pointer leaves
    holdRef.current = true;
    setTooltipOpen(true);
  }

  function closeTooltip() {
    setTooltipOpen(false);
    setEmailStatus(null);
  }

  function handleTooltipOpenChange(open: boolean) {
    if (open) {
      if (closeTimer.current !== null) {
        window.clearTimeout(closeTimer.current);
        closeTimer.current = null;
      }
      setTooltipOpen(true);
      return;
    }
    if (holdRef.current) {
      if (closeTimer.current === null) {
        closeTimer.current = window.setTimeout(() => {
          closeTimer.current = null;
          holdRef.current = false;
          closeTooltip();
        }, 2600);
      }
      return;
    }
    closeTooltip();
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <footer id="footer" className="min-h-screen bg-brand-darkest flex flex-col relative overflow-hidden">
      {/* Video Mask Effect - Knockout Text */}
      {/* The block needs a floor of its own: the knockout line is three lines
          tall, and without room for it the text runs straight into the card
          below. */}
      <div className="flex-1 flex items-center justify-center relative min-h-[72vh]">
        <div className="relative mix-blend-screen w-full h-full flex items-center justify-center">
          {/* Background Video */}
          <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover">
            <source src="https://res.cloudinary.com/dprydfxok/video/upload/v1782459210/bg1_jgni8n.mp4" type="video/mp4" />
          </video>

          {/* Text Overlay with multiply blend */}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="relative bg-black text-white mix-blend-multiply flex flex-col items-center justify-center w-full h-full group gap-8 pt-16 md:pt-28 pb-24 md:pb-32"
          >
            <span className="text-[min(10vw,17vh)] font-black leading-none tracking-tighter text-center px-4 transition-colors duration-500 group-hover:text-[#008080]">
              READY TO<br />CHURN THE<br />WATER?
            </span>
          </a>
        </div>
      </div>

      {/* Footer card: the brand on the left, the link columns spread evenly
          across the right, a rule, then the page's legal line. */}
      <div className="relative z-10 px-6 md:px-12 pb-8 pt-6 md:pt-8">
        <div className="max-w-7xl mx-auto rounded-3xl border border-white/10 bg-[#0c1220] px-7 py-8 md:px-10 md:py-11">
          <div className="grid gap-x-12 gap-y-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]">
            {/* Brand */}
            <div>
              <Link to="/" className="inline-flex" aria-label="PROPELLER — back to top">
                {/* The cropped wordmark: the original logo file is mostly
                    transparent padding, so the same box height would render
                    the wordmark at a fraction of its size. */}
                <img
                  src="/images/logos/propeller-wordmark.png"
                  alt="PROPELLER"
                  className="h-6 w-auto brightness-0 invert"
                />
              </Link>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/50">
                We help global innovators decode, access, and build with
                China&rsquo;s AI and robotics ecosystem.
              </p>
            </div>

            {/* Link columns */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3">
              {navColumns.map((column) => (
                <div key={column.title}>
                  <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.28em] text-white/50">
                    {column.title}
                  </h3>
                  <ul className="space-y-3">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        {link.copyEmail ? (
                          <TooltipPrimitive.Provider delayDuration={120}>
                            <TooltipPrimitive.Root
                              open={tooltipOpen}
                              onOpenChange={handleTooltipOpenChange}
                            >
                              <TooltipPrimitive.Trigger asChild>
                                <button
                                  type="button"
                                  onClick={() => handleCopyEmail(link.copyEmail!)}
                                  className="text-left text-sm leading-tight text-white/60 transition-colors duration-200 hover:text-[#008080]"
                                >
                                  {link.label}
                                </button>
                              </TooltipPrimitive.Trigger>
                              <TooltipPrimitive.Portal>
                                <TooltipPrimitive.Content
                                  side="top"
                                  sideOffset={10}
                                  collisionPadding={16}
                                  className="z-50 flex items-center gap-2 whitespace-nowrap rounded-xl border border-white/10 bg-[#0d1321] px-3 py-2 shadow-2xl"
                                >
                                  <span className="font-mono text-xs text-white/80">{link.copyEmail}</span>
                                  {emailStatus === 'copied' && (
                                    <span className="inline-flex items-center gap-1 text-xs text-[#008080]">
                                      <Check className="w-3.5 h-3.5" />
                                      Copied
                                    </span>
                                  )}
                                  {emailStatus === 'failed' && (
                                    <span className="text-xs text-white/40">Copy failed</span>
                                  )}
                                  <TooltipPrimitive.Arrow className="fill-[#0d1321]" />
                                </TooltipPrimitive.Content>
                              </TooltipPrimitive.Portal>
                            </TooltipPrimitive.Root>
                          </TooltipPrimitive.Provider>
                        ) : link.icon ? (
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-sm leading-tight text-white/60 transition-colors duration-200 hover:text-[#008080]"
                          >
                            <link.icon className="w-4 h-4" />
                            {link.label}
                          </a>
                        ) : link.to ? (
                          <Link
                            to={link.to}
                            state={link.scrollTo ? { scrollTo: link.scrollTo } : undefined}
                            className="text-sm leading-tight text-white/60 transition-colors duration-200 hover:text-[#008080]"
                          >
                            {link.label}
                          </Link>
                        ) : (
                          <a
                            href={link.href}
                            className="text-sm leading-tight text-white/60 transition-colors duration-200 hover:text-[#008080]"
                          >
                            {link.label}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Rule, then the legal line: the three legal pages on the left, the
              copyright in the middle, llms.txt and the way back up on the right.
              One row — a line to itself reads as an afterthought. */}
          <div className="mt-9 border-t border-white/10 pt-6">
            <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
              <nav
                aria-label="Legal"
                className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/50"
              >
                <Link
                  to="/privacy-policy"
                  className="transition-colors duration-200 hover:text-[#008080]"
                >
                  Privacy Policy
                </Link>
                <span aria-hidden="true" className="text-white/25">
                  &middot;
                </span>
                <Link
                  to="/terms-of-use"
                  className="transition-colors duration-200 hover:text-[#008080]"
                >
                  Terms of Use
                </Link>
                <span aria-hidden="true" className="text-white/25">
                  &middot;
                </span>
                <button
                  type="button"
                  onClick={showCookieSettings}
                  className="transition-colors duration-200 hover:text-[#008080]"
                >
                  Cookie Settings
                </button>
              </nav>

              <p className="text-sm text-white/40 lg:text-center lg:whitespace-nowrap">
                &copy; 2027 PROPELLER. All rights reserved.
                {COMPANY.legalName ? ` · ${COMPANY.legalName}` : ''}
                {` · ${formatCityCountryLine()}`}
              </p>

              <div className="flex items-center gap-2 text-sm text-white/50 lg:justify-end">
                <a
                  href="https://www.globalpropeller.com/llms.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="A markdown summary of this site, written for AI agents"
                  className="transition-colors duration-200 hover:text-[#008080]"
                >
                  llms.txt
                </a>
                <span aria-hidden="true" className="text-white/25">
                  &middot;
                </span>
                <button
                  type="button"
                  onClick={scrollToTop}
                  className="transition-colors duration-200 hover:text-[#008080]"
                >
                  Back to top
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
