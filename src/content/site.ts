/**
 * The facts about PROPELLER as a company, and the three services it sells.
 *
 * Everything in this file is a claim the outside world can check, so the News
 * column's rule applies here too: no claim that cannot be traced back to a
 * fact. The structured data on every page is generated from this file — one
 * source of truth, so a page can never say one thing and the schema another.
 *
 * The three service entries are not marketing copy. Every field is taken from
 * what the page actually says: the deliverables it lists, the price it shows,
 * the audience it names.
 */

export interface PostalAddress {
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  /** ISO country code — this is what the structured data carries. */
  addressCountry: string;
  /**
   * The same country, written out for a reader.
   *
   * "CN" is right for a machine and wrong for a footer, so the two are kept
   * apart: the code goes into the schema, the name goes into the lines a
   * person reads.
   */
  countryName: string;
}

/**
 * The company's legal identity.
 *
 * `legalName`, `foundingDate` and `address` are the three fields an answer
 * engine needs to check that PROPELLER is a real, dated, located company
 * rather than a name. They are empty until the registration details are
 * filled in — the structured data leaves a field out rather than guessing it,
 * and the build prints a reminder while they are still missing.
 */
export interface CompanyEmails {
  /** Business enquiries and client contact — the main address. */
  business: string;
  /** Media and press enquiries. */
  press: string;
  /** Job applications. */
  careers: string;
}

export const COMPANY = {
  /** Registered company name, if it differs from the brand name. */
  legalName: '',

  /** Year the company was founded, e.g. '2021'. */
  foundingDate: '',

  /**
   * Where the company is registered.
   *
   * `addressLocality` is Shanghai — the headquarters city on PROPELLER's own
   * LinkedIn company page. The street address is the registered one and is
   * still empty; until it is filled in, this says "based in Shanghai", not
   * "registered at ...".
   */
  address: {
    streetAddress: '',
    addressLocality: 'Shanghai',
    addressRegion: 'Shanghai',
    postalCode: '',
    addressCountry: 'CN',
    countryName: 'China',
  } as PostalAddress,

  telephone: '',

  /**
   * The three ways in.
   *
   * One mailbox for sales, press and hiring is easy to run and hard to trust:
   * an engine looking for a press contact and a hiring contact finds the same
   * address and cannot tell them apart. Each channel gets its own line.
   *
   * An empty channel is left empty on purpose — it is not pointed at another
   * channel's inbox, because a press enquiry landing in the sales inbox is
   * worse than no press address at all.
   */
  emails: {
    business: 'business@globalpropeller.com',
    press: '',
    careers: '',
  } as CompanyEmails,

  /**
   * Other official pages that identify this same entity.
   *
   * Each URL must be a page that *is* PROPELLER — not a page that merely
   * mentions it. These are the anchors an answer engine uses to decide that
   * a name, an email domain and a company are one and the same.
   */
  sameAs: [
    'https://www.linkedin.com/company/globalpropeller/',
    'https://www.youtube.com/@PROPELLER_theArch',
    'https://www.instagram.com/propeller_global',
    'https://mingai01.substack.com/',
    'https://www.thearch.global/',
  ],

  /** Who the services are for. */
  audience:
    'Overseas AI and robotics companies, venture studios, incubators and investors entering the Chinese market.',

  /** Where the work happens. */
  areaServed: [
    { '@type': 'Country', name: 'China' },
    { '@type': 'AdministrativeArea', name: 'Yangtze River Delta' },
  ],
};

export interface ServiceDeliverable {
  title: string;
  description: string;
}

export interface ServiceDefinition {
  /** The page this service lives on. */
  path: string;
  /** The name of the service, as the page calls it. */
  name: string;
  /** What kind of service this is, in schema.org terms. */
  serviceType: string;
  /** One paragraph that stands on its own — this is what an engine quotes. */
  description: string;
  /** Who it is for, in the page's own words. */
  bestFor: string;
  /** The price the page shows. A number, not a string — engines read this field. */
  price: number;
  priceCurrency: 'USD';
  /** The price as the page writes it, e.g. 'Starting from $5,000 USD'. */
  priceLabel: string;
  /** Set when the price is billed per month. */
  priceUnit?: 'MONTH';
  /** The extra line under the price, e.g. the fee structure. */
  priceNote?: string;
  /** The deliverables the page lists, in order. */
  deliverables: ServiceDeliverable[];
}

