export const siteConfig = {
  name: 'Vanilla Degus',
  url: 'https://lemon-dune-0e5642d00.4.azurestaticapps.net',
  downloads: {
    curseforge: 'https://www.curseforge.com/minecraft/mc-mods/vanilla-degus',
    modrinth: 'https://modrinth.com/mod/vanilla-degus',
  },
} as const;

// Languages the mod ships (lzh excluded by decision, 2026-12-30).
export const languages = ['en', 'ja', 'de', 'es', 'fr', 'it', 'ko', 'zh-cn', 'zh-tw'] as const;
export type Language = (typeof languages)[number];

export const languageNames: Record<Language, string> = {
  en: 'English',
  ja: '日本語',
  de: 'Deutsch',
  es: 'Español',
  fr: 'Français',
  it: 'Italiano',
  ko: '한국어',
  'zh-cn': '简体中文',
  'zh-tw': '繁體中文',
};

export const hreflangOf: Record<Language, string> = {
  en: 'en', ja: 'ja', de: 'de', es: 'es', fr: 'fr', it: 'it', ko: 'ko',
  'zh-cn': 'zh-CN', 'zh-tw': 'zh-TW',
};

export const ogLocaleOf: Record<Language, string> = {
  en: 'en_US', ja: 'ja_JP', de: 'de_DE', es: 'es_ES', fr: 'fr_FR', it: 'it_IT',
  ko: 'ko_KR', 'zh-cn': 'zh_CN', 'zh-tw': 'zh_TW',
};

export const intlLocaleOf: Record<Language, string> = {
  en: 'en-GB', ja: 'ja-JP', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', it: 'it-IT',
  ko: 'ko-KR', 'zh-cn': 'zh-CN', 'zh-tw': 'zh-TW',
};

export function absoluteUrl(path: string) {
  return new URL(path, siteConfig.url).href;
}
