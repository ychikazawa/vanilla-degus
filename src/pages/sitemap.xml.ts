import { absoluteUrl, hreflangOf, languages } from '../config/site';
import { allVersions } from '../lib/releases';

function escapeXml(value: string) {
  return value.replace(/[<>&"']/g, (character) => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
  })[character]!);
}

export async function GET() {
  const versions = await allVersions();
  const pages = [
    ...languages.flatMap((lang) => [
      { path: `/vanilla-degus/${lang}/`, alternates: languages.map((locale) => ({ lang: hreflangOf[locale], path: `/vanilla-degus/${locale}/` })), date: undefined as string | undefined },
      { path: `/vanilla-degus/${lang}/releases/`, alternates: languages.map((locale) => ({ lang: hreflangOf[locale], path: `/vanilla-degus/${locale}/releases/` })), date: undefined as string | undefined },
    ]),
    ...languages.flatMap((lang) => versions.map((release) => ({
      path: `/vanilla-degus/${lang}/releases/${release.data.slug}/`,
      date: (release.data.updatedAt ?? release.data.publishedAt).toISOString(),
      alternates: languages.map((locale) => ({ lang: hreflangOf[locale], path: `/vanilla-degus/${locale}/releases/${release.data.slug}/` })),
    }))),
  ];
  const body = pages.map((page) => `<url><loc>${escapeXml(absoluteUrl(page.path))}</loc>${page.date ? `<lastmod>${page.date}</lastmod>` : ''}${page.alternates.map((alternate) => `<xhtml:link rel="alternate" hreflang="${alternate.lang}" href="${escapeXml(absoluteUrl(alternate.path))}"/>`).join('')}</url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${body}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