export const SERVICES: ServiceDefinition[] = [
  {
    path: '/compass',
    name: 'Compass',
    serviceType: 'Strategic market intelligence and validation',
    description:
      'An unfiltered reality check on China’s AI and robotics ecosystem before you commit capital: where the technology is ready, who the credible partners are, and which regulatory or supply-chain landmines could stop the project. Best for early-stage exploring, market validation, and strategic de-risking.',
    bestFor: 'Early-stage exploring, market validation, and strategic de-risking.',
    price: 5000,
    priceCurrency: 'USD',
    priceLabel: 'Starting from $5,000 USD',
    deliverables: [
      {
        title: 'Market Reality Check Deck',
        description:
          'A customized briefing highlighting immediate opportunities, technology readiness levels, and potential regulatory or supply chain landmines.',
      },
      {
        title: 'Vetted Partner Long-list',
        description:
          'A curated list of 3-5 highly capable upstream/downstream suppliers or tech partners, complete with a strategic "Why Them" analysis.',
      },
      {
        title: 'The Roadmap Session',
        description:
          'A 90-minute deep-dive consultation with our senior partners, culminating in an actionable Cross-Border Execution Roadmap.',
      },
    ],
  },
  {
    path: '/access',
    name: 'Access',
    serviceType: 'Executive expeditions and ecosystem immersion',
    description:
      'Curated expeditions, factory deep-dives and closed-door workshops that put your leaders directly in front of vetted decision-makers across China’s AI and robotics hubs, with vetting and negotiation support around them. Best for scale-ups ready for on-the-ground execution and agile sourcing.',
    bestFor: 'Scale-ups ready for on-the-ground execution and agile sourcing.',
    price: 15000,
    priceCurrency: 'USD',
    priceLabel: 'min $15,000 USD',
    priceNote: 'Project fee, excluding travel expenses',
    deliverables: [
      {
        title: 'Curated Executive Expedition',
        description:
          'A meticulously planned itinerary featuring factory deep-dives, supplier audits, and meetings with potential investors or clients.',
      },
      {
        title: '"China Speed" Closed-Door Workshops',
        description:
          'Exclusive, off-the-record sessions with leading Chinese AI/Robotics founders and technical experts.',
      },
      {
        title: 'Agile Vetting & Negotiation Support',
        description:
          'Deep background checks on 2-3 core partners, alongside active support in cross-cultural negotiations.',
      },
    ],
  },
  {
    path: '/growth',
    name: 'Growth',
    serviceType: 'Fractional leadership and venture execution',
    description:
      'A fractional China leadership team: on-the-ground management of your China operations, supply chain and IP oversight, and cross-border fundraising support for portfolio companies entering the Chinese market. Best for high-growth ventures in AI and robotics requiring on-the-ground execution.',
    bestFor: 'High-growth ventures in AI/Robotics requiring on-the-ground execution.',
    price: 5000,
    priceCurrency: 'USD',
    priceLabel: '$5,000 USD/month',
    priceUnit: 'MONTH',
    priceNote: 'Retainer + 3-5% Success Fee or strategic equity',
    deliverables: [
      {
        title: 'Fractional COO/CSO',
        description:
          'Active, on-the-ground management of your China-based operations, supply chain quality control, and vendor relationships.',
      },
      {
        title: 'IP & Crisis Management',
        description:
          'Proactive oversight of intellectual property protection, compliance adherence, and rapid resolution of supply chain disruptions.',
      },
      {
        title: 'Cross-Border Fundraising',
        description:
          'Pitch deck localization and direct introductions to top-tier USD funds or Chinese strategic CVCs.',
      },
    ],
  },
];

/**
 * The registered address as one line.
 *
 * One rule, one place: the footer, the structured data and llms.txt all print
 * the same string in the same order, so no two of them can drift apart.
 */
export function formatAddressLine(address: PostalAddress = COMPANY.address): string {
  return [
    address.streetAddress,
    address.addressLocality,
    address.addressRegion,
    address.postalCode,
    address.countryName,
  ]
    .filter(Boolean)
    .filter((part, index, all) => all.indexOf(part) === index)
    .join(', ');
}

/**
 * The city and country the company is based in, e.g. 'Shanghai, China'.
 *
 * The footer needs the short form — the registered street address belongs in
 * llms.txt, not in a one-line copyright notice — but it comes from the same
 * fields, so the two cannot disagree about where the company is.
 */
export function formatCityCountryLine(address: PostalAddress = COMPANY.address): string {
  return [address.addressLocality, address.countryName].filter(Boolean).join(', ');
}

/** The service behind a page, if that page is one. */
export function findService(path: string): ServiceDefinition | undefined {
  return SERVICES.find((service) => service.path === path);
}
