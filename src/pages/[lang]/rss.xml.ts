import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { languages, siteConfig, type Language } from '../../config/site';
import { ui } from '../../i18n/ui';
import { publishedReleases, releasePath } from '../../lib/releases';

export function getStaticPaths() {
  return languages.map((lang) => ({ params: { lang } }));
}

export async function GET({ params }: APIContext) {
  const lang = params.lang as Language;
  return rss({
    title: `Vanilla Degus — ${ui[lang].releases}`,
    description: ui[lang].releasesDescription,
    site: siteConfig.url,
    items: (await publishedReleases(lang)).map(({ data, ...entry }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.publishedAt,
      link: releasePath({ data, ...entry }),
    })),
    customData: `<language>${lang}</language>`,
  });
}
