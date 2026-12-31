/**
 * Entity registry for the organisations the News column covers.
 *
 * The headline says "Unitree Robotics"; the AI engine answering a question
 * about it knows the company as 宇树科技, or as Hangzhou Yushu Technology, or
 * as a Wikipedia page. That mapping lives here, so an article only has to name
 * the company and the structured data can point at the same entity the model
 * already knows.
 *
 * Every URL in `sameAs` identifies that exact entity — not a page that merely
 * mentions it. Register a company once here and every article about it
 * benefits.
 */

export interface NewsEntity {
  /** Canonical name — the one the article text uses. */
  name: string;
  /** Other names the same entity is known by (Chinese name, full legal name). */
  alternateName?: string[];
  /** Official website. */
  url?: string;
  /** Pages that identify this exact entity — Wikidata, Wikipedia, official profile. */
  sameAs?: string[];
  /** One line: what the entity is. */
  description?: string;
  /** schema.org type of the entity. */
  entityType?: 'Organization' | 'University';
}

export const NEWS_ENTITIES: Record<string, NewsEntity> = {
  'Unitree Robotics': {
    name: 'Unitree Robotics',
    alternateName: ['宇树科技', 'Hangzhou Yushu Technology Co., Ltd.'],
    url: 'https://www.unitree.com/',
    sameAs: [
      'https://www.wikidata.org/wiki/Q106369174',
      'https://en.wikipedia.org/wiki/Unitree_Robotics',
    ],
    description:
      'Hangzhou-based robotics company founded by Wang Xingxing in 2016. It started producing the G1 and H1 humanoid robots in 2024.',
    entityType: 'Organization',
  },
  'X-Humanoid': {
    name: 'X-Humanoid',
    alternateName: ['北京人形机器人创新中心', 'Beijing Innovation Center of Humanoid Robotics'],
    url: 'https://www.x-humanoid.com/',
    description:
      'National and local joint innovation center for embodied intelligence robotics, founded in November 2023 in Beijing. It builds the TianGong humanoid robots and the TianYi wheel-arm robot.',
    entityType: 'Organization',
  },
  'Peking University': {
    name: 'Peking University',
    alternateName: ['北京大学'],
    url: 'https://www.pku.edu.cn/',
    sameAs: [
      'https://www.wikidata.org/wiki/Q16952',
      'https://en.wikipedia.org/wiki/Peking_University',
    ],
    description:
      'Public research university in Haidian, Beijing. The tactile-glove team came from its School of Future Technology, working with Peking University Third Hospital.',
    entityType: 'University',
  },
};

/** The registered entity behind an article's `company`, if there is one. */
export function findEntity(company: string): NewsEntity | undefined {
  if (!company) return undefined;
  return NEWS_ENTITIES[company];
}
