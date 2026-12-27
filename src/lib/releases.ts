import { getCollection, type CollectionEntry } from 'astro:content';
import type { Language } from '../config/site';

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
  return `/${release.data.lang}/releases/${release.data.slug}/`;
}

export function formatDate(date: Date, lang: Language) {
  return new Intl.DateTimeFormat(lang === 'ja' ? 'ja-JP' : 'en-GB', {
    year: 'numeric', month: lang === 'ja' ? 'long' : 'short', day: 'numeric', timeZone: 'UTC',
  }).format(date);
}
