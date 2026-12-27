import type { Language } from '../config/site';

// Copy ported from the Muse Space preview (design source of truth).
export const ui = {
  en: {
    releases: 'Releases',
    homeTitle: 'Vanilla Degus | A little company in Minecraft',
    homeDescription: "Meet, tame, and care for degus in Minecraft. Six coat colors, dancing companions, and Degu's Grace. Available for Fabric, Forge, and NeoForge.",
    releasesTitle: 'Releases | Vanilla Degus',
    releasesDescription: 'Every Vanilla Degus update since 2021 — release notes and downloads for Fabric, Forge, and NeoForge.',
    legal: 'Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft. Minecraft is a trademark of Mojang and Microsoft.',
    paypal: 'Support via PayPal',
  },
  ja: {
    releases: 'リリース',
    homeTitle: 'Vanilla Degus | Minecraft に、小さな相棒を',
    homeDescription: 'Minecraft でデグーと出会い、なつかせて、お世話しよう。6つの毛色、踊る相棒、デグーの好意。Fabric・Forge・NeoForge 対応。',
    releasesTitle: 'リリース | Vanilla Degus',
    releasesDescription: '2021年からの Vanilla Degus 全アップデート。リリースノートとダウンロード（Fabric・Forge・NeoForge）。',
    legal: 'Minecraft の公式製品ではありません。Mojang または Microsoft の承認を受けたものでも、両社と提携したものでもありません。Minecraft は Mojang および Microsoft の商標です。',
    paypal: 'PayPal で支援',
  },
} as const satisfies Record<Language, Record<string, string>>;
