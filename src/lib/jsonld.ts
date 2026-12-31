import { absoluteUrl, hreflangOf, siteConfig, type Language } from '../config/site';

// schema.org structured data for the mod itself (SoftwareApplication).
// Used on the home page (all languages) and release detail pages
// (with softwareVersion / datePublished).
export function softwareApplicationJsonLd(opts: {
  lang: Language;
  description: string;
  path: string;
  softwareVersion?: string;
  datePublished?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: siteConfig.name,
    applicationCategory: 'GameApplication',
    operatingSystem: 'Windows, macOS, Linux',
    description: opts.description,
    url: absoluteUrl(opts.path),
    image: absoluteUrl('/social-2026.jpg'),
    inLanguage: hreflangOf[opts.lang],
    author: {
      '@type': 'Person',
      name: 'ychikazawa',
      url: 'https://github.com/ychikazawa',
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    downloadUrl: [siteConfig.downloads.modrinth, siteConfig.downloads.curseforge],
    sameAs: [siteConfig.downloads.modrinth, siteConfig.downloads.curseforge],
    ...(opts.softwareVersion ? { softwareVersion: opts.softwareVersion } : {}),
    ...(opts.datePublished ? { datePublished: opts.datePublished } : {}),
  };
}
