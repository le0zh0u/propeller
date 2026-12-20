import { Linkedin, Youtube, ExternalLink, Globe, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

type FooterLink = {
  label: string;
  to?: string; // internal route
  href?: string; // external link or mailto
  scrollTo?: string; // home section to scroll to after the route change
  icon?: LucideIcon; // brand marks keep their icon
};

const navColumns: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Product',
    links: [
      { label: 'Compass', to: '/compass' },
      { label: 'Access', to: '/access' },
      { label: 'Growth', to: '/growth' },
      {
        label: 'The Arch',
        href: 'https://www.thearch.global/',
        icon: Globe,
      },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'News', to: '/news' },
      { label: 'Portfolio', to: '/', scrollTo: 'portfolio' },
      { label: 'AI Platform', to: '/', scrollTo: 'intelligence' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Our Story', to: '/our-story' },
      { label: 'Our Services', to: '/', scrollTo: 'services' },
      {
        label: 'Careers',
        href: 'mailto:business@globalpropeller.com?subject=Careers%20at%20PROPELLER',
      },
      {
        label: 'YouTube',
        href: 'https://www.youtube.com/@PROPELLER_theArch',
        icon: Youtube,
      },
      {
        label: 'Substack',
        href: 'https://mingai01.substack.com/',
        icon: ExternalLink,
      },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: 'Business Enquiries', href: 'mailto:business@globalpropeller.com' },
      {
        label: "Let's Talk",
        href: "mailto:business@globalpropeller.com?subject=Let's%20Talk%20with%20PROPELLER",
      },
      {
        label: 'Media & Press',
        href: 'mailto:business@globalpropeller.com?subject=Media%20%26%20press%20enquiry',
      },
      {
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/company/globalpropeller/',
        icon: Linkedin,
      },
    ],
  },
];

export default function FooterSection() {
  return (
    <footer id="footer" className="min-h-screen bg-brand-darkest flex flex-col relative overflow-hidden">
      {/* Video Mask Effect - Knockout Text */}
      <div className="flex-1 flex items-center justify-center relative">
        <div className="relative mix-blend-screen w-full h-full flex items-center justify-center">
          {/* Background Video */}
          <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover">
            <source src="https://res.cloudinary.com/dprydfxok/video/upload/v1782459210/bg1_jgni8n.mp4" type="video/mp4" />
          </video>

          {/* Text Overlay with multiply blend */}
          <a
            href="mailto:business@globalpropeller.com"
            className="relative bg-black text-white mix-blend-multiply flex flex-col items-center justify-center w-full h-full group gap-8 pt-16 md:pt-28"
          >
            <span className="text-[min(10vw,17vh)] font-black leading-none tracking-tighter text-center px-4 transition-colors duration-500 group-hover:text-[#008080]">
              READY TO<br />CHURN THE<br />WATER?
            </span>
          </a>
        </div>
      </div>

      {/* Site Navigation */}
      <nav aria-label="Footer" className="relative z-10 px-6 md:px-12 pt-8 md:pt-10">
        <div className="max-w-7xl mx-auto grid grid-cols-2 gap-x-8 gap-y-8 md:flex md:justify-between md:gap-8">
          {navColumns.map((column) => (
            <div key={column.title}>
              <h3 className="uppercase tracking-[0.3em] text-xs font-semibold text-white/80 mb-3">
                {column.title}
              </h3>
              <ul className="space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.icon ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-sm leading-tight text-white/60 hover:text-[#008080] transition-colors duration-200"
                      >
                        <link.icon className="w-4 h-4" />
                        {link.label}
                      </a>
                    ) : link.to ? (
                      <Link
                        to={link.to}
                        state={link.scrollTo ? { scrollTo: link.scrollTo } : undefined}
                        className="text-sm leading-tight text-white/60 hover:text-[#008080] transition-colors duration-200"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-sm leading-tight text-white/60 hover:text-[#008080] transition-colors duration-200"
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
      </nav>

      {/* Copyright */}
      <div className="relative z-10 py-5 px-6 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="text-sm text-white/40">&copy; 2026 PROPELLER. All rights reserved.</p>
          <a
            href="https://www.globalpropeller.com/llms.txt"
            target="_blank"
            rel="noopener noreferrer"
            title="A markdown summary of this site, written for AI agents"
            className="text-sm text-white/40 hover:text-[#008080] transition-colors duration-200"
          >
            llms.txt
          </a>
        </div>
      </div>
    </footer>
  );
}
