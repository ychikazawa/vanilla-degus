# Vanilla Degus website

The official multilingual website for the **Vanilla Degus** Minecraft mod. It is built with [Astro](https://astro.build/) and published to [GitHub Pages](https://ychikazawa.github.io/vanilla-degus/).

The site is available in nine languages: English, Japanese, German, Spanish, French, Italian, Korean, Simplified Chinese, and Traditional Chinese.

## Official mod downloads

- [CurseForge](https://www.curseforge.com/minecraft/mc-mods/vanilla-degus)
- [Modrinth](https://modrinth.com/mod/vanilla-degus)

## Development

Requirements: Node.js 24 or later and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro (usually `http://localhost:4321/vanilla-degus/en/`).

Before submitting changes, run:

```sh
npm run check
npm run build
npm run preview
```

- `check`: type-check and validate Astro components.
- `build`: generate the static site in `dist/`.
- `preview`: serve the generated site locally.

## Project structure

```text
astro.config.ts                 Astro site URL and GitHub Pages base path
src/config/site.ts              Site metadata, language list, and download links
src/content.config.ts           Release article schema
src/content/releases/           English and Japanese release articles
src/i18n/                       Translations for the nine supported languages
src/components/                 Shared Astro components
src/pages/                      Pages, RSS feeds, sitemap, and robots.txt
src/styles/                     Global styles
public/                         Static images and other public assets
assets/                         Source assets decoded during the build
scripts/                        Build-time asset preparation
.github/workflows/deploy-pages.yml
                                GitHub Pages deployment workflow
```

## Content and translations

Release articles are maintained as Markdown files in `src/content/releases/en/` and `src/content/releases/ja/`. Translations for the other supported languages are maintained in `src/i18n/releases-i18n.json`. Shared interface and homepage copy is in `src/i18n/ui.ts` and `src/i18n/home.ts`.

See [Release authoring](docs/release-authoring.md) for the article fields, draft handling, and translation requirements.

## Deployment

The site is deployed automatically by [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) when changes are pushed to `main`. The workflow builds the Astro site and publishes the generated output to GitHub Pages. It can also be started manually from the **Actions** tab.

The GitHub Pages project-site URL and base path are configured in `astro.config.ts` and `src/config/site.ts`. Keep these values consistent if the repository name, owner, or publishing domain changes.

To enable or verify publishing, check the repository's **Settings → Pages** and select **GitHub Actions** as the build and deployment source. Deployment status and errors are available in the **Actions** tab.

## Notes

- Do not commit secrets, access tokens, private keys, or local environment files.
- Keep release numbers, Minecraft versions, supported loaders, and feature descriptions consistent with verified mod releases.
- Download links should point to the official CurseForge and Modrinth pages.
- The `assets/*.b64` files are source assets used by the build script; do not remove them without updating the build process.
- Generated files in `dist/` and decoded build assets are not committed.
