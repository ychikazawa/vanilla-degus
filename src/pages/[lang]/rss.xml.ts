import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { languages, siteConfig, type Language } from '../../config/site';
import { ui } from '../../i18n/ui';
import { allVersions, localizedRelease } from '../../lib/releases';

export function getStaticPaths() {
  return languages.map((lang) => ({ params: { lang } }));
}

export async function GET({ params }: APIContext) {
  const lang = params.lang as Language;
  const versions = await allVersions();
  const items = await Promise.all(versions.map(async (release) => {
    const localized = (await localizedRelease(release.data.version, lang))!;
    return {
      title: localized.title,
      description: localized.description,
      pubDate: release.data.publishedAt,
      link: `/vanilla-degus/${lang}/releases/${release.data.slug}/`,
    };
  }));
  return rss({
    title: `Vanilla Degus — ${ui[lang].releases}`,
    description: ui[lang].releasesDescription,
    site: siteConfig.url,
    items,
    customData: `<language>${lang}</language>`,
  });
}
