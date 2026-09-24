export const siteConfig = {
  name: 'Vanilla Degus',
  url: 'https://lemon-dune-0e5642d00.4.azurestaticapps.net',
  donation: 'https://www.paypal.com/ncp/payment/CSQH3YELX7SBG',
  downloads: {
    curseforge: 'https://www.curseforge.com/minecraft/mc-mods/vanilla-degus',
    modrinth: 'https://modrinth.com/mod/vanilla-degus/versions',
  },
} as const;

export const languages = ['en', 'ja'] as const;
export type Language = (typeof languages)[number];

export function absoluteUrl(path: string) {
  return new URL(path, siteConfig.url).href;
}
