import { getCollection, type CollectionEntry } from 'astro:content';
import { intlLocaleOf, languages, type Language } from '../config/site';
import releasesI18n from '../i18n/releases-i18n.json';

export type Release = CollectionEntry<'releases'>;

export async function publishedReleases(lang?: Language) {
  const entries = await getCollection('releases', ({ data }) => !data.draft);
  const paths = new Set<string>();
  const translations = new Set<string>();
  for (const entry of entries) {
    const path = releasePath(entry);
    const key = `${entry.data.lang}:${entry.data.translationKey}`;
    if (paths.has(path) || translations.has(key)) {
      throw new Error(`Duplicate release slug or translationKey: ${entry.id}`);
    }
    paths.add(path);
    translations.add(key);
  }
  return entries
    .filter((entry) => !lang || entry.data.lang === lang)
    .sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime()
      || a.data.slug.localeCompare(b.data.slug));
}

export function releasePath(release: Release) {
  return `/vanilla-degus/${release.data.lang}/releases/${release.data.slug}/`;
}

export function formatDate(date: Date, lang: Language) {
  return new Intl.DateTimeFormat(intlLocaleOf[lang], {
    year: 'numeric', month: lang === 'ja' ? 'long' : 'short', day: 'numeric', timeZone: 'UTC',
  }).format(date);
}

export interface LocalizedRelease {
  title: string;
  description: string;
  body: string | null; // null: render the content-collection body (en/ja)
  coverAlt: string | null;
}

// en/ja come from the content collection; other languages from releases-i18n.json.
export async function localizedRelease(version: string, lang: Language): Promise<LocalizedRelease | undefined> {
  if (lang === 'en' || lang === 'ja') {
    const entry = (await publishedReleases(lang)).find((r) => r.data.version === version);
    if (!entry) return undefined;
    return { title: entry.data.title, description: entry.data.description, body: null, coverAlt: entry.data.cover?.alt ?? null };
  }
  const t = (releasesI18n as Record<string, Record<string, LocalizedRelease>>)[lang]?.[version];
  return t;
}

export async function allVersions() {
  return publishedReleases('en');
}

export { languages };
